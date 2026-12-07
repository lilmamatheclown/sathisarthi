import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { closeTopOverlay, hasOpenOverlay } from '../motion/overlayRegistry';

export interface CapacitorBridgeCallbacks {
  onNavigatePath: (pathname: string) => void;
  onBackAtRoot?: () => void;
}

export type AndroidBackAction =
  | 'close-overlay'
  | 'history-back'
  | 'navigate-home'
  | 'root-callback'
  | 'minimize';

/**
 * Pure priority resolver for Android hardware back button:
 * 1. Close topmost open dialog, drawer, sheet, or menu
 * 2. Navigate back through browser history if available
 * 3. Return to home route `/` if on a sub-route without history
 * 4. Invoke optional root callback or minimize the app
 */
export function resolveAndroidBackAction({
  hasOverlay,
  canGoBack,
  historyLength,
  pathname,
  hasRootCallback,
}: {
  hasOverlay: boolean;
  canGoBack: boolean;
  historyLength: number;
  pathname: string;
  hasRootCallback: boolean;
}): AndroidBackAction {
  if (hasOverlay) return 'close-overlay';
  if (canGoBack && historyLength > 1) return 'history-back';
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  if (cleanPath !== '/') return 'navigate-home';
  if (hasRootCallback) return 'root-callback';
  return 'minimize';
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

  let disposed = false;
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

    if (disposed) return;

    try {
      const nextBackSub = await CapApp.addListener('backButton', ({ canGoBack }) => {
        const action = resolveAndroidBackAction({
          hasOverlay: hasOpenOverlay(),
          canGoBack,
          historyLength: window.history.length,
          pathname: window.location.pathname,
          hasRootCallback: Boolean(callbacks.onBackAtRoot),
        });

        if (action === 'close-overlay') {
          closeTopOverlay();
        } else if (action === 'history-back') {
          window.history.back();
        } else if (action === 'navigate-home') {
          callbacks.onNavigatePath('/');
        } else if (action === 'root-callback') {
          callbacks.onBackAtRoot?.();
        } else {
          void CapApp.minimizeApp();
        }
      });

      if (disposed) {
        void nextBackSub.remove();
        return;
      }
      backSub = nextBackSub;

      const nextUrlSub = await CapApp.addListener('appUrlOpen', ({ url }) => {
        try {
          const parsed = new URL(url);
          if (parsed.pathname) {
            callbacks.onNavigatePath(parsed.pathname);
          }
        } catch {
          // ignore malformed deep links
        }
      });

      if (disposed) {
        void nextUrlSub.remove();
        return;
      }
      urlSub = nextUrlSub;
    } catch {
      // plugin bridge error ignored
    }
  })();

  return () => {
    disposed = true;
    document.documentElement.classList.remove('sathi-native-app');
    window.removeEventListener('sathi-theme-change', onThemeChange);
    void backSub?.remove();
    void urlSub?.remove();
  };
}
