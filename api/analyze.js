const { formidable } = require("formidable");
const { getModel, withRetry } = require("./_utils/gemini");
const { extractTextFromFile } = require("./_utils/parseFile");
const { ANALYZE_SYSTEM_PROMPT } = require("./_utils/prompts");

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function parseMultipart(req) {
  const form = formidable({ maxFileSize: 8 * 1024 * 1024 });
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
}

async function getResumeText(req) {
  const contentType = req.headers["content-type"] || "";

  if (contentType.includes("multipart/form-data")) {
    const { files } = await parseMultipart(req);
    const fileEntry = files.resume;
    const file = Array.isArray(fileEntry) ? fileEntry[0] : fileEntry;
    if (!file) throw new Error("No file found in upload.");
    const text = await extractTextFromFile(
      file.filepath || file.path,
      file.originalFilename || file.name
    );
    return text;
  }

  // JSON body: { resumeText: "..." }
  const body =
    typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (!body.resumeText) {
    throw new Error("No resumeText provided in request body.");
  }
  return body.resumeText;
}

module.exports = async (req, res) => {
  setCors(res);

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    const resumeText = (await getResumeText(req)).trim();

    if (!resumeText || resumeText.length < 40) {
      return res.status(400).json({
        error:
          "Couldn't find enough resume text to analyze. Try pasting the text directly instead.",
      });
    }

    const model = getModel({ json: true, systemInstruction: ANALYZE_SYSTEM_PROMPT });
    const result = await withRetry(() => model.generateContent(resumeText.slice(0, 20000)));
    const raw = result.response.text().trim();

    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();

    let analysis;
    try {
      analysis = JSON.parse(cleaned);
    } catch (e) {
      return res.status(502).json({
        error: "The AI response could not be parsed. Please try again.",
      });
    }

    return res.status(200).json({ analysis, resumeText });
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

module.exports.config = { api: { bodyParser: false } };