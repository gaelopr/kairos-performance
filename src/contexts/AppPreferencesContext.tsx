import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.tsx';
import type { AccessibilitySettings, AppLanguage, NatureTheme, ThemeMode } from '../types/domain.ts';
import { TRANSLATIONS, type TranslationBundle } from '../lib/i18n/translations.ts';
import {
  DEFAULT_NATURE_THEME,
  getNatureThemeMetaColor,
  resolveNatureTheme,
} from '../lib/theme/natureTheme.ts';
import { detectBrowserTimeZone, resolveValidTimeZone } from '../lib/utils/day.ts';
import { setActiveClientLanguage, setActiveClientTimeZone } from '../lib/utils/format.ts';

const LANG_STORAGE_KEY = 'kairos_preferred_language';
const A11Y_STORAGE_KEY = 'kairos_accessibility_settings';

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  theme: 'system',
  natureTheme: DEFAULT_NATURE_THEME,
  fontScale: 'normal',
  highContrast: false,
  reducedMotion: false,
  largeTouchTargets: false,
  dyslexiaFriendly: false,
};

function detectSystemPrefersLight(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-color-scheme: light)').matches;
}

export function resolveThemeMode(mode: ThemeMode | undefined, systemPrefersLight: boolean): 'dark' | 'light' {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  return systemPrefersLight ? 'light' : 'dark';
}

function detectInitialLanguage(): AppLanguage {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY) as AppLanguage | null;
    if (stored && stored in TRANSLATIONS) return stored;
    const nav = navigator.language?.slice(0, 2).toLowerCase();
    if (nav && nav in TRANSLATIONS) return nav as AppLanguage;
  } catch {
    // ignore storage errors
  }
  return 'es';
}

function loadStoredA11y(): AccessibilitySettings {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
      return {
        ...DEFAULT_ACCESSIBILITY,
        ...parsed,
        natureTheme: resolveNatureTheme(parsed?.natureTheme),
      };
    }
  } catch {
    // ignore
  }
  return DEFAULT_ACCESSIBILITY;
}

interface AppPreferencesContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  timezone: string;
  accessibility: AccessibilitySettings;
  setAccessibility: (next: AccessibilitySettings) => void;
  themeMode: ThemeMode;
  resolvedTheme: 'dark' | 'light';
  systemTheme: 'dark' | 'light';
  setThemeMode: (mode: ThemeMode) => void;
  natureTheme: NatureTheme;
  setNatureTheme: (theme: NatureTheme) => void;
  t: TranslationBundle;
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

export const AppPreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data } = useAuth();
  const [language, setLanguageState] = useState<AppLanguage>(detectInitialLanguage);
  const [accessibility, setAccessibilityState] = useState<AccessibilitySettings>(loadStoredA11y);
  const [systemPrefersLight, setSystemPrefersLight] = useState<boolean>(detectSystemPrefersLight);

  const profileTimeZone = data?.profile?.timezone ?? null;
  const resolvedTimezone = profileTimeZone
    ? resolveValidTimeZone(profileTimeZone)
    : detectBrowserTimeZone();

  setActiveClientLanguage(language);
  setActiveClientTimeZone(profileTimeZone);

  // Listen to OS prefers-color-scheme changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const lightQuery = window.matchMedia('(prefers-color-scheme: light)');
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const syncSystem = () => {
      setSystemPrefersLight(lightQuery.matches && !darkQuery.matches);
    };
    syncSystem();

    lightQuery.addEventListener('change', syncSystem);
    darkQuery.addEventListener('change', syncSystem);
    return () => {
      lightQuery.removeEventListener('change', syncSystem);
      darkQuery.removeEventListener('change', syncSystem);
    };
  }, []);

  // Sync from server workspace payload when user signs in
  useEffect(() => {
    if (data?.profile?.preferredLanguage && data.profile.preferredLanguage in TRANSLATIONS) {
      const serverLang = data.profile.preferredLanguage;
      setLanguageState(serverLang);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, serverLang);
      } catch {
        // ignore
      }
    }
    if (data?.preferences?.accessibilitySettings) {
      const incoming = data.preferences.accessibilitySettings;
      const merged: AccessibilitySettings = {
        ...DEFAULT_ACCESSIBILITY,
        ...incoming,
        theme: incoming.theme ?? 'system',
        natureTheme: resolveNatureTheme(incoming.natureTheme),
      };
      setAccessibilityState(merged);
      try {
        localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // ignore
      }
    }
  }, [data?.profile?.preferredLanguage, data?.preferences?.accessibilitySettings]);

  const themeMode: ThemeMode = accessibility.theme ?? 'system';
  const natureTheme: NatureTheme = resolveNatureTheme(accessibility.natureTheme);
  const resolvedTheme = resolveThemeMode(themeMode, systemPrefersLight);
  const systemTheme: 'dark' | 'light' = systemPrefersLight ? 'light' : 'dark';

  // Apply language, theme, nature theme, and accessibility rules to <html>
  useEffect(() => {
    setActiveClientLanguage(language);
    setActiveClientTimeZone(profileTimeZone);

    const root = document.documentElement;
    root.lang = language;
    root.dataset.fontScale = accessibility.fontScale;
    root.dataset.theme = resolvedTheme;
    root.dataset.natureTheme = natureTheme;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.classList.toggle('a11y-high-contrast', Boolean(accessibility.highContrast));
    root.classList.toggle('a11y-reduced-motion', Boolean(accessibility.reducedMotion));
    root.classList.toggle('a11y-large-targets', Boolean(accessibility.largeTouchTargets));
    root.classList.toggle('a11y-dyslexia', Boolean(accessibility.dyslexiaFriendly));

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', getNatureThemeMetaColor(natureTheme, resolvedTheme));
    }
  }, [language, profileTimeZone, accessibility, resolvedTheme, natureTheme]);

  const setLanguage = useCallback((lang: AppLanguage) => {
    setActiveClientLanguage(lang);
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  const setAccessibility = useCallback((next: AccessibilitySettings) => {
    const normalized: AccessibilitySettings = {
      ...DEFAULT_ACCESSIBILITY,
      ...next,
      theme: next.theme ?? 'system',
      natureTheme: resolveNatureTheme(next.natureTheme),
    };
    setAccessibilityState(normalized);
    try {
      localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // ignore
    }
  }, []);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      setAccessibility({ ...accessibility, theme: mode });
    },
    [accessibility, setAccessibility]
  );

  const setNatureTheme = useCallback(
    (nextNature: NatureTheme) => {
      setAccessibility({ ...accessibility, natureTheme: resolveNatureTheme(nextNature) });
    },
    [accessibility, setAccessibility]
  );

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      language,
      setLanguage,
      timezone: resolvedTimezone,
      accessibility,
      setAccessibility,
      themeMode,
      resolvedTheme,
      systemTheme,
      setThemeMode,
      natureTheme,
      setNatureTheme,
      t: TRANSLATIONS[language] || TRANSLATIONS.en,
    }),
    [
      language,
      setLanguage,
      resolvedTimezone,
      accessibility,
      setAccessibility,
      themeMode,
      resolvedTheme,
      systemTheme,
      setThemeMode,
      natureTheme,
      setNatureTheme,
    ]
  );

  return <AppPreferencesContext.Provider value={value}>{children}</AppPreferencesContext.Provider>;
};

export function useAppPreferences() {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error('useAppPreferences must be used inside AppPreferencesProvider');
  }
  return ctx;
}
