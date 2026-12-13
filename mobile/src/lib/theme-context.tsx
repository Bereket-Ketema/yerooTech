import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ThemeColors {
  bg: string;
  card: string;
  cardAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  primarySoft: string;
  inputBg: string;
  tabBg: string;
}

const LIGHT_COLORS: ThemeColors = {
  bg: '#CBD5E1',
  card: '#E2E8F2',
  cardAlt: '#D6DFEC',
  text: '#0F172A',
  textMuted: '#334155',
  border: '#94A3B8',
  primary: '#4F46E5',
  primarySoft: '#C7D2FE',
  inputBg: '#EAEFF7',
  tabBg: '#E2E8F2',
};

const DARK_COLORS: ThemeColors = {
  bg: '#090E1A',
  card: '#0F172A',
  cardAlt: '#1E293B',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#1E293B',
  primary: '#6366F1',
  primarySoft: '#1E1B4B',
  inputBg: '#111827',
  tabBg: '#0F172A',
};

interface ThemeContextType {
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const THEME_KEY = '@yerootech_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((val) => {
        if (val === 'dark') setIsDark(true);
      })
      .catch(() => { });
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      AsyncStorage.setItem(THEME_KEY, next ? 'dark' : 'light').catch(() => { });
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        colors: isDark ? DARK_COLORS : LIGHT_COLORS,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

