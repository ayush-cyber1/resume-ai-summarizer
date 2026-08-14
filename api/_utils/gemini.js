const { GoogleGenerativeAI } = require("@google/generative-ai");

if (!process.env.GEMINI_API_KEY) {
  console.warn(
    "[warn] GEMINI_API_KEY is not set. Get a free key (no credit card needed) at " +
      "https://aistudio.google.com/apikey and set it in your Vercel project's " +
      "Environment Variables (or a local .env file) before calling the API."
  );
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// gemini-flash-latest: Google's stable alias that always points at their
// current-generation flash model. Using the alias (rather than a pinned
// version like "gemini-2.5-flash") avoids breaking when Google retires
// specific model versions, which they do fairly often.
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-flash-latest";

function getModel({ json = false, systemInstruction } = {}) {
  return genAI.getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction,
    generationConfig: json ? { responseMimeType: "application/json" } : undefined,
  });
}

/**
 * Wraps a Gemini call with retries for transient errors (503 overloaded,
 * 429 rate limited) which are common on the free tier under load.
 */
async function withRetry(fn, { attempts = 3, baseDelayMs = 1000 } = {}) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const status = err?.status || err?.response?.status;
      const retryable = status === 503 || status === 429;
      if (!retryable || i === attempts - 1) throw err;
      const delay = baseDelayMs * Math.pow(2, i);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

module.exports = { getModel, withRetry, MODEL_NAME };