import json
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app.api.dependencies import get_db
from app.core.auth import get_current_user
from app.core.security import MAX_UPLOAD_BYTES, validate_resume_filename
from app.schemas.schemas import SessionCreate, InterviewCreate, AnswerCreate
from app.services.resume_parser import extract_text
from app.services.resume_analyzer import analyze_resume
from app.services.scoring import calculate_ats
from app.services.question_generator import generate_questions
from app.services.answer_evaluator import evaluate_answer
from app.services.beyond_presence_service import list_managed_agents

router = APIRouter(dependencies=[Depends(get_current_user)])


def now():
    return datetime.now(timezone.utc).isoformat()


def get_session(db, session_id: str, user_id: str):
    row = db.execute(
        "SELECT * FROM candidate_sessions WHERE id = ? AND owner_uid = ?",
        (session_id, user_id),
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Candidate session not found")
    session = dict(row)
    session.pop("owner_uid", None)
    return session


def get_interview(db, interview_id: str, user_id: str):
    row = db.execute(
        """SELECT interviews.* FROM interviews
        JOIN candidate_sessions ON candidate_sessions.id = interviews.session_id
        WHERE interviews.id = ? AND candidate_sessions.owner_uid = ?""",
        (interview_id, user_id),
    ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Interview not found")
    return dict(row)


@router.post("/sessions")
async def create_session(payload: SessionCreate, db=Depends(get_db), current_user=Depends(get_current_user)):
    session_id = str(uuid.uuid4())
    with db:
        db.execute(
            """INSERT INTO candidate_sessions
            (id, owner_uid, candidate_name, target_role, experience_level, job_description, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (session_id, current_user["uid"], payload.candidate_name.strip(), payload.target_role.strip(),
             payload.experience_level, payload.job_description, now()),
        )
    return get_session(db, session_id, current_user["uid"])


@router.get("/sessions/{session_id}")
async def read_session(session_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    return get_session(db, session_id, current_user["uid"])


@router.post("/sessions/{session_id}/resume")
async def upload_resume(session_id: str, resume: UploadFile = File(...), db=Depends(get_db), current_user=Depends(get_current_user)):
    get_session(db, session_id, current_user["uid"])
    try:
        suffix = validate_resume_filename(resume.filename or "")
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    content = await resume.read()
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File exceeds the 5 MB limit")
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")
    try:
        text = extract_text(resume.filename or f"resume{suffix}", content)
    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))

    with db:
        db.execute(
            "UPDATE candidate_sessions SET resume_file_reference=?, extracted_resume_text=? WHERE id=?",
            (resume.filename, text, session_id),
        )
    return {"session_id": session_id, "filename": resume.filename, "extracted_text": text}


@router.post("/sessions/{session_id}/analyze")
async def analyze(session_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    session = get_session(db, session_id, current_user["uid"])
    resume_text = session.get("extracted_resume_text") or ""
    if not resume_text:
        raise HTTPException(status_code=400, detail="Upload a resume before analysis")
    if not session.get("job_description", "").strip():
        raise HTTPException(status_code=400, detail="Job description is required")

    evidence = await analyze_resume(resume_text)
    report = calculate_ats(resume_text, session["job_description"], evidence)
    with db:
        db.execute(
            "UPDATE candidate_sessions SET structured_resume_data=?, ats_report=? WHERE id=?",
            (json.dumps(evidence), json.dumps(report), session_id),
        )
    return report


@router.get("/sessions/{session_id}/resume-report")
async def resume_report(session_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    session = get_session(db, session_id, current_user["uid"])
    if not session.get("ats_report"):
        raise HTTPException(status_code=404, detail="Resume report is not available")
    return json.loads(session["ats_report"])


@router.post("/sessions/{session_id}/interviews")
async def create_interview(session_id: str, payload: InterviewCreate, db=Depends(get_db), current_user=Depends(get_current_user)):
    session = get_session(db, session_id, current_user["uid"])
    mode = payload.interview_mode.lower()
    if mode not in {"text", "video"}:
        raise HTTPException(status_code=400, detail="interview_mode must be text or video")
    evidence = json.loads(session["structured_resume_data"]) if session.get("structured_resume_data") else {}
    questions = await generate_questions(session, evidence)
    interview_id = str(uuid.uuid4())
    with db:
        db.execute(
            """INSERT INTO interviews
            (id, session_id, interview_mode, interview_status, questions, current_question_index, created_at)
            VALUES (?, ?, ?, ?, ?, 0, ?)""",
            (interview_id, session_id, mode, "in_progress", json.dumps(questions), now()),
        )
    return {"id": interview_id, "session_id": session_id, "interview_mode": mode,
            "interview_status": "in_progress", "questions": questions,
            "current_question_index": 0}


@router.get("/interviews/{interview_id}/questions/current")
async def current_question(interview_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    interview = get_interview(db, interview_id, current_user["uid"])
    questions = json.loads(interview["questions"])
    index = interview["current_question_index"]
    if index >= len(questions):
        raise HTTPException(status_code=409, detail="Interview has no remaining questions")
    return {"question": questions[index], "index": index, "total": len(questions)}


@router.post("/interviews/{interview_id}/answers")
async def submit_answer(interview_id: str, payload: AnswerCreate, db=Depends(get_db), current_user=Depends(get_current_user)):
    interview = get_interview(db, interview_id, current_user["uid"])
    if interview["interview_status"] != "in_progress":
        raise HTTPException(status_code=409, detail="Interview is already completed")
    questions = json.loads(interview["questions"])
    index = interview["current_question_index"]
    if index >= len(questions):
        raise HTTPException(status_code=409, detail="All questions are already answered")

    question = questions[index]
    evaluation = await evaluate_answer(question["question"], payload.answer_text)
    answer_id = str(uuid.uuid4())
    with db:
        db.execute(
            """INSERT INTO interview_answers
            (id, interview_id, question_id, answer_text, evaluation, created_at)
            VALUES (?, ?, ?, ?, ?, ?)""",
            (answer_id, interview_id, question["id"], payload.answer_text,
             json.dumps(evaluation), now()),
        )
        db.execute(
            "UPDATE interviews SET current_question_index=? WHERE id=?",
            (index + 1, interview_id),
        )
    complete = index + 1 >= len(questions)
    return {"answer_id": answer_id, "evaluation": evaluation, "complete": complete,
            "next_index": index + 1}


@router.post("/interviews/{interview_id}/complete")
async def complete_interview(interview_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    interview = get_interview(db, interview_id, current_user["uid"])
    answers = db.execute(
        "SELECT * FROM interview_answers WHERE interview_id=? ORDER BY created_at",
        (interview_id,),
    ).fetchall()
    if not answers:
        raise HTTPException(status_code=400, detail="Answer at least one question before completing")

    evaluations = [json.loads(answer["evaluation"]) for answer in answers]
    category_totals = {
        "relevance": 0,
        "technical_accuracy": 0,
        "completeness": 0,
        "clarity": 0,
        "examples": 0,
    }
    for evaluation in evaluations:
        for category in category_totals:
            category_totals[category] += float(evaluation.get(category, 0))
    count = len(evaluations)
    averages = {category: total / count for category, total in category_totals.items()}
    overall = round(sum(averages.values()) / 5 * 20)
    questions = json.loads(interview["questions"])

    with db:
        db.execute(
            "UPDATE interviews SET interview_status=?, overall_score=?, completed_at=? WHERE id=?",
            ("completed", overall, now(), interview_id),
        )

    weakest = sorted(averages, key=averages.get)[:2]
    strongest = sorted(averages, key=averages.get, reverse=True)[:2]
    human_names = {
        "relevance": "Answer relevance",
        "technical_accuracy": "Technical knowledge",
        "completeness": "Completeness",
        "clarity": "Communication clarity",
        "examples": "Practical examples",
    }
    return {
        "overall_score": overall,
        "technical_knowledge_score": round(averages["technical_accuracy"] * 20),
        "communication_clarity_score": round(averages["clarity"] * 20),
        "answer_relevance_score": round(averages["relevance"] * 20),
        "completeness_score": round(averages["completeness"] * 20),
        "strongest_answers": [human_names[item] for item in strongest],
        "weakest_answers": [human_names[item] for item in weakest],
        "improvement_suggestions": [
            "Use the STAR or structured problem-solving format.",
            "Support claims with concrete examples and outcomes.",
            "Cover technical trade-offs and edge cases.",
        ],
        "recommendations": [
            "Practice 2 technical questions in the target role each day.",
            "Prepare a concise project case study.",
        ],
    }


@router.get("/interviews/{interview_id}/report")
async def interview_report(interview_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    interview = get_interview(db, interview_id, current_user["uid"])
    if interview["interview_status"] != "completed":
        raise HTTPException(status_code=409, detail="Complete the interview to generate a report")
    answers = db.execute(
        "SELECT * FROM interview_answers WHERE interview_id=? ORDER BY created_at",
        (interview_id,),
    ).fetchall()
    questions = json.loads(interview["questions"])
    question_evaluations = []
    for answer in answers:
        question = next((item for item in questions if item["id"] == answer["question_id"]), None)
        question_evaluations.append({
            "question": question["question"] if question else answer["question_id"],
            "answer": answer["answer_text"],
            "evaluation": json.loads(answer["evaluation"]),
        })

    session = get_session(db, interview["session_id"], current_user["uid"])
    ats_report = json.loads(session["ats_report"]) if session.get("ats_report") else {}
    completion = await complete_interview(interview_id, db, current_user)
    return {
        "candidate": {
            "name": session["candidate_name"],
            "target_role": session["target_role"],
            "experience_level": session["experience_level"],
        },
        "ats_score": ats_report.get("ats_score"),
        "interview": completion,
        "question_evaluations": question_evaluations,
        "missing_technical_skills": ats_report.get("missing_or_weak_skills", []),
        "improvement_plan": completion["improvement_suggestions"],
        "recommended_practice_questions": completion["recommendations"],
    }


@router.post("/interviews/{interview_id}/video-session")
async def video_session(interview_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    get_interview(db, interview_id, current_user["uid"])
    return await list_managed_agents()


@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str, db=Depends(get_db), current_user=Depends(get_current_user)):
    get_session(db, session_id, current_user["uid"])
    interviews = db.execute(
        "SELECT id FROM interviews WHERE session_id=?", (session_id,)
    ).fetchall()
    with db:
        for interview in interviews:
            db.execute("DELETE FROM interview_answers WHERE interview_id=?", (interview["id"],))
        db.execute("DELETE FROM interviews WHERE session_id=?", (session_id,))
        db.execute("DELETE FROM candidate_sessions WHERE id=?", (session_id,))
    return {"deleted": True, "session_id": session_id}
