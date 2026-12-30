ALLOWED_EXTENSIONS = {".pdf", ".docx"}
MAX_UPLOAD_BYTES = 5 * 1024 * 1024


def validate_resume_filename(filename: str) -> str:
    from pathlib import Path

    suffix = Path(filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported file format. Upload a PDF or DOCX.")
    return suffix
