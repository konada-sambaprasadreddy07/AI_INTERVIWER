from pathlib import Path
import fitz
from docx import Document


def extract_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        import io

        text_parts = []
        with fitz.open(stream=content, filetype="pdf") as document:
            for page in document:
                text_parts.append(page.get_text())
        text = "\n".join(text_parts).strip()
    elif suffix == ".docx":
        import io

        document = Document(io.BytesIO(content))
        text = "\n".join(paragraph.text for paragraph in document.paragraphs).strip()
    else:
        raise ValueError("Unsupported resume format")

    if not text:
        raise ValueError("The resume contains no readable text")
    return text
