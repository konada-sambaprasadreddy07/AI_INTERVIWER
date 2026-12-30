import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./auth.css";

function friendlyError(error: unknown) {
  if (!(error instanceof Error)) return "We could not sign you in. Please try again.";
  if (error.message.includes("auth/invalid-credential")) return "Email or password is incorrect.";
  if (error.message.includes("auth/email-already-in-use")) return "An account already uses this email.";
  if (error.message.includes("auth/weak-password")) return "Choose a password with at least 6 characters.";
  if (error.message.includes("auth/invalid-email")) return "Enter a valid email address.";
  if (error.message.includes("auth/too-many-requests")) return "Too many attempts. Please wait and try again.";
  return error.message;
}

export default function AuthPage() {
  const { configured, signIn, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegistering) await register(name.trim(), email.trim(), password);
      else await signIn(email.trim(), password);
      const returnTo = location.state?.from?.pathname;
      navigate(typeof returnTo === "string" && returnTo.startsWith("/") ? returnTo : "/dashboard", { replace: true });
    } catch (submitError) {
      setError(friendlyError(submitError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="auth-brand" to="/"><span>IQ</span> InterVQ</Link>
      <section className="auth-card">
        <div className="auth-kicker">YOUR NEXT STEP STARTS HERE</div>
        <h1>{isRegistering ? "Create your account" : "Welcome back"}</h1>
        <p>{isRegistering ? "Create an account to save your interview preparation." : "Sign in to continue your preparation."}</p>
        {!configured ? (
          <div className="auth-setup" role="alert">
            <strong>Firebase setup is needed</strong>
            <span>Add your Firebase web settings to <code>frontend/.env.local</code>, then restart the frontend.</span>
          </div>
        ) : (
          <form onSubmit={submit}>
            {error && <div className="auth-error" role="alert">{error}</div>}
            {isRegistering && <label>Your name<input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required /></label>}
            <label>Email address<input autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>Password<input autoComplete={isRegistering ? "new-password" : "current-password"} type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait..." : isRegistering ? "Create account" : "Sign in"}</button>
          </form>
        )}
        <button className="auth-toggle" onClick={() => { setError(""); setIsRegistering(!isRegistering); }}>
          {isRegistering ? "Already have an account? Sign in" : "New to InterVQ? Create an account"}
        </button>
        <Link className="auth-home-link" to="/">Back to home</Link>
      </section>
      <span className="auth-footnote">Your preparation space, ready when you are.</span>
    </main>
  );
}
