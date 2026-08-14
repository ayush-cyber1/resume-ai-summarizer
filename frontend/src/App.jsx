import { useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import ResumeUpload from "./components/ResumeUpload";
import AnalysisReport from "./components/AnalysisReport";
import ChatWindow from "./components/ChatWindow";
import { useChat } from "./context/ChatContext";
import { analyzeResumeFile, analyzeResumeText, sendChatMessage } from "./utils/api";

export default function App() {
  const { active, activeId, newChat, updateSession } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  const currentId = activeId || null;

  function ensureSession() {
    return currentId || newChat();
  }

  async function runAnalysis(runner, titleSeed) {
    const id = ensureSession();
    setError("");
    updateSession(id, { status: "analyzing" });
    try {
      const { analysis, resumeText } = await runner();
      updateSession(id, {
        status: "ready",
        analysis,
        resumeText,
        title: titleSeed || deriveTitle(resumeText),
      });
    } catch (err) {
      setError(err.message || "Something went wrong while analyzing your resume.");
      updateSession(id, { status: "empty" });
    }
  }

  function deriveTitle(text) {
    const firstLine = (text || "").split("\n").find((l) => l.trim().length > 3);
    return firstLine ? firstLine.trim().slice(0, 40) : "Resume review";
  }

  async function handleSubmitText(text) {
    await runAnalysis(() => analyzeResumeText(text));
  }

  async function handleSubmitFile(file) {
    await runAnalysis(() => analyzeResumeFile(file), file.name.replace(/\.[^.]+$/, ""));
  }

  async function handleSendChat(text) {
    const id = ensureSession();
    const s = active;
    const nextMessages = [...(s?.messages || []), { role: "user", content: text }];
    updateSession(id, { messages: nextMessages });
    setSendingChat(true);
    setError("");
    try {
      const reply = await sendChatMessage({
        messages: nextMessages,
        resumeText: s?.resumeText,
        analysisSummary: s?.analysis?.summary,
      });
      updateSession(id, (curr) => ({
        messages: [...curr.messages, { role: "assistant", content: reply }],
      }));
    } catch (err) {
      setError(err.message || "Couldn't get a reply. Please try again.");
    } finally {
      setSendingChat(false);
    }
  }

  const status = active?.status || "empty";

  return (
    <div className="h-screen flex bg-canvas text-ink font-body">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          onMenuClick={() => setSidebarOpen((o) => !o)}
          title={active ? active.title : "Resume AI Summarizer"}
        />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
            {error && (
              <div className="mb-6 rounded-xl border border-bad/30 bg-bad/5 text-bad text-sm px-4 py-3">
                {error}
              </div>
            )}

            {status === "empty" && (
              <div className="min-h-[60vh] flex items-center">
                <ResumeUpload
                  onSubmitText={handleSubmitText}
                  onSubmitFile={handleSubmitFile}
                  loading={false}
                />
              </div>
            )}

            {status === "analyzing" && (
              <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
                <p className="text-accent font-medium text-sm">
                  Reading your resume and scoring it against ATS + recruiter standards...
                </p>
              </div>
            )}

            {status === "ready" && active?.analysis && (
              <div className="space-y-6">
                <AnalysisReport analysis={active.analysis} />
                <ChatWindow
                  messages={active.messages}
                  onSend={handleSendChat}
                  sending={sendingChat}
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
