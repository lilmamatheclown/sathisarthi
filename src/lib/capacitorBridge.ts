import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export interface CapacitorBridgeCallbacks {
  onNavigatePath: (pathname: string) => void;
  onBackAtRoot?: () => void;
}

async function syncNativeStatusBar(isDark: boolean) {
  try {
    // Style.Dark = light icons (for dark bar); Style.Light = dark icons (for light bar)
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: isDark ? '#121110' : '#fbf9f5' });
  } catch {
    // Edge-to-edge on Android 15+ handles bar contrast natively
  }
}

/**
 * Configures native Capacitor 9 Android lifecycle handlers cleanly while
 * remaining a safe no-op on desktop/mobile web browsers.
 */
export function initCapacitorBridge(callbacks: CapacitorBridgeCallbacks): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  document.documentElement.classList.add('sathi-native-app');

  let backSub: { remove: () => Promise<void> } | null = null;
  let urlSub: { remove: () => Promise<void> } | null = null;

  const onThemeChange = (e: Event) => {
    const detail = (e as CustomEvent<{ isDark?: boolean }>).detail;
    const isDark =
      typeof detail?.isDark === 'boolean'
        ? detail.isDark
        : document.documentElement.classList.contains('dark');
    void syncNativeStatusBar(isDark);
  };
  window.addEventListener('sathi-theme-change', onThemeChange);

  void (async () => {
    await syncNativeStatusBar(document.documentElement.classList.contains('dark'));

    try {
      await SplashScreen.hide();
    } catch {
      // ignore if already hidden
    }

    try {
      backSub = await CapApp.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack && window.history.length > 1) {
          window.history.back();
        } else if (window.location.pathname !== '/') {
          callbacks.onNavigatePath('/');
        } else if (callbacks.onBackAtRoot) {
          callbacks.onBackAtRoot();
        } else {
          void CapApp.minimizeApp();
        }
      });

      urlSub = await CapApp.addListener('appUrlOpen', ({ url }) => {
        try {
          const parsed = new URL(url);
          if (parsed.pathname) {
            callbacks.onNavigatePath(parsed.pathname);
          }
        } catch {
          // ignore malformed deep links
        }
      });
    } catch {
      // plugin bridge error ignored
    }
  })();

  return () => {
    document.documentElement.classList.remove('sathi-native-app');
    window.removeEventListener('sathi-theme-change', onThemeChange);
    void backSub?.remove();
    void urlSub?.remove();
  };
}
