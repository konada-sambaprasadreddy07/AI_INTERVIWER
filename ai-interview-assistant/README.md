# AI Interview Assistant

An AI-powered resume-analysis and mock-interview platform built with React, FastAPI, Groq, and SQLite.

## Features

- Candidate and target-role collection
- PDF/DOCX resume parsing
- ATS-style weighted resume analysis
- Groq-powered extraction, questions, and answer evaluation
- Text interview mode
- Final interview and improvement reports
- Video-session placeholder with text-mode fallback

## Local setup

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

Configure `GROQ_API_KEY` in `backend/.env` for live AI features. The app provides deterministic fallback responses when Groq is not configured.

## Firebase sign-in setup

This app uses Firebase Email/Password Authentication. Before users can sign in:

1. Create a Firebase project and enable **Authentication → Email/Password**.
2. Add a Firebase Web App and copy its API key, auth domain, project ID, and app ID into `frontend/.env.local` using `frontend/.env.example` as a template.
3. In Firebase project settings, create a service-account key. Save the JSON file outside this project folder, then set `FIREBASE_PROJECT_ID` and `GOOGLE_APPLICATION_CREDENTIALS` in `backend/.env` to the project ID and full path to that file.
4. Restart both the backend and frontend.

The service-account file is private and must never be committed or shared. Protected API requests require a valid Firebase ID token. Logging out revokes the user's Firebase refresh tokens on the server and clears the local sign-in state. The `/demo` page uses sample data only and does not sign in or call protected APIs.
