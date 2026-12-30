import { Link, useNavigate } from "react-router-dom";
import "./auth.css";

export default function DemoPage() {
  const navigate = useNavigate();
  return (
    <main className="member-page">
      <header className="member-nav">
        <Link className="auth-brand" to="/"><span>IQ</span> InterVQ</Link>
        <button className="member-logout" onClick={() => navigate("/", { replace: true })}>Exit Demo</button>
      </header>
      <section className="member-content">
        <div className="member-kicker">DEMO PREVIEW · SAMPLE DATA ONLY</div>
        <h1>See how preparation can feel.</h1>
        <p>This is a read-only preview. It does not create an account, save data, or call the interview APIs.</p>
        <div className="demo-grid">
          <article className="member-card"><div><span className="member-kicker">SAMPLE ATS SCORE</span><strong className="demo-score">85<span>/100</span></strong><span>Illustrative resume match</span></div></article>
          <article className="member-card"><div><span className="member-kicker">SAMPLE INTERVIEW SCORE</span><strong className="demo-score">82<span>/100</span></strong><span>Illustrative answer feedback</span></div></article>
        </div>
        <Link className="auth-submit member-cta" to="/login">Create an account to begin <span>→</span></Link>
      </section>
      <footer className="member-footer">Demo mode is separate from authenticated user accounts.</footer>
    </main>
  );
}
