# Resume AI Summarizer

An AI-powered resume reviewer: upload or paste a resume and get an overall score, an ATS
(Applicant Tracking System) friendliness score, a section-by-section breakdown, concrete
strengths/weaknesses, prioritized fixes, and a chatbot to ask follow-up questions — all
answered by Claude.

```
resume-ai-summarizer/
├── api/                  # Backend — serverless functions (Vercel)
│   ├── analyze.js        # POST /api/analyze  — scores & reviews a resume
│   ├── chat.js           # POST /api/chat     — follow-up Q&A chatbot
│   └── _utils/
├── frontend/              # React 18 + Vite 5 + Tailwind
│   └── src/
├── server.js               # Local dev only: runs the API on a plain Express server
├── vercel.json
└── package.json            # Backend deps, used by /api on Vercel
```

## 1. Get a free API key

This app calls the **Google Gemini API**, which is genuinely free: no credit card, no
expiration, generous limits (as of writing: 1,500 requests/day and a 1M-token context
window on `gemini-2.5-flash`). Grab a key at https://aistudio.google.com/apikey — you'll
need it for both local dev and deployment.

Note: on the free tier, Google may use your inputs/outputs to improve their models. If
you'll be testing with real people's sensitive resumes, keep that in mind (or enable
billing on the same key later, which turns this off, per Google's terms).

(You can swap in another provider later by editing `api/_utils/gemini.js` and
`api/analyze.js` / `api/chat.js` — the rest of the app doesn't care which model answers.)

## 2. Run it locally

```bash
# from the project root
npm install
cp .env .env          # then paste your GEMINI_API_KEY into .env

cd frontend
npm install
cd ..

npm run dev                   # starts the API (port 8787) + frontend (port 5173) together
```

Open http://localhost:5173. The Vite dev server proxies `/api/*` to the local Express
server automatically (see `frontend/vite.config.js`), which just wraps the same handler
files that run on Vercel — so what you test locally is exactly what deploys.

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/resume-ai-summarizer.git
git push -u origin main
```

`.env` is already gitignored — never commit your API key.

## 4. Deploy — Option A: Vercel (recommended, frontend + backend together)

This is the simplest path: one deployment serves the React app and the `/api` functions
from the same domain, so no extra configuration is needed.

1. Go to https://vercel.com/new and import your GitHub repo.
2. Vercel will read `vercel.json` automatically (it builds `frontend/` and exposes `api/`
   as serverless functions) — you don't need to change any project settings.
3. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your free key from https://aistudio.google.com/apikey
   - `GEMINI_MODEL` = `gemini-2.5-flash` (optional)
4. Deploy. You'll get a live link like `https://resume-ai-summarizer.vercel.app`.

Every push to `main` redeploys automatically.

## 5. Deploy — Option B: GitHub Pages (frontend) + Vercel (backend)

GitHub Pages only serves static files, so it **cannot run the `/api` functions**. To use
GitHub Pages you still deploy the backend to Vercel (step 4), then point the static
frontend at it:

1. Deploy the backend on Vercel as in Option A (or deploy the whole repo there — the
   `/api` routes will work even if you only use the frontend build from GH Pages).
2. In `frontend/.env`, set:
   ```
   VITE_API_BASE_URL=https://your-app.vercel.app
   VITE_BASE_PATH=/resume-ai-summarizer/
   ```
   (`VITE_BASE_PATH` must match your repo name — GitHub Pages project sites are served
   from a sub-path.)
3. From `frontend/`:
   ```bash
   npm install --save-dev gh-pages   # already in package.json devDependencies
   npm run deploy                    # builds and pushes frontend/dist to the gh-pages branch
   ```
4. In your GitHub repo → **Settings → Pages**, set the source branch to `gh-pages`.
5. Your site will be live at `https://<your-username>.github.io/resume-ai-summarizer/`.

## Features

- **Resume analysis**: overall score, ATS-friendliness score + verdict, plain-English
  summary, strengths, weaknesses, ATS-specific issues with fixes, structure/formatting
  feedback, section-by-section notes, missing keywords, and a prioritized fix list.
- **Chatbot**: ask follow-up questions about the same resume — rewrites, "is X too long?",
  interview prep, etc. — with full context of the resume and the analysis.
- **New chat / History**: left sidebar, session-based (clears when the tab closes — no
  database required). Swap `sessionStorage` for a real DB later if you want permanent
  history across visits.
- **Themes**: light (default, blue accent) and dark mode, plus 5 accent colors, top-right
  switcher, persisted across visits via `localStorage`.
- Upload PDF/DOCX or paste text directly.

## Notes & limits

- Uploaded files are capped at 8MB and processed in memory — nothing is stored server-side.
- `.doc` (legacy Word) isn't supported; convert to `.docx` or paste the text.
- The chatbot keeps the last 20 messages of context per session to control token usage.
