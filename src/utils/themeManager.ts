import { useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'sathi_theme';
export const LIGHT_THEME_COLOR = '#a83223';
export const DARK_THEME_COLOR = '#121110';

export function normalizeThemePreference(raw: string | null | undefined): ThemePreference {
  if (raw === 'light' || raw === 'dark' || raw === 'system') {
    return raw;
  }
  return 'system';
}

export function resolveIsDark(
  preference: ThemePreference,
  systemPrefersDark: boolean
): boolean {
  if (preference === 'dark') return true;
  if (preference === 'light') return false;
  return systemPrefersDark;
}

export function getNextThemePreference(currentlyDark: boolean): 'light' | 'dark' {
  return currentlyDark ? 'light' : 'dark';
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function readStoredThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    return normalizeThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

export function applyThemeToDocument(preference: ThemePreference): boolean {
  const isDark = resolveIsDark(preference, getSystemPrefersDark());
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.dataset.theme = isDark ? 'dark' : 'light';
    root.style.colorScheme = isDark ? 'dark' : 'light';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? DARK_THEME_COLOR : LIGHT_THEME_COLOR);
    }
  }
  return isDark;
}

export function setThemePreference(preference: ThemePreference): boolean {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Ignore storage quota / privacy mode failures gracefully
    }
    const isDark = applyThemeToDocument(preference);
    window.dispatchEvent(
      new CustomEvent('sathi-theme-change', { detail: { preference, isDark } })
    );
    return isDark;
  }
  return resolveIsDark(preference, false);
}

export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    readStoredThemePreference()
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    const pref = readStoredThemePreference();
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return true;
    }
    return resolveIsDark(pref, getSystemPrefersDark());
  });

  useEffect(() => {
    const sync = () => {
      const currentPref = readStoredThemePreference();
      setPreferenceState(currentPref);
      setIsDark(applyThemeToDocument(currentPref));
    };

    sync();

    const mq =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const handleMediaChange = () => {
      if (readStoredThemePreference() === 'system') {
        setIsDark(applyThemeToDocument('system'));
      }
    };

    const handleThemeEvent = (e: Event) => {
      const custom = e as CustomEvent<{ preference: ThemePreference; isDark: boolean }>;
      if (custom.detail) {
        setPreferenceState(custom.detail.preference);
        setIsDark(custom.detail.isDark);
      } else {
        sync();
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        sync();
      }
    };

    mq?.addEventListener('change', handleMediaChange);
    window.addEventListener('sathi-theme-change', handleThemeEvent);
    window.addEventListener('storage', handleStorage);

    return () => {
      mq?.removeEventListener('change', handleMediaChange);
      window.removeEventListener('sathi-theme-change', handleThemeEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const updateTheme = (next: ThemePreference) => {
    const dark = setThemePreference(next);
    setPreferenceState(next);
    setIsDark(dark);
  };

  const toggleTheme = () => {
    updateTheme(getNextThemePreference(isDark));
  };

  return {
    preference,
    isDark,
    setTheme: updateTheme,
    toggleTheme,
  };
}
