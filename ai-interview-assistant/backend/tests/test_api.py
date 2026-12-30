import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from google.auth.exceptions import GoogleAuthError

from app.core import auth as auth_module
from app.core.auth import get_current_user
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def authenticated_user():
    app.dependency_overrides[get_current_user] = lambda: {"uid": "test-user", "email": "test@example.com"}
    yield
    app.dependency_overrides.pop(get_current_user, None)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_create_session_requires_name_and_role():
    response = client.post("/api/v1/sessions", json={"candidate_name": "", "target_role": ""})
    assert response.status_code == 422


def test_protected_api_rejects_anonymous_requests():
    app.dependency_overrides.pop(get_current_user, None)
    try:
        response = client.get("/api/v1/sessions/not-a-session")
    finally:
        app.dependency_overrides[get_current_user] = lambda: {"uid": "test-user", "email": "test@example.com"}
    assert response.status_code == 401


def test_invalid_firebase_token_returns_unauthorized(monkeypatch):
    monkeypatch.setattr(auth_module, "_firebase_app", lambda: None)

    def reject_token(*args, **kwargs):
        raise auth_module.auth.InvalidIdTokenError("Invalid token")

    monkeypatch.setattr(auth_module.auth, "verify_id_token", reject_token)
    with pytest.raises(HTTPException) as error:
        get_current_user("Bearer invalid-token")

    assert error.value.status_code == 401


def test_firebase_verification_failure_returns_service_unavailable(monkeypatch):
    monkeypatch.setattr(auth_module, "_firebase_app", lambda: None)

    def fail_to_verify(*args, **kwargs):
        raise GoogleAuthError("Firebase verification unavailable")

    monkeypatch.setattr(auth_module.auth, "verify_id_token", fail_to_verify)
    with pytest.raises(HTTPException) as error:
        get_current_user("Bearer token")

    assert error.value.status_code == 503


def test_full_text_interview_flow():
    session_response = client.post("/api/v1/sessions", json={
        "candidate_name": "Alex",
        "target_role": "Python Developer",
        "experience_level": "Fresher",
        "job_description": "Python FastAPI SQL REST APIs Docker.",
    })
    assert session_response.status_code == 200
    session_id = session_response.json()["id"]
    assert "owner_uid" not in session_response.json()

    resume_response = client.post(
        f"/api/v1/sessions/{session_id}/resume",
        files={"resume": ("resume.docx", b"placeholder", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")},
    )
    assert resume_response.status_code == 400

    delete_response = client.delete(f"/api/v1/sessions/{session_id}")
    assert delete_response.status_code == 200
    assert delete_response.json()["deleted"] is True


def test_candidate_session_is_hidden_from_another_user():
    response = client.post("/api/v1/sessions", json={
        "candidate_name": "Alex",
        "target_role": "Developer",
        "experience_level": "Fresher",
        "job_description": "Python",
    })
    session_id = response.json()["id"]
    app.dependency_overrides[get_current_user] = lambda: {"uid": "different-user", "email": "other@example.com"}
    try:
        other_user_response = client.get(f"/api/v1/sessions/{session_id}")
    finally:
        app.dependency_overrides[get_current_user] = lambda: {"uid": "test-user", "email": "test@example.com"}
        client.delete(f"/api/v1/sessions/{session_id}")
    assert other_user_response.status_code == 404
