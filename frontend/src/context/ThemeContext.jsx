import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

const ACCENTS = ["blue", "violet", "emerald", "amber", "rose"];

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(
    () => localStorage.getItem("ras-mode") || "light"
  );
  const [accent, setAccent] = useState(
    () => localStorage.getItem("ras-accent") || "blue"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
    localStorage.setItem("ras-mode", mode);
  }, [mode]);

  useEffect(() => {
    document.documentElement.setAttribute("data-accent", accent);
    localStorage.setItem("ras-accent", accent);
  }, [accent]);

  const toggleMode = () => setMode((m) => (m === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ mode, setMode, toggleMode, accent, setAccent, ACCENTS }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
