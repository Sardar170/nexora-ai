"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const stored = window.localStorage.getItem("nexora-theme") as "dark" | "light" | null;
    const next = stored || "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("nexora-theme", next);
    document.documentElement.dataset.theme = next;
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-white/80 shadow-glow transition hover:border-cyan-300/40 hover:bg-white/[0.1] hover:text-white"
      aria-label="Toggle theme"
    >
      <span className="grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-[11px] text-white shadow-lg">
        {theme === "dark" ? "☾" : "☼"}
      </span>
      <span className="hidden sm:inline">{theme === "dark" ? "Dark" : "Light"}</span>
    </button>
  );
}
