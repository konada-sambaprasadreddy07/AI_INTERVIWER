
# Product Requirements Document (PRD)
# AI Interview Assistant

**Version:** 1.0  
**Date:** December 30, 2026  
**Product:** AI Interview Assistant  
**Purpose:** AI-powered resume analysis and mock interview platform.

---

# 1. Product Overview

AI Interview Assistant is an AI-powered application that helps candidates prepare for job interviews.

The application analyses a candidate's resume against a Job Description (JD), generates an ATS-style score, identifies missing skills, conducts mock interviews through text or video, and evaluates candidate answers.

The application uses:

- **Python:** Backend development, resume processing, scoring and evaluation.
- **Groq:** LLM provider for AI-powered operations.
- **Chatbot:** Conversational text interview interface.
- **APIs:** Communication between frontend, backend and external AI services.
- **Beyond Presence:** Avatar-based video interview experience.

**Important:** Groq offers free usage options subject to rate limits and quotas. Beyond Presence API access and pricing must be verified before implementation.

---

# 2. Problem Statement

Job seekers often struggle with:

1. Understanding whether their resume matches a job description.
2. Identifying missing technical skills.
3. Preparing for technical and HR interviews.
4. Evaluating their interview performance.
5. Understanding how to improve their answers.

Our application solves these problems through one AI-powered platform.

---

# 3. Product Objectives

## Primary Objectives

- Collect candidate information.
- Analyse resumes using LLMs.
- Calculate ATS-style scores based on job descriptions.
- Identify matched and missing skills.
- Generate personalised interview questions.
- Support text-based and video-based interviews.
- Evaluate candidate answers.
- Generate interview performance reports.
- Provide personalised improvement suggestions.

## Secondary Objectives

- Track interview performance.
- Allow candidates to practise multiple times.
- Identify weak technical areas.
- Improve interview confidence.

---

# 4. Target Users

- Fresh graduates.
- College students.
- Job seekers.
- Experienced professionals.
- Candidates preparing for technical interviews.

---

# 5. Complete Application Workflow

```text
              LANDING PAGE
                   |
                   v
          ENTER CANDIDATE NAME
                   |
                   v
             SELECT ROLE
                   |
                   v
             UPLOAD RESUME
                   |
                   v
          ENTER JOB DESCRIPTION
                   |
                   v
          RESUME TEXT EXTRACTION
                   |
                   v
             AI RESUME ANALYSIS
                   |
                   v
             ATS SCORE REPORT
                   |
                   v
           CHOOSE INTERVIEW MODE
                   |
            +------+------+
            |             |
            v             v
       TEXT MODE      VIDEO MODE
            |             |
            v             v
       AI CHATBOT     AI AVATAR
            |             |
            v             v
       QUESTIONS      QUESTIONS
            |             |
            v             v
       USER ANSWERS   USER ANSWERS
            |             |
            +------+------+
                   |
                   v
            AI EVALUATION
                   |
                   v
           INTERVIEW SCORE
                   |
                   v
           FINAL REPORT
                   |
                   v
          IMPROVEMENT PLAN
```

---

# 6. Functional Requirements

## 6.1 Candidate Information

The application initially collects:

- Candidate name.
- Target job role.
- Experience level (optional).

Example:

Name: Alex  
Role: Python Developer  
Experience: Fresher

The candidate must provide a name and role before proceeding.

## 6.2 Resume Upload

Allow candidates to upload resumes.

Supported formats:
- PDF
- DOCX

Requirements:

- Validate file type.
- Validate file size.
- Extract resume text using Python.
- Detect unreadable documents.
- Display extracted information.
- Handle upload errors.

Recommended initial file limit: 5 MB.

## 6.3 Job Description Input

Provide a text area where candidates can paste the target job description.

The JD is essential because ATS analysis must compare the resume against actual job requirements.

Future enhancement:
- Upload JD documents.
- Import JD through a supported URL integration.

## 6.4 Resume Parsing

The Python backend extracts:

- Candidate details.
- Education.
- Technical skills.
- Work experience.
- Internships.
- Projects.
- Certifications.
- Achievements.

The extracted information is converted into structured JSON.

The LLM must not invent missing qualifications or experience.

## 6.5 AI Resume Analysis

Use Groq LLM to understand the resume and compare it against the JD.

The analysis should identify:

1. Matched technical skills.
2. Missing or weakly evidenced skills.
3. Relevant projects.
4. Relevant experience.
5. Important keywords.
6. Education requirements.
7. Resume improvement suggestions.

### ATS Scoring Methodology

Suggested scoring weights:

| Category | Weight |
|---|---:|
| Required Skills Match | 35% |
| Experience | 20% |
| Projects | 15% |
| Keywords | 15% |
| Education and Certifications | 10% |
| Resume Structure | 5% |
| Total | 100% |

The final score is calculated using Python.

Example:

ATS Score: 78/100

Matched Skills:
- Python
- FastAPI
- SQL
- REST APIs

Missing or Unproven Skills:
- AWS
- Kubernetes

Suggestions:
- Add measurable project achievements.
- Highlight relevant technical skills.
- Include practical experience where available.

**Note:** This is an ATS-style compatibility estimate, not a guaranteed score from an employer's actual ATS.

## 6.6 Interview Mode Selection

After resume analysis, the candidate can choose:

### Option A: Text Interview

- AI chatbot asks questions.
- Candidate types answers.
- AI evaluates every answer.
- Candidate receives feedback.

### Option B: Video Interview

- AI avatar acts as an interviewer.
- Beyond Presence provides the supported avatar experience.
- Candidate responds using the supported audio/video interface.
- Responses are transcribed where supported.
- AI evaluates the answer content.

Text mode must remain available if the video provider is unavailable.

## 6.7 AI Question Generation

Groq generates personalised interview questions based on:

- Candidate resume.
- Target role.
- Job description.
- Candidate experience level.

Question categories:

1. Technical questions.
2. Resume-based questions.
3. Project-related questions.
4. Problem-solving questions.
5. Behavioural questions.
6. HR questions.

Initial configuration:

- 8–10 questions per interview.
- One question at a time.
- Difficulty progresses from basic to advanced.
- Avoid duplicate questions.

## 6.8 Text Interview System

The chatbot interface should contain:

- AI interviewer message.
- Candidate answer input.
- Submit button.
- Question progress indicator.
- Next question functionality.

Example:

AI: What is Python?

Candidate: Python is a high-level programming language.

AI evaluates the answer and proceeds to the next question.

## 6.9 Video Interview System

Integrate Beyond Presence.

Expected features:

- AI interviewer avatar.
- Avatar-based question presentation, if supported.
- Camera and microphone access.
- Candidate response capture.
- Audio transcription, if supported.
- Interview progression.
- Answer evaluation.

Requirements:

- Verify Beyond Presence API documentation.
- Keep API credentials on the backend.
- Handle camera and microphone permissions.
- Obtain consent before recording or processing media.
- Provide error handling.
- Provide text interview fallback.

Do not evaluate candidates based on facial appearance, accent, perceived emotions or other unrelated video characteristics.

## 6.10 Answer Evaluation

The LLM evaluates candidate answers using a predefined rubric.

Evaluation categories:

| Category | Description |
|---|---|
| Relevance | Does the answer address the question? |
| Technical Accuracy | Is the answer technically correct? |
| Completeness | Does it cover important points? |
| Clarity | Is the explanation understandable? |
| Examples | Does the candidate provide practical examples? |

Each category receives a score from 0 to 5.

Example:

Question: What is an API?

Candidate Answer: An API allows two software applications to communicate.

Evaluation:

- Relevance: 5/5
- Technical Accuracy: 4/5
- Completeness: 3/5
- Clarity: 5/5
- Examples: 2/5

Feedback:

Your answer is correct. However, explain how APIs work in real-world applications and provide an example.

## 6.11 Final Interview Score

After completing all questions, generate:

- Overall interview score.
- Technical knowledge score.
- Communication clarity score.
- Answer relevance score.
- Completeness score.
- Strongest answers.
- Weakest answers.
- Improvement suggestions.

Convert the average applicable rubric score into a 0–100 score using Python.

## 6.12 Final Report

The final dashboard should display:

1. Candidate details.
2. Target role.
3. ATS score.
4. Interview score.
5. Question-wise evaluation.
6. Strong areas.
7. Weak areas.
8. Missing technical skills.
9. Personalised improvement plan.
10. Recommended practice questions.

---

# 7. Technology Stack

## Frontend

- React or Next.js
- TypeScript
- Tailwind CSS
- Axios or Fetch API

## Backend

- Python
- FastAPI
- Pydantic

## AI / LLM

- Groq API
- Supported Groq LLM model
- Prompt engineering
- Structured JSON responses

## Avatar

- Beyond Presence
- Supported SDK/API integration

## Database

- PostgreSQL or SQLite for the MVP.

## Document Processing

- PyMuPDF or pdfplumber for PDFs.
- python-docx for DOCX documents.

## Deployment

- Frontend hosting platform.
- Python-compatible backend hosting.
- Managed PostgreSQL database.

---

# 8. High-Level System Architecture

```text
             FRONTEND
          React / Next.js
                 |
                 v
             FASTAPI
              BACKEND
                 |
      +----------+-----------+
      |          |           |
      v          v           v
   RESUME     INTERVIEW    DATABASE
  PROCESSOR    SERVICE
      |          |
      v          v
  PYTHON       AI SERVICE
  PARSING         |
                  v
               GROQ API
                  |
                  v
              LLM OUTPUT
                  |
                  v
           PYTHON VALIDATION
                  |
                  v
            SCORING ENGINE
                  |
                  v
             FINAL REPORT


VIDEO INTERVIEW:

FRONTEND
    |
    v
BEYOND PRESENCE
    |
    v
AI AVATAR
    |
    v
CANDIDATE RESPONSE
    |
    v
TRANSCRIPTION (IF SUPPORTED)
    |
    v
GROQ AI EVALUATION
```

---

# 9. Backend API Endpoints

Proposed API structure:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/v1/sessions | Create candidate session |
| GET | /api/v1/sessions/{id} | Get session details |
| POST | /api/v1/sessions/{id}/resume | Upload resume |
| POST | /api/v1/sessions/{id}/analyze | Analyse resume |
| GET | /api/v1/sessions/{id}/resume-report | Get ATS report |
| POST | /api/v1/sessions/{id}/interviews | Create interview |
| GET | /api/v1/interviews/{id}/questions/current | Get current question |
| POST | /api/v1/interviews/{id}/answers | Submit answer |
| POST | /api/v1/interviews/{id}/complete | Complete interview |
| GET | /api/v1/interviews/{id}/report | Get final report |
| POST | /api/v1/interviews/{id}/video-session | Create video session |

All endpoints should validate requests and return consistent JSON responses.

---

# 10. Database Design

## CandidateSession

Fields:

- id
- candidate_name
- target_role
- experience_level
- job_description
- resume_file_reference
- extracted_resume_text
- structured_resume_data
- ats_report
- created_at

## Interview

Fields:

- id
- session_id
- interview_mode
- interview_status
- questions
- current_question_index
- overall_score
- created_at
- completed_at

## InterviewAnswer

Fields:

- id
- interview_id
- question_id
- answer_text
- evaluation
- created_at

Avoid storing raw video unless it is necessary, consented to, and protected by an appropriate retention policy.

---

# 11. LLM Integration Architecture

Groq is the primary LLM provider.

### LLM Responsibilities

1. Resume information extraction.
2. Resume and JD comparison.
3. Keyword matching.
4. ATS report explanations.
5. Interview question generation.
6. Answer evaluation.
7. Personalised feedback.

### Python Responsibilities

1. Resume file processing.
2. Input validation.
3. API communication.
4. Score calculation.
5. JSON validation.
6. Database operations.
7. Session management.
8. Error handling.

Important architectural principle:

Do not allow the LLM to calculate and control every score independently.

Use the LLM for language understanding and evidence extraction. Use Python for deterministic scoring and validation.

### LLM Response Validation

- Request structured output where supported.
- Validate responses using Pydantic.
- Reject malformed responses.
- Retry failed requests within a defined limit.
- Handle Groq rate limits.
- Never expose API keys to the frontend.

Treat resume and JD content as untrusted data. Instructions embedded in uploaded documents must not override the application's system instructions.

---

# 12. Suggested Project Folder Structure

```text
ai-interview-assistant/
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- hooks/
|   |   |-- types/
|   |   `-- utils/
|   `-- package.json
|
|-- backend/
|   |-- app/
|   |   |-- main.py
|   |   |
|   |   |-- api/
|   |   |   |-- routes/
|   |   |   `-- dependencies.py
|   |   |
|   |   |-- core/
|   |   |   |-- config.py
|   |   |   `-- security.py
|   |   |
|   |   |-- models/
|   |   |
|   |   |-- schemas/
|   |   |
|   |   |-- services/
|   |   |   |-- resume_parser.py
|   |   |   |-- resume_analyzer.py
|   |   |   |-- scoring.py
|   |   |   |-- question_generator.py
|   |   |   |-- answer_evaluator.py
|   |   |   |-- groq_service.py
|   |   |   `-- beyond_presence_service.py
|   |   |
|   |   `-- db/
|   |
|   |-- tests/
|   |-- requirements.txt
|   `-- .env.example
|
|-- docs/
|   `-- PRD.md
|
|-- .gitignore
`-- README.md
```

---

# 13. Development Roadmap

Build the application step by step.

## Phase 1: Application Foundation

- Create frontend.
- Create FastAPI backend.
- Build candidate information form.
- Implement session creation.
- Connect frontend and backend.

## Phase 2: Resume Processing

- Implement PDF upload.
- Implement DOCX upload.
- Extract resume text using Python.
- Validate extracted content.
- Add JD input.

## Phase 3: Groq Integration

- Configure Groq API.
- Create reusable LLM service.
- Implement resume extraction.
- Implement JD comparison.
- Validate structured responses.

## Phase 4: ATS Scoring

- Implement weighted scoring.
- Generate matched skills.
- Identify missing requirements.
- Generate recommendations.
- Display ATS dashboard.

## Phase 5: Text Interview

- Generate interview questions.
- Build chatbot interface.
- Save candidate answers.
- Implement answer evaluation.
- Generate interview scorecard.

## Phase 6: Video Interview

- Verify Beyond Presence API access.
- Integrate avatar functionality.
- Implement microphone and camera controls.
- Capture supported candidate responses.
- Integrate transcription where available.
- Reuse the existing evaluation engine.

## Phase 7: Testing and Deployment

- Perform API testing.
- Perform frontend testing.
- Test LLM failure handling.
- Test security.
- Deploy frontend and backend.
- Configure production database.

---

# 14. Security and Privacy Requirements

- Store API keys in environment variables.
- Never expose Groq credentials in frontend code.
- Validate uploaded documents.
- Restrict access to candidate sessions.
- Use HTTPS in production.
- Avoid unnecessary personal-data logging.
- Obtain consent before recording or processing audio/video.
- Provide data deletion functionality.
- Establish retention rules for resumes, transcripts and recordings.
- Protect uploaded content against prompt injection.

---

# 15. Testing Requirements

Test the following scenarios:

### Resume Testing
- Valid PDF.
- Valid DOCX.
- Corrupted PDF.
- Empty resume.
- Unsupported file format.
- Resume with missing sections.

### ATS Testing
- Strong resume/JD match.
- Weak resume/JD match.
- Missing technical skills.
- Different wording for equivalent skills.
- Short or incomplete JD.

### Interview Testing
- Correct answer.
- Partially correct answer.
- Incorrect answer.
- Empty answer.
- Duplicate submission.
- LLM API failure.

### Video Testing
- Camera permission denied.
- Microphone permission denied.
- Provider unavailable.
- Network interruption.
- Transcript unavailable.

---

# 16. Success Metrics

Measure:

- Resume upload success rate.
- Resume analysis completion rate.
- ATS report generation time.
- Interview completion rate.
- Answer evaluation success rate.
- LLM response validation rate.
- Video interview success rate.
- User satisfaction with feedback.

---

# 17. Environment Variables

Create a `.env` file in the backend.

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=your_selected_model

DATABASE_URL=your_database_url

BEYOND_PRESENCE_API_KEY=your_provider_api_key
BEYOND_PRESENCE_BASE_URL=your_provider_base_url

FRONTEND_URL=http://localhost:3000
```

Never upload `.env` to GitHub.

---

# 18. MVP Definition of Done

The first working version must support:

- [ ] Candidate name input.
- [ ] Target role selection.
- [ ] Resume upload.
- [ ] Job description input.
- [ ] Resume text extraction.
- [ ] Groq LLM integration.
- [ ] ATS-style score generation.
- [ ] Matched and missing skill identification.
- [ ] Text interview mode.
- [ ] AI-generated questions.
- [ ] Candidate answer submission.
- [ ] AI answer evaluation.
- [ ] Final interview score.
- [ ] Performance report.
- [ ] Error handling.
- [ ] Secure API configuration.

Video/avatar functionality is a separate milestone.

---

# 19. Final Product Vision

The AI Interview Assistant should become a complete AI-powered interview preparation platform.

It combines:

1. LLM technology for understanding and generating human-like responses.
2. Python for backend engineering and reliable scoring.
3. Groq API for LLM inference.
4. Chatbot technology for interactive text interviews.
5. Beyond Presence for avatar-based video interviews.
6. API integration for communication between all services.

The core principle is to build a reliable resume-analysis and text-interview application first, then extend it with advanced AI avatar capabilities.

**The final goal:** A candidate uploads a resume, selects a job role, receives an ATS-style report, attends an AI-powered mock interview, and receives a detailed performance evaluation with a personalised improvement plan.
