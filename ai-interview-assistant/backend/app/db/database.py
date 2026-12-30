import sqlite3
import json
from pathlib import Path

DB_PATH = Path(__file__).resolve().parents[3] / "ai_interview.db"


def connect():
    connection = sqlite3.connect(DB_PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    return connection


def initialize():
    with connect() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS candidate_sessions (
                id TEXT PRIMARY KEY,
                owner_uid TEXT NOT NULL,
                candidate_name TEXT NOT NULL,
                target_role TEXT NOT NULL,
                experience_level TEXT,
                job_description TEXT,
                resume_file_reference TEXT,
                extracted_resume_text TEXT,
                structured_resume_data TEXT,
                ats_report TEXT,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS interviews (
                id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                interview_mode TEXT NOT NULL,
                interview_status TEXT NOT NULL,
                questions TEXT NOT NULL,
                current_question_index INTEGER NOT NULL,
                overall_score INTEGER,
                created_at TEXT NOT NULL,
                completed_at TEXT
            );
            CREATE TABLE IF NOT EXISTS interview_answers (
                id TEXT PRIMARY KEY,
                interview_id TEXT NOT NULL,
                question_id TEXT NOT NULL,
                answer_text TEXT NOT NULL,
                evaluation TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )
        columns = {
            row["name"] for row in db.execute("PRAGMA table_info(candidate_sessions)")
        }
        if "owner_uid" not in columns:
            db.execute("ALTER TABLE candidate_sessions ADD COLUMN owner_uid TEXT")


initialize()
