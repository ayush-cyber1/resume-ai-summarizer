// In dev, Vite proxies /api to your local backend (see vite.config.js note in README).
// In production on Vercel, /api is served by the same deployment automatically.
// If the frontend is hosted separately (e.g. GitHub Pages), set VITE_API_BASE_URL
// to your deployed backend's origin, e.g. https://your-app.vercel.app
const BASE = import.meta.env.VITE_API_BASE_URL || "";

export async function analyzeResumeText(resumeText) {
  const res = await fetch(`${BASE}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resumeText }),
  });
  if (!res.ok) throw new Error((await safeError(res)) || "Analysis failed.");
  return res.json();
}

export async function analyzeResumeFile(file) {
  const form = new FormData();
  form.append("resume", file);
  const res = await fetch(`${BASE}/api/analyze`, { method: "POST", body: form });
  if (!res.ok) throw new Error((await safeError(res)) || "Analysis failed.");
  return res.json();
}

export async function sendChatMessage({ messages, resumeText, analysisSummary }) {
  const res = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, resumeText, analysisSummary }),
  });
  if (!res.ok) throw new Error((await safeError(res)) || "Chat failed.");
  const data = await res.json();
  return data.reply;
}

async function safeError(res) {
  try {
    const data = await res.json();
    return data.error;
  } catch {
    return null;
  }
}
