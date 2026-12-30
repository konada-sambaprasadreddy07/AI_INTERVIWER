from pydantic import BaseModel, Field
from typing import Optional, Any


class SessionCreate(BaseModel):
    candidate_name: str = Field(min_length=1)
    target_role: str = Field(min_length=1)
    experience_level: Optional[str] = None
    job_description: str = ""


class AnswerCreate(BaseModel):
    answer_text: str = Field(min_length=1)


class InterviewCreate(BaseModel):
    interview_mode: str = "text"
