import re

WEIGHTS = {
    "skills": 35,
    "experience": 20,
    "projects": 15,
    "keywords": 15,
    "education": 10,
    "structure": 5,
}


def normalize_skill(skill: str) -> str:
    return re.sub(r"[^a-z0-9+#]", "", skill.lower())


def calculate_ats(resume_text: str, job_description: str, evidence: dict) -> dict:
    resume = resume_text.lower()
    jd = job_description.lower()
    jd_words = set(re.findall(r"[a-z][a-z0-9+#.-]{2,}", jd))
    resume_words = set(re.findall(r"[a-z][a-z0-9+#.-]{2,}", resume))

    claimed = evidence.get("technical_skills", [])
    matched = []
    missing = []
    for skill in claimed:
        normalized = normalize_skill(skill)
        if normalized and (normalized in resume or normalized in jd):
            matched.append(skill)
    for word in sorted(jd_words):
        if len(word) >= 4 and word not in resume_words and word not in {"candidate", "required", "experience"}:
            missing.append(word)
    missing = missing[:12]

    matched_set = set(normalize_skill(skill) for skill in matched)
    jd_skill_count = max(1, len(set(normalize_skill(word) for word in jd_words if len(word) >= 4)))
    skill_ratio = min(1, len(matched_set) / jd_skill_count)
    experience_ratio = 0.5 if evidence.get("work_experience") or evidence.get("internships") else 0.25
    project_ratio = 1 if evidence.get("projects") else 0.25
    keyword_overlap = len(jd_words & resume_words) / max(1, len(jd_words))
    education_ratio = 0.8 if evidence.get("education") else 0.4
    structure_ratio = 1 if all(section in resume for section in ["experience", "education", "skills"]) else 0.7

    score = round(
        WEIGHTS["skills"] * skill_ratio
        + WEIGHTS["experience"] * experience_ratio
        + WEIGHTS["projects"] * project_ratio
        + WEIGHTS["keywords"] * keyword_overlap
        + WEIGHTS["education"] * education_ratio
        + WEIGHTS["structure"] * structure_ratio
    )

    return {
        "ats_score": max(0, min(100, score)),
        "matched_skills": matched[:20],
        "missing_or_weak_skills": missing,
        "relevant_projects": evidence.get("projects", []),
        "relevant_experience": evidence.get("work_experience", []) + evidence.get("internships", []),
        "important_keywords": sorted(jd_words & resume_words)[:20],
        "education_requirements": evidence.get("education", []),
        "suggestions": [
            "Add measurable achievements and outcomes to relevant projects.",
            "Make your strongest required skills explicit in a skills section.",
            "Include keywords only when they are genuinely supported by experience.",
        ],
        "methodology": "Deterministic ATS-style estimate using the PRD's weighted categories.",
    }
