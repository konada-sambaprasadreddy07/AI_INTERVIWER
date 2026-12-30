import logging

from fastapi import Header, HTTPException
from firebase_admin import auth, credentials, get_app, initialize_app
from firebase_admin.exceptions import FirebaseError
from google.auth.exceptions import GoogleAuthError

from app.core.config import settings

logger = logging.getLogger(__name__)


def _firebase_app():
    if not settings.firebase_project_id:
        raise HTTPException(
            status_code=503,
            detail="Firebase is not configured on the backend",
        )

    try:
        return get_app()
    except ValueError:
        try:
            return initialize_app(
                credential=credentials.ApplicationDefault(),
                options={"projectId": settings.firebase_project_id},
            )
        except (FirebaseError, GoogleAuthError, OSError, ValueError) as error:
            raise HTTPException(
                status_code=503,
                detail="Firebase server credentials are not configured correctly",
            ) from error


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Sign in to continue")

    token = authorization.removeprefix("Bearer ").strip()
    if not token:
        raise HTTPException(status_code=401, detail="Sign in to continue")

    try:
        return auth.verify_id_token(token, app=_firebase_app(), check_revoked=True)
    except HTTPException:
        raise
    except (auth.InvalidIdTokenError, auth.UserDisabledError, auth.UserNotFoundError, ValueError) as error:
        raise HTTPException(status_code=401, detail="Your sign-in has expired. Please sign in again") from error
    except (FirebaseError, GoogleAuthError) as error:
        logger.exception("Firebase failed while verifying a sign-in token")
        raise HTTPException(
            status_code=503,
            detail="Firebase could not verify your sign-in. Please try again later.",
        ) from error


def revoke_user_sessions(user_id: str) -> None:
    try:
        auth.revoke_refresh_tokens(user_id, app=_firebase_app())
    except (FirebaseError, GoogleAuthError, ValueError) as error:
        raise HTTPException(
            status_code=503,
            detail="Could not securely end your Firebase session",
        ) from error
