"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "theme:preference";
const SOUND_STORAGE_KEY = "badge:sound";

export function isKolkataNightTime(date: Date = new Date()): boolean {
  try {
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      hour12: false,
    }).format(date);
    const hour = Number.parseInt(hourStr, 10);
    if (Number.isNaN(hour)) return false;
    return hour >= 19 || hour < 6;
  } catch {
    return false;
  }
}

interface SitePreferencesContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (next: boolean) => void;
  toggleSound: () => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
}

const SitePreferencesContext = createContext<SitePreferencesContextValue | null>(null);

export function SitePreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [soundEnabled, setSoundEnabledState] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Sync React state with the pre-paint class already set on <html>
  useEffect(() => {
    const t = setTimeout(() => {
      const isDark = document.documentElement.classList.contains("dark");
      setThemeState(isDark ? "dark" : "light");
      try {
        const storedSound = window.localStorage.getItem(SOUND_STORAGE_KEY);
        if (storedSound === "1") setSoundEnabledState(true);
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const applyThemeToDom = useCallback((next: ThemeMode) => {
    const root = document.documentElement;
    if (next === "dark") {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", next === "dark" ? "#181114" : "#F5F0E8");
    }
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      applyThemeToDom(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore
      }
    },
    [applyThemeToDom]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyThemeToDom(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, [applyThemeToDom]);

  const setSoundEnabled = useCallback((next: boolean) => {
    setSoundEnabledState(next);
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      soundEnabled,
      setSoundEnabled,
      toggleSound,
      paletteOpen,
      setPaletteOpen,
    }),
    [theme, setTheme, toggleTheme, soundEnabled, setSoundEnabled, toggleSound, paletteOpen]
  );

  return (
    <SitePreferencesContext.Provider value={value}>
      {children}
    </SitePreferencesContext.Provider>
  );
}

export function useSitePreferences() {
  const ctx = useContext(SitePreferencesContext);
  if (!ctx) {
    return {
      theme: "light" as ThemeMode,
      setTheme: () => {},
      toggleTheme: () => {},
      soundEnabled: false,
      setSoundEnabled: () => {},
      toggleSound: () => {},
      paletteOpen: false,
      setPaletteOpen: () => {},
    };
  }
  return ctx;
}
