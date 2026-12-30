import { firebaseAuth } from "../auth/firebase";

const API = "/api/v1";

async function request(path: string, options?: RequestInit) {
  const user = firebaseAuth?.currentUser;
  if (!user) throw new Error("Please sign in to continue.");
  const token = await user.getIdToken();
  const headers = new Headers(options?.headers);
  headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Request failed");
  return data;
}

export const api = {
  logout: () => request("/auth/logout", { method: "POST" }),
  createSession: (body: object) => request("/sessions", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  }),
  uploadResume: (id: string, file: File) => {
    const form = new FormData();
    form.append("resume", file);
    return request(`/sessions/${id}/resume`, { method: "POST", body: form });
  },
  analyze: (id: string) => request(`/sessions/${id}/analyze`, { method: "POST" }),
  createInterview: (id: string, mode: "text" | "video") => request(`/sessions/${id}/interviews`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ interview_mode: mode })
  }),
  currentQuestion: (id: string) => request(`/interviews/${id}/questions/current`),
  submitAnswer: (id: string, answerText: string) => request(`/interviews/${id}/answers`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answer_text: answerText })
  }),
  complete: (id: string) => request(`/interviews/${id}/complete`, { method: "POST" }),
  report: (id: string) => request(`/interviews/${id}/report`),
  videoSession: (id: string) => request(`/interviews/${id}/video-session`, { method: "POST" })
};
