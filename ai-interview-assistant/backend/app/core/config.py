import os
from pathlib import Path


def _unquote_env_value(value: str) -> str:
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
        return value[1:-1]
    return value


env_path = Path(__file__).resolve().parents[2] / ".env"
if env_path.exists():
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), _unquote_env_value(value))


class Settings:
    def __init__(self):
        self.base_dir = Path(__file__).resolve().parents[2]
        self.groq_api_key = os.getenv("GROQ_API_KEY", "")
        self.groq_model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./ai_interview.db")
        self.beyond_presence_api_key = os.getenv("BEYOND_PRESENCE_API_KEY", "")
        self.beyond_presence_base_url = os.getenv(
            "BEYOND_PRESENCE_BASE_URL", "https://api.bey.dev"
        )
        self.frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        self.firebase_project_id = os.getenv("FIREBASE_PROJECT_ID", "")


settings = Settings()
