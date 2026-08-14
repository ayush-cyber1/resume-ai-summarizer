import { useRef, useState } from "react";

export default function ResumeUpload({ onSubmitText, onSubmitFile, loading }) {
  const [pasted, setPasted] = useState("");
  const [mode, setMode] = useState("upload"); // upload | paste
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  function handleFiles(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    onSubmitFile(file);
  }

  return (
    <div className="max-w-2xl w-full mx-auto text-center">
      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
        Drop your resume. Get the truth.
      </h2>
      <p className="text-muted mt-2 mb-6 text-sm sm:text-base">
        A full breakdown of what's working, what's costing you interviews, and exactly how to
        fix it — including an ATS-friendliness score.
      </p>

      <div className="flex justify-center gap-2 mb-4">
        <button
          onClick={() => setMode("upload")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
            mode === "upload"
              ? "bg-accent text-white border-accent"
              : "border-border text-muted hover:bg-surface-2"
          }`}
        >
          Upload file
        </button>
        <button
          onClick={() => setMode("paste")}
          className={`px-4 py-1.5 rounded-full text-sm font-medium border transition ${
            mode === "paste"
              ? "bg-accent text-white border-accent"
              : "border-border text-muted hover:bg-surface-2"
          }`}
        >
          Paste text
        </button>
      </div>

      {mode === "upload" ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-10 cursor-pointer transition
          bg-surface ${dragOver ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"}`}
        >
          <div className="text-4xl mb-3">📄</div>
          <p className="font-medium text-ink">Click to upload or drag & drop</p>
          <p className="text-sm text-muted mt-1">PDF or DOCX, up to 8MB</p>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      ) : (
        <div className="text-left">
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            placeholder="Paste your full resume text here..."
            rows={10}
            className="w-full rounded-2xl border border-border bg-surface p-4 text-sm
            focus:border-accent outline-none resize-none"
          />
          <button
            disabled={pasted.trim().length < 40 || loading}
            onClick={() => onSubmitText(pasted)}
            className="mt-3 w-full rounded-xl bg-accent text-white font-medium py-2.5
            disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition"
          >
            {loading ? "Analyzing..." : "Analyze resume"}
          </button>
        </div>
      )}

      {loading && mode === "upload" && (
        <p className="text-sm text-accent mt-4 animate-pulse">Reading and analyzing your resume...</p>
      )}
    </div>
  );
}
