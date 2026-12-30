import re
from app.services.groq_service import groq


def extract_heuristic(resume_text: str) -> dict:
    lines = [line.strip() for line in resume_text.splitlines() if line.strip()]
    skill_words = ["Python", "JavaScript", "TypeScript", "Java", "C++", "SQL", "React", "FastAPI",
                    "Django", "Node.js", "AWS", "Docker", "Kubernetes", "Git", "REST APIs"]
    skills = [skill for skill in skill_words if skill.lower() in resume_text.lower()]
    return {
        "candidate_details": {"name": "", "email": "", "phone": ""},
        "education": [line for line in lines if re.search(r"(bachelor|master|degree|university|college)", line, re.I)][:5],
        "technical_skills": skills,
        "work_experience": [line for line in lines if re.search(r"(engineer|developer|analyst|manager|intern)", line, re.I)][:5],
        "internships": [line for line in lines if re.search(r"intern", line, re.I)][:5],
        "projects": [line for line in lines if re.search(r"(project|built|developed|created)", line, re.I)][:5],
        "certifications": [line for line in lines if re.search(r"certif", line, re.I)][:5],
        "achievements": [line for line in lines if re.search(r"(award|achievement|won|rank)", line, re.I)][:5],
    }


async def analyze_resume(resume_text: str) -> dict:
    fallback = extract_heuristic(resume_text)
    system = (
        "Extract only qualifications explicitly present in resume text. "
        "Never infer or invent missing experience. Return JSON."
    )
    prompt = f"Resume text:\n{resume_text[:12000]}"
    result = await groq.complete_json(system, prompt, fallback)
    return fallback if not isinstance(result, dict) else result
