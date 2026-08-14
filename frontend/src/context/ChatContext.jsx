import { createContext, useContext, useEffect, useState } from "react";

const ChatContext = createContext(null);
const STORAGE_KEY = "ras-sessions";

function loadSessions() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function makeSession() {
  return {
    id: crypto.randomUUID(),
    title: "New chat",
    createdAt: Date.now(),
    status: "empty", // empty | analyzing | ready
    resumeText: "",
    analysis: null,
    messages: [], // { role: 'user' | 'assistant', content: string }
  };
}

export function ChatProvider({ children }) {
  const [sessions, setSessions] = useState(loadSessions);
  const [activeId, setActiveId] = useState(() => {
    const existing = loadSessions();
    return existing[0]?.id || null;
  });

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  const active = sessions.find((s) => s.id === activeId) || null;

  function newChat() {
    const s = makeSession();
    setSessions((prev) => [s, ...prev]);
    setActiveId(s.id);
    return s.id;
  }

  function updateSession(id, patch) {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...(typeof patch === "function" ? patch(s) : patch) } : s))
    );
  }

  function deleteSession(id) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) setActiveId(null);
  }

  return (
    <ChatContext.Provider
      value={{ sessions, active, activeId, setActiveId, newChat, updateSession, deleteSession }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
