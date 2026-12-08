import { useEffect, useState } from "react";
import { defaultTheme, isTheme, themeStorage, type Theme } from "./preference";

const preference = themeStorage(() => window.localStorage);

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(defaultTheme);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const initial = document.documentElement.dataset.appearance;
    setTheme(isTheme(initial) ? initial : defaultTheme);
  }, []);

  function toggle() {
    const next = theme === "green" ? "light" : "green";
    const saved = preference.write(next);
    const active = saved ? next : defaultTheme;
    document.documentElement.dataset.appearance = active;
    setTheme(active);
    setFailed(!saved);
  }

  return (
    <>
      <button
        type="button"
        className="theme-toggle"
        aria-label="Tema verde"
        aria-pressed={theme === "green"}
        onClick={toggle}
        title="Alternar tema claro ou verde"
      >
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8" fill="white" />
          <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
          <circle
            cx="12"
            cy="12"
            r="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
      </button>
      <span className="theme-feedback" role="status">
        {failed && "Armazenamento indisponível. Tema claro ativado."}
      </span>
    </>
  );
}
