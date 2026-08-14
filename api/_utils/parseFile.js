const fs = require("fs");
const path = require("path");

/**
 * Extracts plain text from an uploaded resume file.
 * Supports .pdf, .docx, and plain text (.txt).
 */
async function extractTextFromFile(filepath, originalName) {
  const ext = path.extname(originalName || filepath).toLowerCase();
  const buffer = fs.readFileSync(filepath);

  if (ext === ".pdf") {
    const pdfParse = require("pdf-parse");
    const data = await pdfParse(buffer);
    return data.text;
  }

  if (ext === ".docx") {
    const mammoth = require("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (ext === ".doc") {
    throw new Error(
      "Legacy .doc files aren't supported. Please upload a .docx or .pdf, or paste the text directly."
    );
  }

  // Fallback: treat as plain text
  return buffer.toString("utf-8");
}

module.exports = { extractTextFromFile };
