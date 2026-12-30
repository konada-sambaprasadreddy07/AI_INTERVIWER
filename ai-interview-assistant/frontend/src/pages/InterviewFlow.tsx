import { useState } from "react";
import Landing from "./Landing";
import ATSReport from "./ATSReport";
import Progress from "../components/Progress";
import { api } from "../services/api";
import type { ATSReport as ATSReportType, Question, Evaluation } from "../types";

type Phase = "landing" | "report" | "interview" | "final";

export default function InterviewFlow() {
  const [phase, setPhase] = useState<Phase>("landing");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<ATSReportType | null>(null);
  const [interviewId, setInterviewId] = useState("");
  const [question, setQuestion] = useState<Question | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionTotal, setQuestionTotal] = useState(0);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [finalReport, setFinalReport] = useState<any>(null);
  const [videoMessage, setVideoMessage] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoAgentName, setVideoAgentName] = useState("");

  async function setup(values: { candidate_name: string; target_role: string; experience_level: string; job_description: string; file: File }) {
    setBusy(true);
    setError("");
    try {
      const session = await api.createSession({
        candidate_name: values.candidate_name,
        target_role: values.target_role,
        experience_level: values.experience_level,
        job_description: values.job_description,
      });
      (window as any).__sessionId = session.id;
      await api.uploadResume(session.id, values.file);
      const ats = await api.analyze(session.id);
      setReport(ats);
      setPhase("report");
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete analysis");
    } finally {
      setBusy(false);
    }
  }

  async function submitAnswer() {
    if (!answer.trim()) return;
    setBusy(true);
    setError("");
    try {
      const result = await api.submitAnswer(interviewId, answer);
      setEvaluation(result.evaluation);
      setAnswer("");
      if (result.complete) {
        await api.complete(interviewId);
        const final = await api.report(interviewId);
        setFinalReport(final);
        setPhase("final");
        setStep(5);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit answer");
    } finally {
      setBusy(false);
    }
  }

  async function nextQuestion() {
    setEvaluation(null);
    const current = await api.currentQuestion(interviewId);
    setQuestion(current.question);
    setQuestionIndex(current.index);
  }

  return (
    <div className="app">
      <nav className="nav">
        <span className="brand"><span>IQ</span> InterVQ</span>
      </nav>
      {phase !== "landing" && <Progress step={step} />}
      {phase === "landing" && <Landing busy={busy} error={error} onSubmit={setup} />}
      {phase === "report" && report && <ATSReport report={report} error={error} busy={busy} onMode={(mode) => {
        void startInterviewWithStoredSession(mode);
      }} />}
      {phase === "interview" && question && (
        <main className="interview-page">
          {videoMessage && <div className="info">{videoMessage}</div>}
          {error && <div className="error">{error}</div>}
          {videoUrl && (
            <section className="card video-card">
              <div className="eyebrow">Beyond Presence video interviewer</div>
              <h2>{videoAgentName}</h2>
              <p>Allow camera and microphone access if your browser asks.</p>
              <iframe
                title="Beyond Presence video interview"
                src={videoUrl}
                allow="camera; microphone; fullscreen"
                allowFullScreen
              />
            </section>
          )}
          <section className="card interviewer-card">
            <div className="avatar">AI</div>
            <div>
              <div className="eyebrow">AI interviewer · {question.category} · {question.difficulty}</div>
              <h1>{question.question}</h1>
            </div>
          </section>
          <section className="card answer-card">
            <div className="progress-label">Question {questionIndex + 1} of {questionTotal}</div>
            {evaluation ? (
              <div className="evaluation">
                <h3>Answer evaluation</h3>
                <div className="rubric">
                  {(["relevance", "technical_accuracy", "completeness", "clarity", "examples"] as const).map((key) =>
                    <div key={key}><span>{key.replace("_", " ")}</span><strong>{evaluation[key]}/5</strong></div>
                  )}
                </div>
                <p>{evaluation.feedback}</p>
                <button className="primary" onClick={nextQuestion}>Next question</button>
              </div>
            ) : (
              <>
                <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your answer..." />
                <button className="primary" disabled={busy || !answer.trim()} onClick={submitAnswer}>Submit answer</button>
              </>
            )}
          </section>
        </main>
      )}
      {phase === "final" && finalReport && (
        <main className="report-page final-page">
          <section className="report-heading"><div><div className="eyebrow">Interview complete</div><h1>Performance report</h1></div><div className="score-ring"><strong>{finalReport.interview.overall_score}</strong><span>/100</span></div></section>
          <section className="report-grid">
            <article className="card wide"><h3>Candidate</h3><p>{finalReport.candidate.name} · {finalReport.candidate.target_role} · {finalReport.candidate.experience_level}</p></article>
            <article className="card"><h3>ATS score</h3><strong className="big-score">{finalReport.ats_score}/100</strong></article>
            <article className="card"><h3>Strong areas</h3><ul>{finalReport.interview.strongest_answers.map((item: string) => <li key={item}>{item}</li>)}</ul></article>
            <article className="card"><h3>Weak areas</h3><ul>{finalReport.interview.weakest_answers.map((item: string) => <li key={item}>{item}</li>)}</ul></article>
            <article className="card wide"><h3>Missing technical skills</h3><div className="chips">{finalReport.missing_technical_skills.map((item: string) => <span className="chip weak" key={item}>{item}</span>)}</div></article>
            <article className="card wide"><h3>Personalised improvement plan</h3><ul>{finalReport.improvement_plan.map((item: string) => <li key={item}>{item}</li>)}</ul></article>
          </section>
        </main>
      )}
    </div>
  );

  async function startInterviewWithStoredSession(mode: "text" | "video") {
    const sessionId = (window as any).__sessionId;
    if (!sessionId) {
      setError("Session unavailable. Please return to the start.");
      return;
    }
    if (mode === "video" && !window.confirm(
      "The video interview may use your camera and microphone through Beyond Presence. Continue?"
    )) return;

    setBusy(true);
    setError("");
    setVideoMessage("");
    setVideoUrl("");
    try {
      const interview = await api.createInterview(sessionId, mode);
      setInterviewId(interview.id);
      if (mode === "video") {
        const video = await api.videoSession(interview.id);
        if (video.available && video.agents?.length) {
          setVideoUrl(video.agents[0].url);
          setVideoAgentName(video.agents[0].name);
        } else {
          setVideoMessage(`${video.message} Continuing in text mode.`);
        }
      }
      const current = await api.currentQuestion(interview.id);
      setQuestion(current.question); setQuestionIndex(current.index); setQuestionTotal(current.total);
      setPhase("interview"); setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start interview");
    } finally {
      setBusy(false);
    }
  }
}
