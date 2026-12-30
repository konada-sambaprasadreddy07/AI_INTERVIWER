import { useState } from "react";
import "./home.css";

type IconName =
  | "sparkles"
  | "file"
  | "chart"
  | "chat"
  | "video"
  | "arrow"
  | "check"
  | "shield"
  | "target"
  | "briefcase"
  | "compass";

const iconPaths: Record<IconName, string[]> = {
  sparkles: ["M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z", "M19 14l1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14z"],
  file: ["M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z", "M14 2v6h6", "M8 13h8", "M8 17h8", "M8 9h2"],
  chart: ["M3 3v18h18", "M18 17V9", "M13 17V5", "M8 17v-3"],
  chat: ["M21 11.5a8.4 8.4 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.4 8.4 0 01-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.4 8.4 0 013.8-.9h.5a8.5 8.5 0 018 8v.5z"],
  video: ["M23 7l-7 5 7 5V7z", "M1 5a2 2 0 012-2h11a2 2 0 012 2v14a2 2 0 01-2 2H3a2 2 0 01-2-2V5z"],
  arrow: ["M5 12h14", "M12 5l7 7-7 7"],
  check: ["M20 6L9 17l-5-5"],
  shield: ["M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z", "M9 12l2 2 4-4"],
  target: ["M12 22a10 10 0 110-20 10 10 0 010 20z", "M12 18a6 6 0 110-12 6 6 0 010 12z", "M12 14a2 2 0 100-4 2 2 0 000 4z"],
  briefcase: ["M3 7h18v13H3z", "M8 7V4h8v3", "M3 12h18", "M10 12v2h4v-2"],
  compass: ["M12 22a10 10 0 110-20 10 10 0 010 20z", "M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3 6.3-2.1z"],
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name].map((path) => <path d={path} key={path} />)}
    </svg>
  );
}

const highlights: { icon: IconName; title: string; copy: string }[] = [
  { icon: "sparkles", title: "AI-powered analysis", copy: "Understand the story your resume tells." },
  { icon: "chart", title: "ATS compatibility", copy: "See how your experience matches the role." },
  { icon: "chat", title: "Personalised practice", copy: "Questions shaped around your next move." },
  { icon: "target", title: "Instant feedback", copy: "Know what to improve after every answer." },
];

const features: { icon: IconName; number: string; title: string; copy: string }[] = [
  { icon: "file", number: "01", title: "AI Resume Analyzer", copy: "Upload your resume and compare it with a job description. Find matching skills, missing keywords and areas to improve." },
  { icon: "chart", number: "02", title: "ATS Score Checker", copy: "Understand how closely your resume matches the role with a clear, explainable compatibility estimate." },
  { icon: "chat", number: "03", title: "AI Mock Interview", copy: "Practise technical and behavioural interviews with questions based on your experience and target role." },
  { icon: "video", number: "04", title: "AI Video Interviewer", copy: "Meet an interactive AI avatar through Beyond Presence when a video agent is available." },
];

const steps = [
  { number: "01", title: "Enter your details", copy: "Tell us your name, experience and target role." },
  { number: "02", title: "Share your resume", copy: "Upload a resume and add the job description." },
  { number: "03", title: "Get your analysis", copy: "Review your compatibility score and skill gaps." },
  { number: "04", title: "Practise your way", copy: "Choose a text interview or an available video interviewer." },
  { number: "05", title: "Grow with feedback", copy: "Get answer scores and practical improvement ideas." },
];

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "About", href: "#about" },
];

export default function Home({
  onGetStarted,
  onLogin,
  onDemo,
  onDashboard,
  isAuthenticated,
  notice,
  noticeWarning,
}: {
  onGetStarted: () => void;
  onLogin: () => void;
  onDemo: () => void;
  onDashboard: () => void;
  isAuthenticated: boolean;
  notice?: string;
  noticeWarning: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  function navigateTo(href: string) {
    setMenuOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="home-page">
      <header className="home-nav">
        <a className="home-brand" href="#home" onClick={() => navigateTo("#home")} aria-label="InterVQ home">
          <span className="brand-mark"><Icon name="sparkles" size={19} /></span>
          <span>Inter<span className="brand-accent">VQ</span></span>
        </a>
        <nav className={menuOpen ? "home-links open" : "home-links"} aria-label="Main navigation">
          <a href="#home" onClick={() => navigateTo("#home")}>Home</a>
          {navLinks.map((link) => <a href={link.href} key={link.href} onClick={() => navigateTo(link.href)}>{link.label}</a>)}
          {!isAuthenticated && <button className="mobile-login" onClick={() => { setMenuOpen(false); onLogin(); }}>Log in</button>}
          <button className="mobile-start" onClick={() => { setMenuOpen(false); onGetStarted(); }}>Get started <Icon name="arrow" size={16} /></button>
        </nav>
        <div className="nav-actions">
          {isAuthenticated
            ? <button className="login-button" onClick={onDashboard}>Dashboard</button>
            : <button className="login-button" onClick={onLogin}>Log in</button>}
          <button className="button button-small button-primary" onClick={onGetStarted}>Get started <Icon name="arrow" size={16} /></button>
        </div>
        <button className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span />
        </button>
      </header>

      <main>
        <section className="home-hero" id="home">
          {notice && <div className={noticeWarning ? "logout-notice warning" : "logout-notice"} role={noticeWarning ? "alert" : "status"}>{notice}</div>}
          <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
          <div className="hero-copy">
            <div className="hero-pill"><span className="pulse-dot" /> YOUR NEXT CHAPTER STARTS HERE</div>
            <h1>Your next opportunity starts with <span>better preparation.</span></h1>
            <p className="hero-description">Analyse your resume, discover your skill gaps, and practise real-world interviews with your personal AI interviewer.</p>
            <div className="hero-actions">
              <button className="button button-primary" onClick={onGetStarted}>Get started <Icon name="arrow" /></button>
              <button className="button button-ghost" onClick={() => navigateTo("#features")}><span className="play-icon">▶</span> Explore features</button>
            </div>
            <button className="demo-link" onClick={onDemo}>Explore the sample demo <Icon name="arrow" size={14} /></button>
            <div className="hero-proof"><div className="proof-avatars"><span>A</span><span>M</span><span>J</span></div><p><strong>Make every practice count.</strong><br />Clear feedback. Better answers. More confidence.</p></div>
          </div>

          <div className="hero-visual" aria-label="Illustration of the InterVQ interview dashboard">
            <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
            <div className="dashboard-window">
              <div className="window-top"><div className="window-dots"><i /><i /><i /></div><span>INTERVQ / OVERVIEW</span><span className="window-live"><i /> LIVE</span></div>
              <div className="dashboard-content">
                <div className="dashboard-greeting"><div><span className="micro-label">YOUR PREPARATION SPACE</span><h3>Good morning, Alex <span>✦</span></h3><p>Your next interview is within reach.</p></div><div className="tiny-avatar">A</div></div>
                <div className="dashboard-cards">
                  <div className="mini-panel ats-mini">
                    <div className="panel-heading"><span>RESUME MATCH</span><Icon name="arrow" size={15} /></div>
                    <div className="mini-score-row"><div className="mini-ring"><span>85</span></div><div><strong>Strong match</strong><small>for Product Designer</small></div></div>
                    <div className="mini-tags"><span>UX research</span><span>Figma</span><span>+4 skills</span></div>
                  </div>
                  <div className="mini-panel progress-mini">
                    <div className="panel-heading"><span>PREP PROGRESS</span><span className="tiny-trend">↗ 12%</span></div>
                    <div className="progress-chart"><div className="chart-grid" /><svg viewBox="0 0 220 72" role="img" aria-label="Practice score trending upward"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9b8cff" stopOpacity=".35" /><stop offset="1" stopColor="#9b8cff" stopOpacity="0" /></linearGradient></defs><path d="M4 60 C30 55 34 47 54 49 S83 36 103 40 S133 25 151 30 S181 15 216 8 L216 72 L4 72Z" fill="url(#chartFill)" /><path d="M4 60 C30 55 34 47 54 49 S83 36 103 40 S133 25 151 30 S181 15 216 8" fill="none" stroke="#a99aff" strokeWidth="2.5" /></svg></div>
                    <div className="chart-legend"><span>LAST 7 DAYS</span><strong>+12 pts</strong></div>
                  </div>
                </div>
                <div className="interviewer-preview">
                  <div className="preview-person"><div className="preview-face"><span /><i /></div><span className="preview-online" /></div>
                  <div className="preview-copy"><span className="micro-label">YOUR AI INTERVIEWER</span><strong>Ready when you are.</strong><small>Personalised practice, one question at a time.</small></div>
                  <span className="preview-arrow"><Icon name="arrow" size={17} /></span>
                </div>
                <div className="dashboard-footer"><span><i className="status-dot" /> Your progress is saved</span><span>SESSION SAVED <Icon name="shield" size={12} /></span></div>
              </div>
            </div>
            <div className="float-note float-note-top"><span className="float-check"><Icon name="check" size={14} /></span><span><strong>Resume analysed</strong><small>Skills matched to your role</small></span></div>
            <div className="float-note float-note-bottom"><span className="float-spark"><Icon name="sparkles" size={16} /></span><span><strong>Practice with purpose</strong><small>Questions made for you</small></span></div>
          </div>
          <a className="scroll-cue" href="#highlights" onClick={(event) => { event.preventDefault(); navigateTo("#highlights"); }}><span /> SCROLL TO EXPLORE</a>
        </section>

        <section className="highlight-band" id="highlights" aria-label="InterVQ highlights">
          {highlights.map((item) => <article className="highlight-item" key={item.title}><span className="highlight-icon"><Icon name={item.icon} /></span><div><h3>{item.title}</h3><p>{item.copy}</p></div></article>)}
        </section>

        <section className="section features-section" id="features">
          <div className="section-heading"><span className="section-kicker">ONE CALM, CLEAR PLAN</span><h2>Everything you need to<br /><span>crack your next interview.</span></h2><p>From your first resume review to your final answer, prepare with a plan built around you.</p></div>
          <div className="feature-grid">
            {features.map((feature) => <article className="feature-card" key={feature.number}>
              <div className="feature-card-top"><span className="feature-icon"><Icon name={feature.icon} size={22} /></span><span className="feature-number">{feature.number}</span></div>
              <h3>{feature.title}</h3><p>{feature.copy}</p><span className="feature-link">BUILT AROUND YOUR NEXT STEP <Icon name="arrow" size={14} /></span>
            </article>)}
          </div>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="section steps-inner">
            <div className="section-heading steps-heading"><span className="section-kicker">A LITTLE PREP GOES A LONG WAY</span><h2>From “what if?” to<br /><span>“I’ve got this.”</span></h2><p>A simple five-step path to show up prepared and feel more confident.</p></div>
            <div className="steps-list">{steps.map((step, index) => <article className="step-item" key={step.number}><div className="step-marker"><span>{step.number}</span>{index < steps.length - 1 && <i />}</div><div><h3>{step.title}</h3><p>{step.copy}</p></div><Icon name={index === 4 ? "check" : "arrow"} size={18} /></article>)}</div>
          </div>
        </section>

        <section className="section practice-section" id="interview">
          <div className="practice-copy"><span className="section-kicker">PRACTISE WITHOUT THE PRESSURE</span><h2>Meet your personal<br /><span>AI interviewer.</span></h2><p>Go beyond a list of generic questions. Practise with prompts connected to your experience, then get clear feedback you can use for your next answer.</p>
            <ul className="practice-list"><li><span><Icon name="check" size={14} /></span>Text interviews, at your own pace</li><li><span><Icon name="check" size={14} /></span>Optional video agent when configured</li><li><span><Icon name="check" size={14} /></span>Answer feedback and practical next steps</li></ul>
            <button className="button button-primary" onClick={onGetStarted}>Try a practice interview <Icon name="arrow" /></button>
          </div>
          <div className="chat-mock">
            <div className="chat-top"><div className="chat-person"><div className="chat-avatar"><Icon name="sparkles" size={17} /></div><span><strong>InterVQ interviewer</strong><small><i /> Here to help you practise</small></span></div><span className="chat-menu">•••</span></div>
            <div className="chat-context"><span>PYTHON DEVELOPER</span><span>QUESTION 03 / 08</span></div>
            <div className="chat-bubble ai-bubble"><span className="bubble-label">YOUR INTERVIEWER</span><p>Tell me about a project where you used Python to solve a challenging problem. What was your approach?</p></div>
            <div className="chat-bubble user-bubble"><span className="bubble-label">YOUR ANSWER</span><p>I built a small tool to automate a repetitive data-cleaning task. I broke it into clear steps, added checks for missing values, and tested it with different inputs.</p></div>
            <div className="feedback-note"><span className="feedback-icon"><Icon name="sparkles" size={15} /></span><p><strong>A helpful start.</strong> Next, share the result—what improved because of your tool?</p></div>
            <div className="chat-input-mock"><span>Write your answer...</span><span className="send-mock"><Icon name="arrow" size={15} /></span></div>
            <div className="chat-disclaimer">SAMPLE CONVERSATION · ILLUSTRATIVE ONLY</div>
          </div>
        </section>

        <section className="results-section" id="results">
          <div className="section results-inner">
            <div className="results-heading"><span className="section-kicker">A CLEARER PICTURE OF YOUR PROGRESS</span><h2>Know where you stand.<br /><span>Improve every day.</span></h2><p>See your strengths, focus your practice, and make your next attempt more intentional.</p><button className="button button-ghost" onClick={onGetStarted}>Build your first report <Icon name="arrow" /></button></div>
            <div className="results-dashboard">
              <div className="results-dash-top"><span>PREPARATION REPORT</span><span className="sample-badge">SAMPLE DATA</span></div>
              <div className="result-scores">
                <div className="result-score-card"><span>ATS COMPATIBILITY</span><div className="result-score-line"><strong>85</strong><small>/100</small><div className="small-gauge"><i /></div></div><small>Strong match for this role</small></div>
                <div className="result-score-card"><span>INTERVIEW PRACTICE</span><div className="result-score-line"><strong>82</strong><small>/100</small><div className="small-gauge gauge-blue"><i /></div></div><small>Based on sample answers</small></div>
              </div>
              <div className="results-metrics">
                <div className="metric-row"><span>Technical knowledge</span><div><i style={{ width: "78%" }} /></div><strong>78</strong></div>
                <div className="metric-row"><span>Answer clarity</span><div><i style={{ width: "88%" }} /></div><strong>88</strong></div>
                <div className="metric-row"><span>Role relevance</span><div><i style={{ width: "84%" }} /></div><strong>84</strong></div>
              </div>
              <div className="improve-row"><span className="improve-icon"><Icon name="compass" size={16} /></span><span><strong>Area to improve</strong><small>Add specific outcomes to project examples</small></span><span className="improve-arrow"><Icon name="arrow" size={15} /></span></div>
              <p className="sample-caption">Illustrative values only — your results depend on your own resume and practice answers.</p>
            </div>
          </div>
        </section>

        <section className="about-strip" id="about"><div className="about-icon"><Icon name="shield" size={23} /></div><div><span className="section-kicker">MADE FOR THE HUMAN BEHIND THE RESUME</span><h2>Preparation should build confidence, not pressure.</h2><p>InterVQ helps you find a clear next step, practise at your pace, and learn from every answer.</p></div></section>

        <section className="final-cta"><div className="cta-orb" /><span className="section-kicker">YOUR NEXT CHAPTER IS YOURS TO WRITE</span><h2>Your dream job deserves<br /><span>better preparation.</span></h2><p>Start practising today and take one more confident step toward your next opportunity.</p><button className="button button-primary" onClick={onGetStarted}>Start your AI interview <Icon name="arrow" /></button><small>No account needed in this version</small></section>
      </main>

      <footer className="home-footer" id="privacy">
        <div className="footer-main"><div className="footer-brand"><a className="home-brand" href="#home" onClick={() => navigateTo("#home")}><span className="brand-mark"><Icon name="sparkles" size={19} /></span><span>Inter<span className="brand-accent">VQ</span></span></a><p>A thoughtful space to prepare for the opportunities ahead.</p></div>
          <div className="footer-links"><div><strong>EXPLORE</strong><a href="#features" onClick={() => navigateTo("#features")}>Features</a><a href="#how-it-works" onClick={() => navigateTo("#how-it-works")}>How it works</a><a href="#about" onClick={() => navigateTo("#about")}>About InterVQ</a><button onClick={onDemo}>Sample demo</button></div><div><strong>YOUR DATA</strong><a href="#privacy-note" onClick={() => navigateTo("#privacy-note")}>Privacy note</a><span>Contact your app administrator</span></div></div>
        </div>
        <div className="privacy-note" id="privacy-note"><Icon name="shield" size={16} /><p><strong>Privacy note:</strong> This version stores interview information in its configured database and may send resume or answer text to the AI services enabled for the feature. Avoid uploading information you do not want processed by those services.</p></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} InterVQ. Built to help you take your next step.</span><span>AI-assisted practice. Your experience is your own.</span></div>
      </footer>
    </div>
  );
}
