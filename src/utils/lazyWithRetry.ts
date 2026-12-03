import React, { lazy } from 'react';

/**
 * Wraps React.lazy so a stale hashed JS chunk after a deployment retries once
 * and triggers a single guarded page reload instead of stalling navigation.
 */
export function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  chunkKey: string
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const storageKey = `sathi_chunk_retry_${chunkKey}`;
    try {
      const mod = await importer();
      try {
        window.sessionStorage?.removeItem(storageKey);
      } catch {
        // ignore storage restrictions
      }
      return mod;
    } catch (firstErr) {
      let alreadyReloaded = false;
      try {
        alreadyReloaded = window.sessionStorage?.getItem(storageKey) === '1';
      } catch {
        alreadyReloaded = false;
      }

      if (!alreadyReloaded && typeof window !== 'undefined') {
        try {
          window.sessionStorage?.setItem(storageKey, '1');
        } catch {
          // ignore
        }
        window.location.reload();
        // Keep promise pending briefly while browser reloads
        return new Promise<{ default: T }>(() => {});
      }

      throw firstErr;
    }
  });
}
