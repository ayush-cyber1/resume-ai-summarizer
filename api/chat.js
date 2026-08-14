const { getModel, withRetry } = require("./_utils/gemini");
const { CHAT_SYSTEM_PROMPT } = require("./_utils/prompts");

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

module.exports = async (req, res) => {
  setCors(res);

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const body =
      typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    const { messages, resumeText, analysisSummary } = body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages array is required." });
    }

    const system = CHAT_SYSTEM_PROMPT.replace(
      "{{RESUME_TEXT}}",
      (resumeText || "No resume text was provided.").slice(0, 15000)
    ).replace(
      "{{ANALYSIS_SUMMARY}}",
      analysisSummary || "No prior analysis available."
    );

    const trimmed = messages.slice(-20);
    const history = trimmed.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const latest = trimmed[trimmed.length - 1];

    const model = getModel({ systemInstruction: system });
    const chat = model.startChat({ history });
    const result = await withRetry(() => chat.sendMessage(latest.content));
    const reply = result.response.text().trim();

    return res.status(200).json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error:
        err?.status === 503
          ? "Gemini is temporarily overloaded (free tier). Please try again in a moment."
          : err.message || "Something went wrong.",
    });
  }
};