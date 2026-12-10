import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from 'react';

import { themes } from './theme';

const ThemeContext = createContext(null);

const STORAGE_KEY = 'theme_preference';
const SYSTEM_QUERY = '(prefers-color-scheme: dark)';
const VALID_PREFERENCES = ['system', 'light', 'dark'];

function getSavedPreference() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    return VALID_PREFERENCES.includes(saved)
      ? saved
      : 'system';
  } catch {
    return 'system';
  }
}

function getSystemDark() {
  return window.matchMedia(SYSTEM_QUERY).matches;
}

export function ThemeProvider({ children }) {
  const [preference, updatePreference] =
    useState(getSavedPreference);

  const [systemDark, setSystemDark] =
    useState(getSystemDark);

  const setPreference = useCallback(value => {
    if (VALID_PREFERENCES.includes(value)) {
      updatePreference(value);
    }
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(SYSTEM_QUERY);

    const handleChange = event => {
      setSystemDark(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener(
        'change',
        handleChange
      );
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Theme remains usable without persistent storage.
    }
  }, [preference]);

  const mode = preference === 'system'
    ? systemDark ? 'dark' : 'light'
    : preference;

  const colors = themes[mode];

  useEffect(() => {
    const root = document.documentElement;

    root.dataset.theme = mode;
    root.style.colorScheme = mode;

    Object.entries(colors).forEach(([name, value]) => {
      const cssName = name.replace(
        /[A-Z]/g,
        letter => `-${letter.toLowerCase()}`
      );

      root.style.setProperty(
        `--color-${cssName}`,
        value
      );
    });

    document.body.style.backgroundColor = colors.bg;
    document.body.style.color = colors.text;
  }, [mode, colors]);

  const value = useMemo(() => ({
    preference,
    setPreference,
    mode,
    colors,
  }), [
    preference,
    setPreference,
    mode,
    colors,
  ]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme must be used within ThemeProvider'
    );
  }

  return context;
}
