"use client";

/** The page follows the system until someone picks day or night. */
export function toggleTheme() {
  const root = document.documentElement;
  const night = root.dataset.theme
    ? root.dataset.theme === "night"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = night ? "day" : "night";
  try {
    localStorage.theme = root.dataset.theme;
  } catch {} // private mode: the switch works, it just isn't remembered
}

export default function ThemeSwitch() {
  return (
    <button type="button" onClick={toggleTheme} className="theme-switch link cursor-pointer py-2.5">
      <span className="night-only">Day</span>
      <span className="day-only">Night</span>
    </button>
  );
}
