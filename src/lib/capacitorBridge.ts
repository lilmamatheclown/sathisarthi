import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export interface CapacitorBridgeCallbacks {
  onNavigatePath: (pathname: string) => void;
  onBackAtRoot?: () => void;
}

/**
 * Configures native Capacitor 9 Android lifecycle handlers cleanly while
 * remaining a safe no-op on desktop/mobile web browsers.
 */
export function initCapacitorBridge(callbacks: CapacitorBridgeCallbacks): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let backSub: { remove: () => Promise<void> } | null = null;
  let urlSub: { remove: () => Promise<void> } | null = null;

  void (async () => {
    try {
      const isDark = document.documentElement.classList.contains('dark');
      await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
      await StatusBar.setBackgroundColor({ color: isDark ? '#121110' : '#a83223' });
    } catch {
      // StatusBar unavailable or edge-to-edge mode active
    }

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
    void backSub?.remove();
    void urlSub?.remove();
  };
}
