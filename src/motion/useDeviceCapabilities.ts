import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { useReducedMotionPreference } from './useReducedMotionPreference';

export type DeviceClass = 'mobile' | 'tablet' | 'desktop';

export interface DeviceCapabilities {
  canHover: boolean;
  hasFinePointer: boolean;
  hasCoarsePointer: boolean;
  hasTouch: boolean;
  isHybridDevice: boolean;
  viewportWidth: number;
  viewportHeight: number;
  deviceClass: DeviceClass;
  isNativePlatform: boolean;
  isNativeAndroid: boolean;
  isMacOS: boolean;
  prefersReducedMotion: boolean;
}

export interface RawCapabilityInputs {
  canHover: boolean;
  hasFinePointer: boolean;
  hasCoarsePointer: boolean;
  maxTouchPoints: number;
  hasTouchEvents: boolean;
  viewportWidth: number;
  viewportHeight: number;
  isNativePlatform: boolean;
  platform: string;
  platformLabel: string;
  prefersReducedMotion: boolean;
}

/**
 * Pure capability resolver using pointer, hover, touch, and viewport dimensions
 * rather than fragile user-agent sniffing.
 */
export function computeDeviceCapabilities(raw: RawCapabilityInputs): DeviceCapabilities {
  const hasTouch = raw.maxTouchPoints > 0 || raw.hasTouchEvents || raw.hasCoarsePointer;
  const isHybridDevice = hasTouch && (raw.canHover || raw.hasFinePointer);

  let deviceClass: DeviceClass = 'desktop';
  if (raw.viewportWidth < 768) {
    deviceClass = 'mobile';
  } else if (raw.viewportWidth < 1024 || (hasTouch && raw.viewportWidth <= 1280 && !raw.hasFinePointer)) {
    deviceClass = 'tablet';
  }

  const isMacOS = /mac|iphone|ipad|ipod/i.test(raw.platformLabel);

  return {
    canHover: raw.canHover,
    hasFinePointer: raw.hasFinePointer,
    hasCoarsePointer: raw.hasCoarsePointer,
    hasTouch,
    isHybridDevice,
    viewportWidth: raw.viewportWidth,
    viewportHeight: raw.viewportHeight,
    deviceClass,
    isNativePlatform: raw.isNativePlatform,
    isNativeAndroid: raw.isNativePlatform && raw.platform === 'android',
    isMacOS,
    prefersReducedMotion: raw.prefersReducedMotion,
  };
}

function readBrowserCapabilities(prefersReducedMotion: boolean): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return computeDeviceCapabilities({
      canHover: true,
      hasFinePointer: true,
      hasCoarsePointer: false,
      maxTouchPoints: 0,
      hasTouchEvents: false,
      viewportWidth: 1280,
      viewportHeight: 800,
      isNativePlatform: false,
      platform: 'web',
      platformLabel: '',
      prefersReducedMotion,
    });
  }

  const mq = (query: string) =>
    typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : false;

  const nav = window.navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const platformLabel = nav.userAgentData?.platform || nav.platform || '';

  return computeDeviceCapabilities({
    canHover: mq('(hover: hover)'),
    hasFinePointer: mq('(pointer: fine)'),
    hasCoarsePointer: mq('(pointer: coarse)'),
    maxTouchPoints: nav.maxTouchPoints || 0,
    hasTouchEvents: 'ontouchstart' in window,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    isNativePlatform: Capacitor.isNativePlatform(),
    platform: Capacitor.getPlatform(),
    platformLabel,
    prefersReducedMotion,
  });
}

export function useDeviceCapabilities(): DeviceCapabilities {
  const prefersReducedMotion = useReducedMotionPreference();
  const [caps, setCaps] = useState<DeviceCapabilities>(() =>
    readBrowserCapabilities(prefersReducedMotion)
  );

  useEffect(() => {
    setCaps(readBrowserCapabilities(prefersReducedMotion));

    if (typeof window === 'undefined') return;
    const sync = () => setCaps(readBrowserCapabilities(prefersReducedMotion));

    const queries = ['(hover: hover)', '(pointer: fine)', '(pointer: coarse)'];
    const mqs =
      typeof window.matchMedia === 'function'
        ? queries.map((q) => window.matchMedia(q))
        : [];

    window.addEventListener('resize', sync, { passive: true });
    mqs.forEach((m) => m.addEventListener?.('change', sync));

    return () => {
      window.removeEventListener('resize', sync);
      mqs.forEach((m) => m.removeEventListener?.('change', sync));
    };
  }, [prefersReducedMotion]);

  return caps;
}
