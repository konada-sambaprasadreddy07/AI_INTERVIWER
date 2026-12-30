from app.services.groq_service import groq


async def evaluate_answer(question: str, answer: str) -> dict:
    fallback = {
        "relevance": 4 if len(answer) >= 20 else 2,
        "technical_accuracy": 3,
        "completeness": 4 if len(answer) >= 80 else 2,
        "clarity": 4 if len(answer) >= 20 else 2,
        "examples": 3 if any(word in answer.lower() for word in ("for example", "such as", "instance")) else 1,
        "feedback": "Your answer is understandable. Support the explanation with a specific example or measurable outcome.",
    }
    system = "Evaluate only the answer content using scores 0-5 for relevance, technical_accuracy, completeness, clarity, and examples. Return JSON."
    prompt = f"Question: {question}\nAnswer: {answer}"
    result = await groq.complete_json(system, prompt, fallback)
    required = ("relevance", "technical_accuracy", "completeness", "clarity", "examples")
    if not all(key in result for key in required):
        return fallback
    return result
