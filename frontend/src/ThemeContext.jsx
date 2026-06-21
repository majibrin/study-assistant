import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { themes } from './theme';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [preference, setPreference] = useState(() => localStorage.getItem('theme_preference') || 'system');
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    localStorage.setItem('theme_preference', preference);
  }, [preference]);

  const mode = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;
  const colors = themes[mode];

  useEffect(() => {
    document.documentElement.style.colorScheme = mode;
    document.body.style.background = colors.bg;
    document.body.style.color = colors.text;
    document.body.style.transition = 'background-color 0.2s, color 0.2s';
  }, [mode, colors]);

  const value = useMemo(() => ({ preference, setPreference, mode, colors }), [preference, mode, colors]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
