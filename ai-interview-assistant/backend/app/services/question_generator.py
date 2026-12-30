from app.services.groq_service import groq


async def generate_questions(session: dict, evidence: dict) -> list:
    role = session["target_role"]
    experience = session["experience_level"] or "Fresher"
    jd = session["job_description"]
    fallback = [
        {"id": "q1", "category": "Technical", "question": f"What is a core concept you use in {role} work?", "difficulty": "basic"},
        {"id": "q2", "category": "Resume-based", "question": "Which project on your resume best demonstrates your experience?", "difficulty": "basic"},
        {"id": "q3", "category": "Project-related", "question": "Describe the technical decisions you made in that project.", "difficulty": "intermediate"},
        {"id": "q4", "category": "Problem-solving", "question": "How would you debug a requirement that does not match the expected output?", "difficulty": "intermediate"},
        {"id": "q5", "category": "Technical", "question": f"What are the most important technical skills for a {role}?", "difficulty": "intermediate"},
        {"id": "q6", "category": "Resume-based", "question": "Tell me about a mistake you made and what you learned.", "difficulty": "advanced"},
        {"id": "q7", "category": "Behavioural", "question": "Describe a time you handled conflicting priorities.", "difficulty": "advanced"},
        {"id": "q8", "category": "HR", "question": "Why are you interested in this role and how do you plan to grow?", "difficulty": "advanced"},
    ]
    system = "Generate 8 unique interview questions. Progress basic to advanced. Return JSON with a questions array."
    prompt = f"Role: {role}\nExperience: {experience}\nJD: {jd}\nResume evidence: {evidence}"
    result = await groq.complete_json(system, prompt, {"questions": fallback})
    questions = result.get("questions", fallback)
    normalized = []
    for index, item in enumerate(questions[:10], start=1):
        normalized.append({
            "id": item.get("id", f"q{index}"),
            "category": item.get("category", "Technical"),
            "question": item.get("question", fallback[index - 1]["question"] if index <= len(fallback) else "Describe your approach."),
            "difficulty": item.get("difficulty", "intermediate"),
        })
    return normalized or fallback
