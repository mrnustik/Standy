import { createContext, useContext, useCallback, useMemo } from 'react';
import { useMediaQuery } from '@mui/material';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS } from '../types';
import type { ThemeMode } from '../types';

interface ThemeContextValue {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  resolvedTheme: 'light' | 'dark';
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Custom hook for managing theme state
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Hook to provide theme context value
 */
export function useThemeProvider(): ThemeContextValue {
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  const [themeMode, setThemeMode] = useLocalStorage<ThemeMode>(
    STORAGE_KEYS.THEME_MODE,
    'system'
  );

  const resolvedTheme = useMemo((): 'light' | 'dark' => {
    if (themeMode === 'system') {
      return prefersDarkMode ? 'dark' : 'light';
    }
    return themeMode;
  }, [themeMode, prefersDarkMode]);

  const handleSetThemeMode = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
  }, [setThemeMode]);

  return useMemo(() => ({
    themeMode,
    setThemeMode: handleSetThemeMode,
    resolvedTheme,
  }), [themeMode, handleSetThemeMode, resolvedTheme]);
}