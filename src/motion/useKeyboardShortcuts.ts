import { useEffect, useRef } from 'react';
import type { AppRoute } from '../types/sathi';
import { closeTopOverlay, hasOpenOverlay } from './overlayRegistry';

export interface ShortcutTargetInfo {
  tagName?: string;
  isContentEditable?: boolean;
  role?: string | null;
}

/**
 * Pure check determining whether keyboard input is currently inside a text-editing
 * or form-control element where single-key shortcuts (`/`, `?`, `g`, `t`, arrows) must NOT fire.
 */
export function isEditableTarget(target: ShortcutTargetInfo | null | undefined): boolean {
  if (!target) return false;
  if (target.isContentEditable) return true;
  const tag = (target.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.role === 'textbox' || target.role === 'combobox' || target.role === 'spinbutton') {
    return true;
  }
  return false;
}

export type ShortcutAction =
  | 'open-search'
  | 'close-overlay'
  | 'toggle-help'
  | 'toggle-theme'
  | 'start-go-chord'
  | null;

export interface ShortcutEventSnapshot {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  defaultPrevented?: boolean;
  isEditable: boolean;
  hasOverlayOpen: boolean;
}

/**
 * Pure keyboard shortcut decision table.
 * Preserves OS/browser shortcuts and never intercepts typing inside form controls.
 */
export function resolveGlobalShortcut(ev: ShortcutEventSnapshot): ShortcutAction {
  if (ev.defaultPrevented) return null;
  const lower = ev.key.toLowerCase();

  // Preserve stealth operator shortcut (Ctrl + Shift + Alt + A) handled in App.tsx
  if (ev.ctrlKey && ev.shiftKey && ev.altKey && lower === 'a') {
    return null;
  }

  // Ctrl/Cmd + K opens universal search (unless Alt is also held)
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && lower === 'k') {
    return 'open-search';
  }

  // Escape closes ONLY the topmost active overlay
  if (ev.key === 'Escape' && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.hasOverlayOpen) {
    return 'close-overlay';
  }

  // Single-key shortcuts below must never fire while typing or with modifier keys
  if (ev.isEditable || ev.ctrlKey || ev.metaKey || ev.altKey) {
    return null;
  }

  if (ev.key === '/' && !ev.shiftKey) {
    return 'open-search';
  }

  if (ev.key === '?') {
    return 'toggle-help';
  }

  // Single-key actions below only apply when no overlay/modal is open
  if (!ev.hasOverlayOpen && !ev.shiftKey) {
    if (lower === 't') return 'toggle-theme';
    if (lower === 'g') return 'start-go-chord';
  }

  return null;
}

/**
 * Pure resolver for two-key "G then <key>" navigation chords on desktop.
 */
export function resolveGoChordRoute(key: string): AppRoute | null {
  switch (key.toLowerCase()) {
    case 'h':
      return 'home';
    case 'e':
      return 'explore';
    case 'v':
      return 'venues';
    case 'd':
      return 'operations';
    case 'l':
      return 'lgbtq';
    default:
      return null;
  }
}

interface UseKeyboardShortcutsOptions {
  onOpenSearch: () => void;
  onToggleHelp: () => void;
  onToggleTheme?: () => void;
  onNavigateRoute?: (route: AppRoute) => void;
  onChordPendingChange?: (pending: boolean) => void;
  enableHelpShortcut?: boolean;
}

/**
 * Registers one clean global keydown listener for Yaarova's desktop keyboard shortcuts
 * (works seamlessly on macOS Cmd and Windows/Linux Ctrl).
 */
export function useKeyboardShortcuts({
  onOpenSearch,
  onToggleHelp,
  onToggleTheme,
  onNavigateRoute,
  onChordPendingChange,
  enableHelpShortcut = true,
}: UseKeyboardShortcutsOptions) {
  const callbacksRef = useRef({
    onOpenSearch,
    onToggleHelp,
    onToggleTheme,
    onNavigateRoute,
    onChordPendingChange,
    enableHelpShortcut,
  });
  callbacksRef.current = {
    onOpenSearch,
    onToggleHelp,
    onToggleTheme,
    onNavigateRoute,
    onChordPendingChange,
    enableHelpShortcut,
  };

  useEffect(() => {
    let chordTimer: number | null = null;
    let awaitingGoTarget = false;

    const clearChord = () => {
      awaitingGoTarget = false;
      if (chordTimer !== null) {
        window.clearTimeout(chordTimer);
        chordTimer = null;
      }
      callbacksRef.current.onChordPendingChange?.(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const isEditable = isEditableTarget(
        el
          ? {
              tagName: el.tagName,
              isContentEditable: el.isContentEditable,
              role: el.getAttribute?.('role'),
            }
          : null
      );
      const overlayOpen = hasOpenOverlay();

      if (awaitingGoTarget) {
        const canCompleteChord =
          !isEditable && !overlayOpen && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
        const targetRoute = canCompleteChord ? resolveGoChordRoute(e.key) : null;
        clearChord();
        if (targetRoute && callbacksRef.current.onNavigateRoute) {
          e.preventDefault();
          callbacksRef.current.onNavigateRoute(targetRoute);
          return;
        }
      }

      const action = resolveGlobalShortcut({
        key: e.key,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        shiftKey: e.shiftKey,
        defaultPrevented: e.defaultPrevented,
        isEditable,
        hasOverlayOpen: overlayOpen,
      });

      if (!action) return;

      if (action === 'open-search') {
        clearChord();
        e.preventDefault();
        callbacksRef.current.onOpenSearch();
      } else if (action === 'close-overlay') {
        clearChord();
        if (closeTopOverlay()) {
          e.preventDefault();
        }
      } else if (action === 'toggle-help' && callbacksRef.current.enableHelpShortcut) {
        clearChord();
        e.preventDefault();
        callbacksRef.current.onToggleHelp();
      } else if (action === 'toggle-theme' && callbacksRef.current.onToggleTheme) {
        e.preventDefault();
        callbacksRef.current.onToggleTheme();
      } else if (action === 'start-go-chord' && callbacksRef.current.onNavigateRoute) {
        awaitingGoTarget = true;
        callbacksRef.current.onChordPendingChange?.(true);
        chordTimer = window.setTimeout(clearChord, 1200);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      if (chordTimer !== null) window.clearTimeout(chordTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
}
