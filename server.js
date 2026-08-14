// Local development server only. On Vercel, files in /api are deployed as
// serverless functions automatically and this file is not used.
require("dotenv").config();
const express = require("express");

const analyzeHandler = require("./api/analyze");
const chatHandler = require("./api/chat");

const app = express();
app.use(express.json({ limit: "2mb" }));

app.all("/api/analyze", (req, res) => analyzeHandler(req, res));
app.all("/api/chat", (req, res) => chatHandler(req, res));

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`API dev server running at http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn("Reminder: set GEMINI_API_KEY in a .env file at the project root.");
  }
});
