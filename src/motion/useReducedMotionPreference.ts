import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * Tracks OS / browser reduced-motion preference reliably across SSR, hydration,
 * and live system setting changes.
 */
export function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotionPreference(): boolean {
  const motionHookValue = useReducedMotion();
  const [mediaReduced, setMediaReduced] = useState<boolean>(() => getPrefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMediaReduced(mq.matches);
    sync();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    // Safari legacy MediaQueryList fallback
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  return Boolean(motionHookValue || mediaReduced);
}
