import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import Home from "./pages/Home";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import DemoPage from "./pages/DemoPage";
import InterviewFlow from "./pages/InterviewFlow";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <main className="route-loading">Checking your sign-in…</main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

function LoginRoute() {
  const { user, loading } = useAuth();
  if (loading) return <main className="route-loading">Checking your sign-in…</main>;
  return user ? <Navigate to="/dashboard" replace /> : <AuthPage />;
}

function HomeRoute() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.message;

  return (
    <Home
      isAuthenticated={Boolean(user)}
      notice={typeof notice === "string" ? notice : undefined}
      noticeWarning={Boolean(location.state?.warning)}
      onGetStarted={() => navigate(user ? "/prepare" : "/login", { state: { from: { pathname: "/prepare" } } })}
      onLogin={() => navigate("/login")}
      onDemo={() => navigate("/demo")}
      onDashboard={() => navigate("/dashboard")}
    />
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRoute />} />
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/prepare" element={<ProtectedRoute><InterviewFlow /></ProtectedRoute>} />
      <Route path="/demo" element={<DemoPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>;
}
