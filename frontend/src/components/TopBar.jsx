import ThemeSwitcher from "./ThemeSwitcher";

export default function TopBar({ onMenuClick, title }) {
  return (
    <header className="h-14 shrink-0 border-b border-border bg-surface flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
          className="lg:hidden w-9 h-9 rounded-lg border border-border flex items-center justify-center hover:bg-surface-2"
        >
          ☰
        </button>
        <h1 className="font-display font-medium text-sm sm:text-base truncate text-ink">
          {title}
        </h1>
      </div>
      <ThemeSwitcher />
    </header>
  );
}
