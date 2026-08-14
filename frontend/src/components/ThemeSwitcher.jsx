import { useEffect, useRef, useState } from "react";
import { useTheme } from "../context/ThemeContext";

const ACCENT_SWATCH = {
  blue: "#2f6fed",
  violet: "#7c5cf0",
  emerald: "#10b184",
  amber: "#e08a1e",
  rose: "#e6467a",
};

export default function ThemeSwitcher() {
  const { mode, toggleMode, accent, setAccent, ACCENTS } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Change theme"
        aria-expanded={open}
        className="w-9 h-9 rounded-full border border-border bg-surface flex items-center
        justify-center hover:bg-surface-2 transition"
      >
        {mode === "light" ? "☀️" : "🌙"}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface
          shadow-soft p-3 z-40"
        >
          <p className="text-xs font-medium uppercase tracking-wider text-muted mb-2">
            Appearance
          </p>
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => mode !== "light" && toggleMode()}
              className={`flex-1 rounded-lg border py-1.5 text-sm font-medium transition
              ${mode === "light" ? "border-accent text-accent bg-accent/10" : "border-border text-muted hover:bg-surface-2"}`}
            >
              Light
            </button>
            <button
              onClick={() => mode !== "dark" && toggleMode()}
              className={`flex-1 rounded-lg border py-1.5 text-sm font-medium transition
              ${mode === "dark" ? "border-accent text-accent bg-accent/10" : "border-border text-muted hover:bg-surface-2"}`}
            >
              Dark
            </button>
          </div>

          <p className="text-xs font-medium uppercase tracking-wider text-muted mb-2">
            Accent color
          </p>
          <div className="flex gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a}
                onClick={() => setAccent(a)}
                aria-label={`${a} accent`}
                className="w-7 h-7 rounded-full flex items-center justify-center transition"
                style={{
                  backgroundColor: ACCENT_SWATCH[a],
                  outline: accent === a ? `2px solid var(--ink)` : "none",
                  outlineOffset: "2px",
                }}
              >
                {accent === a && <span className="text-white text-xs">✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
