import type { ATSReport as ATSReportType } from "../types";

export default function ATSReport({ report, onMode, error, busy }: {
  report: ATSReportType;
  onMode: (mode: "text" | "video") => void;
  error: string;
  busy: boolean;
}) {
  return (
    <main className="report-page">
      <section className="report-heading">
        <div><div className="eyebrow">Resume compatibility</div><h1>Your ATS report</h1></div>
        <div className="score-ring"><strong>{report.ats_score}</strong><span>/100</span></div>
      </section>
      <section className="report-grid">
        <article className="card"><h3>Matched skills</h3><div className="chips">{report.matched_skills.map((item) => <span className="chip good" key={item}>{item}</span>)}</div></article>
        <article className="card"><h3>Missing or weak skills</h3><div className="chips">{report.missing_or_weak_skills.map((item) => <span className="chip weak" key={item}>{item}</span>)}</div></article>
        <article className="card wide"><h3>Improvement suggestions</h3><ul>{report.suggestions.map((item) => <li key={item}>{item}</li>)}</ul><small>{report.methodology}</small></article>
      </section>
      <section className="mode-card card">
        <div><div className="eyebrow">Next step</div><h2>Choose your interview mode</h2></div>
        {error && <div className="error" role="alert">{error}</div>}
        <div className="mode-actions">
          <button className="primary" disabled={busy} onClick={() => onMode("text")}>Text interview</button>
          <button className="secondary" disabled={busy} onClick={() => onMode("video")}>{busy ? "Connecting..." : "Video interview"}</button>
        </div>
      </section>
    </main>
  );
}
