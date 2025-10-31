"use client";
import React from "react";

type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (t: Theme) => void;
  toggle: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyThemeClass(theme: Theme) {
  const root = document.documentElement;
  const resolved = theme === "system" ? getSystemTheme() : theme;
  if (resolved === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
}

export function ThemeProvider({ children, defaultTheme = "system" as Theme }: { children: React.ReactNode; defaultTheme?: Theme }) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme);
  // Hydration note: we provide context immediately; theme class is applied in effects

  React.useEffect(() => {
    const stored = (localStorage.getItem("theme") as Theme | null) ?? defaultTheme;
    setThemeState(stored);
    applyThemeClass(stored);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      const current = (localStorage.getItem("theme") as Theme | null) ?? defaultTheme;
      if (current === "system") applyThemeClass("system");
    };
    media.addEventListener("change", handler);
  return () => media.removeEventListener("change", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setTheme = React.useCallback((t: Theme) => {
    localStorage.setItem("theme", t);
    setThemeState(t);
    applyThemeClass(t);
  }, []);

  const toggle = React.useCallback(() => {
    setThemeState((current) => {
      const next = (current === "dark" ? "light" : "dark") as Theme;
      localStorage.setItem("theme", next);
      applyThemeClass(next);
      return next;
    });
  }, [setThemeState]);

  const resolvedTheme = theme === "system" ? getSystemTheme() : (theme as "light" | "dark");

  const value: ThemeContextValue = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggle }),
    [theme, resolvedTheme, setTheme, toggle]
  );

  // Always provide context so consumers like ThemeToggle can safely call useTheme on first render
  // We still apply the DOM class in effects; before mount, resolvedTheme defaults to light/system
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
