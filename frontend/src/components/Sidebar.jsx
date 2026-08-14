import { useChat } from "../context/ChatContext";

function timeLabel(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(ts).toLocaleDateString();
}

export default function Sidebar({ open, onClose }) {
  const { sessions, activeId, setActiveId, newChat, deleteSession } = useChat();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed lg:static z-30 top-0 left-0 h-full w-72 shrink-0 border-r border-border
        bg-surface flex flex-col transition-transform duration-200
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="p-4 border-b border-border flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center text-accent font-display font-bold">
            R
          </div>
          <span className="font-display font-semibold tracking-tight">
            Resume<span className="text-accent">AI</span>
          </span>
        </div>

        <div className="p-3">
          <button
            onClick={() => {
              newChat();
              onClose?.();
            }}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent text-white
            font-medium text-sm py-2.5 shadow-soft hover:opacity-90 active:scale-[0.99] transition"
          >
            <span className="text-lg leading-none">+</span> New chat
          </button>
        </div>

        <div className="px-4 pt-2 pb-1 text-xs font-medium uppercase tracking-wider text-muted">
          History (this session)
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
          {sessions.length === 0 && (
            <p className="text-sm text-muted px-2 py-4">
              No chats yet. Upload or paste a resume to get started.
            </p>
          )}
          {sessions.map((s) => (
            <div
              key={s.id}
              className={`group relative rounded-lg px-3 py-2.5 cursor-pointer transition
              ${s.id === activeId ? "bg-surface-2 border border-accent/30" : "hover:bg-surface-2 border border-transparent"}`}
              onClick={() => {
                setActiveId(s.id);
                onClose?.();
              }}
            >
              <p className="text-sm font-medium truncate pr-6">{s.title}</p>
              <p className="text-xs text-muted mt-0.5">{timeLabel(s.createdAt)}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSession(s.id);
                }}
                aria-label="Delete chat"
                className="opacity-0 group-hover:opacity-100 absolute right-2 top-2 text-muted hover:text-bad
                text-xs w-6 h-6 flex items-center justify-center rounded-md transition"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-border text-xs text-muted">
          History clears when you close this tab.
        </div>
      </aside>
    </>
  );
}
