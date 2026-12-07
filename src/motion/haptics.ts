import { Capacitor } from '@capacitor/core';
import { getPrefersReducedMotion } from './useReducedMotionPreference';

export type HapticIntent = 'selection' | 'success' | 'warning';

interface CapacitorHapticsBridge {
  impact?: (opts: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void>;
  notification?: (opts: { type: 'SUCCESS' | 'WARNING' | 'ERROR' }) => Promise<void>;
  selectionStart?: () => Promise<void>;
}

/**
 * Non-blocking, strictly optional tactile feedback for mobile & Capacitor Android.
 * Never throws, never blocks UI actions, and respects prefers-reduced-motion.
 */
export function triggerHaptic(intent: HapticIntent = 'selection'): void {
  if (typeof window === 'undefined') return;
  if (getPrefersReducedMotion()) return;

  try {
    const plugins = (Capacitor as unknown as { Plugins?: { Haptics?: CapacitorHapticsBridge } })
      .Plugins;

    if (Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Haptics') && plugins?.Haptics) {
      if (intent === 'success' && plugins.Haptics.notification) {
        void plugins.Haptics.notification({ type: 'SUCCESS' }).catch(() => {});
        return;
      }
      if (intent === 'warning' && plugins.Haptics.notification) {
        void plugins.Haptics.notification({ type: 'WARNING' }).catch(() => {});
        return;
      }
      if (plugins.Haptics.impact) {
        void plugins.Haptics.impact({ style: 'LIGHT' }).catch(() => {});
        return;
      }
    }

    // Gentle Web Vibration API fallback on coarse-pointer mobile browsers
    const isCoarse =
      typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      const pattern = intent === 'success' ? [12, 24, 16] : intent === 'warning' ? [22] : [8];
      navigator.vibrate(pattern);
    }
  } catch {
    // Strictly optional; ignore unsupported platforms
  }
}
