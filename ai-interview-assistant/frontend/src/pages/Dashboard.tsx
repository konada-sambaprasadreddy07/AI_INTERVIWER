import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./auth.css";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    if (!window.confirm("Are you sure you want to log out?")) return;
    setError("");
    let message = "You have been logged out successfully.";
    let warning = false;
    try {
      await logout();
    } catch (logoutError) {
      message = logoutError instanceof Error
        ? logoutError.message
        : "You are signed out on this device, but the server could not revoke the session.";
      warning = true;
    }
    (window as Window & { __sessionId?: string }).__sessionId = undefined;
    navigate("/", { replace: true, state: { message, warning } });
  }

  return (
    <main className="member-page">
      <header className="member-nav">
        <Link className="auth-brand" to="/"><span>IQ</span> InterVQ</Link>
        <div className="member-actions">
          <button className="member-logout" onClick={handleLogout}>Log out</button>
          <div className="profile-wrap">
            <button className="profile-trigger" aria-expanded={profileOpen} onClick={() => setProfileOpen(!profileOpen)}>
              <span className="profile-avatar">{(user?.displayName || user?.email || "U").slice(0, 1).toUpperCase()}</span>
              <span className="profile-trigger-name">{user?.displayName || "My account"}</span>
              <span aria-hidden="true">⌄</span>
            </button>
            {profileOpen && (
              <div className="profile-menu">
                <strong>{user?.displayName || "InterVQ user"}</strong>
                <span>{user?.email}</span>
                <button onClick={handleLogout}>Log out</button>
              </div>
            )}
          </div>
        </div>
      </header>
      <section className="member-content">
        <div className="member-kicker">YOUR PREPARATION SPACE</div>
        <h1>Welcome{user?.displayName ? `, ${user.displayName}` : " back"}.</h1>
        <p>Make your next interview feel more familiar. Start with your resume and the role you want.</p>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <div className="member-card">
          <span className="member-card-icon">✦</span>
          <div><strong>Ready to prepare?</strong><span>Get a resume match report and practise interview questions shaped around your target role.</span></div>
          <Link className="auth-submit member-cta" to="/prepare">Start preparation <span>→</span></Link>
        </div>
      </section>
      <footer className="member-footer">InterVQ · Personalised interview practice</footer>
    </main>
  );
}
