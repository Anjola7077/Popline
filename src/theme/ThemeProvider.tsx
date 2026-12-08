import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  themes,
  type ThemeColors,
  type ThemeName,
} from './themes';

const THEME_STORAGE_KEY = '@popline/theme';

type ThemeContextValue = {
  theme: ThemeColors;
  themeName: ThemeName;
  setThemeName: (name: ThemeName) => void;
  themes: typeof themes;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeState] = useState<ThemeName>('Spatial Dark');

  useEffect(() => {
    let mounted = true;

    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (
          mounted &&
          stored &&
          Object.prototype.hasOwnProperty.call(themes, stored)
        ) {
          setThemeState(stored as ThemeName);
        }
      })
      .catch(() => {
        // Keep the default theme if local preference loading fails.
      });

    return () => {
      mounted = false;
    };
  }, []);

  const setThemeName = useCallback((name: ThemeName) => {
    if (!Object.prototype.hasOwnProperty.call(themes, name)) return;

    setThemeState(name);
    AsyncStorage.setItem(THEME_STORAGE_KEY, name).catch(() => {
      // The in-memory selection still works if saving fails.
    });
  }, []);

  const value = useMemo(
    () => ({
      theme: themes[themeName],
      themeName,
      setThemeName,
      themes,
    }),
    [themeName, setThemeName],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }

  return context;
}
