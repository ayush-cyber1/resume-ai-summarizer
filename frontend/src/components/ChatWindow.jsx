import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";

export default function ChatWindow({ messages, onSend, sending }) {
  const [draft, setDraft] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  function submit(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    onSend(text);
    setDraft("");
  }

  return (
    <div className="rounded-2xl border border-border bg-surface flex flex-col overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-border">
        <h3 className="font-display font-semibold text-sm text-ink">
          Ask about your resume
        </h3>
        <p className="text-xs text-muted mt-0.5">
          e.g. "Rewrite my summary" or "Is my experience section too long?"
        </p>
      </div>

      <div className="flex-1 max-h-[420px] overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-muted text-center py-6">
            Your analysis is ready. Ask me anything about it.
          </p>
        )}
        {messages.map((m, i) => (
          <MessageBubble key={i} role={m.role} content={m.content} />
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-surface-2 border border-border rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm text-muted">
              Thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={submit} className="border-t border-border p-3 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type your question..."
          className="flex-1 rounded-xl border border-border bg-canvas px-3.5 py-2 text-sm
          focus:border-accent outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="rounded-xl bg-accent text-white px-4 py-2 text-sm font-medium
          disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition"
        >
          Send
        </button>
      </form>
    </div>
  );
}
