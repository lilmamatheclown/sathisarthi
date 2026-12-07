import { useEffect, useRef } from 'react';

export type OverlayKind = 'dropdown' | 'modal' | 'sheet';

interface OverlayEntry {
  id: symbol;
  kind: OverlayKind;
  close: () => void;
}

const overlayStack: OverlayEntry[] = [];
let scrollLockDepth = 0;
let prevBodyOverflow = '';
let prevBodyPaddingRight = '';

export function lockDocumentScroll(): () => void {
  if (typeof document === 'undefined') return () => {};

  if (scrollLockDepth === 0) {
    const body = document.body;
    prevBodyOverflow = body.style.overflow;
    prevBodyPaddingRight = body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      const currentPad = parseFloat(window.getComputedStyle(body).paddingRight || '0') || 0;
      body.style.paddingRight = `${currentPad + scrollbarWidth}px`;
    }
    body.style.overflow = 'hidden';
  }
  scrollLockDepth += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockDepth = Math.max(0, scrollLockDepth - 1);
    if (scrollLockDepth === 0) {
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevBodyPaddingRight;
    }
  };
}

export function pushOverlay(kind: OverlayKind, close: () => void): () => void {
  const id = Symbol('overlay');
  overlayStack.push({ id, kind, close });
  return () => {
    const idx = overlayStack.findIndex((entry) => entry.id === id);
    if (idx !== -1) {
      overlayStack.splice(idx, 1);
    }
  };
}

export function hasOpenOverlay(): boolean {
  return overlayStack.length > 0;
}

export function getOpenOverlayCount(): number {
  return overlayStack.length;
}

/**
 * Closes ONLY the topmost registered overlay (LIFO).
 * Returns true if an overlay was closed, false if none were open.
 */
export function closeTopOverlay(): boolean {
  const top = overlayStack[overlayStack.length - 1];
  if (!top) return false;
  top.close();
  return true;
}

/**
 * Registers an open overlay (modal, bottom sheet, or dropdown) into the LIFO stack
 * so Escape and Android hardware back always close only the topmost layer.
 */
export function useOverlayRegistration(
  active: boolean,
  onClose: () => void,
  options?: { kind?: OverlayKind; lockScroll?: boolean }
) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const kind = options?.kind ?? 'modal';
  const shouldLock = options?.lockScroll ?? kind !== 'dropdown';

  useEffect(() => {
    if (!active) return;

    const unregisterOverlay = pushOverlay(kind, () => onCloseRef.current());
    const releaseScroll = shouldLock ? lockDocumentScroll() : undefined;

    return () => {
      unregisterOverlay();
      releaseScroll?.();
    };
  }, [active, kind, shouldLock]);
}

/**
 * Manages focus entry and focus restoration to the triggering element when
 * dialogs/sheets open and close.
 */
export function useDialogFocusRestore(
  active: boolean,
  containerRef: React.RefObject<HTMLElement | null>,
  initialFocusRef?: React.RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!active || typeof document === 'undefined') return;
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const raf = window.requestAnimationFrame(() => {
      const target = initialFocusRef?.current || containerRef.current;
      if (target && typeof target.focus === 'function') {
        target.focus({ preventScroll: true });
      }
    });

    return () => {
      window.cancelAnimationFrame(raf);
      if (
        previouslyFocused &&
        typeof previouslyFocused.focus === 'function' &&
        document.contains(previouslyFocused)
      ) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef, initialFocusRef]);
}
