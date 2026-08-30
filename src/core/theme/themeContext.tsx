import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ColorTheme, lightColors, darkColors } from './colors';
import { typography, TypographyTokens } from './typography';
import { spacing, borderRadius, iconSizes } from './spacing';
import { createShadows, ShadowTokens } from './shadows';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: ColorTheme;
  typography: TypographyTokens;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  iconSizes: typeof iconSizes;
  shadows: ShadowTokens;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

const THEME_STORAGE_KEY = '@amrutam_theme_mode';

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function loadThemePreference() {
      try {
        const saved = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
          setModeState(saved);
        }
      } catch {
        // Fallback to default
      } finally {
        setIsReady(true);
      }
    }
    loadThemePreference();
  }, []);

  const setThemeMode = async (newMode: ThemeMode) => {
    setModeState(newMode);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
    } catch {
      // Ignore storage error in theme switch
    }
  };

  const isDark = useMemo(() => {
    if (mode === 'system') {
      return systemColorScheme === 'dark';
    }
    return mode === 'dark';
  }, [mode, systemColorScheme]);

  const value = useMemo<ThemeContextValue>(() => {
    const activeColors = isDark ? darkColors : lightColors;
    const activeShadows = createShadows(isDark);

    return {
      mode,
      isDark,
      colors: activeColors,
      typography,
      spacing,
      borderRadius,
      iconSizes,
      shadows: activeShadows,
      setThemeMode,
    };
  }, [mode, isDark]);

  if (!isReady) {
    return null;
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    // Fallback if rendered outside provider (e.g. isolated test)
    return {
      mode: 'light',
      isDark: false,
      colors: lightColors,
      typography,
      spacing,
      borderRadius,
      iconSizes,
      shadows: createShadows(false),
      setThemeMode: async () => {},
    };
  }
  return context;
}
