"use client";

import { useEffect, useState } from "react";
import { THEME_KEY } from "@/lib/constants";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    setDark(next);
  }

  return (
    <button type="button" className="btn btn-secondary btn-small" onClick={toggle} aria-pressed={dark}>
      {dark ? "Light" : "Dark"}
    </button>
  );
}
