import { useState } from "react";
import ResumeUploader from "../components/ResumeUploader";

export default function Landing({ busy, error, onSubmit }: {
  busy: boolean;
  error: string;
  onSubmit: (values: { candidate_name: string; target_role: string; experience_level: string; job_description: string; file: File }) => void;
}) {
  const [candidateName, setCandidateName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [experience, setExperience] = useState("Fresher");
  const [jd, setJd] = useState("");
  const [file, setFile] = useState<File | null>(null);

  return (
    <main className="landing">
      <section className="hero">
        <div className="eyebrow">AI Interview Assistant</div>
        <h1>Get interview-ready.<br /><em>Know exactly why.</em></h1>
        <p>See how your resume matches the role, then practise an adaptive AI interview.</p>
      </section>
      <section className="card setup-card">
        <h2>Start your preparation</h2>
        {error && <div className="error" role="alert">{error}</div>}
        <div className="field-grid">
          <label>Candidate name<input value={candidateName} onChange={(e) => setCandidateName(e.target.value)} placeholder="Alex Morgan" /></label>
          <label>Target role<input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Python Developer" /></label>
        </div>
        <label>Experience level
          <select value={experience} onChange={(e) => setExperience(e.target.value)}>
            <option>Fresher</option><option>Student</option><option>Early career</option><option>Experienced</option>
          </select>
        </label>
        <ResumeUploader file={file} onChange={setFile} />
        <label>Job description
          <textarea value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the complete job description..." />
        </label>
        <button className="primary" disabled={busy || !candidateName.trim() || !targetRole.trim() || !jd.trim() || !file}
          onClick={() => file && onSubmit({ candidate_name: candidateName, target_role: targetRole, experience_level: experience, job_description: jd, file })}>
          {busy ? "Analyzing..." : "Analyze my resume"}
        </button>
      </section>
    </main>
  );
}
