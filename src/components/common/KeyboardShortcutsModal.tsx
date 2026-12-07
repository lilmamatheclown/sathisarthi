import React from 'react';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { AccessibleModal } from './AccessibleModal';
import { Icon } from './Icon';

interface KeyboardShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  open,
  onClose,
}) => {
  const { isMacOS, hasTouch, isNativeAndroid } = useMotionCapabilities();
  const modKey = isMacOS ? '⌘' : 'Ctrl';

  const shortcuts: { keys: string[]; description: string; sep?: '+' | '/' | 'then' }[] = [
    { keys: [modKey, 'K'], description: 'Open Universal Search (companions, cities, venues)', sep: '+' },
    { keys: ['/'], description: 'Quick search when not typing in a field' },
    { keys: ['↑', '↓', '↵'], description: 'Navigate and open search modal results', sep: '/' },
    { keys: ['Esc'], description: 'Close the topmost open modal, sheet, or menu' },
    { keys: ['?'], description: 'Open or close this shortcuts guide' },
    { keys: ['T'], description: 'Switch between Light and Dark theme' },
    { keys: ['G', 'H'], description: 'Jump to Home', sep: 'then' },
    { keys: ['G', 'E'], description: 'Jump to Explore Companions', sep: 'then' },
    { keys: ['G', 'V'], description: 'Jump to Safe Public Venues', sep: 'then' },
    { keys: ['G', 'D'], description: 'Jump to My Bookings & Safety Hub', sep: 'then' },
    { keys: ['←', '→'], description: 'Scroll focused horizontal rails & venue cards', sep: '/' },
  ];

  const touchGestures = [
    {
      gesture: 'Swipe down on sheet',
      where: 'Mobile Menu, Filters, Auth, Booking & Popups',
      detail: 'Pull down from the top drag handle (or top of an unscrolled sheet) to dismiss.',
    },
    {
      gesture: 'Swipe ← / →',
      where: 'Quick-action rails, activity chips & venue cards',
      detail: 'Swipe sideways naturally without blocking vertical page scrolling.',
    },
    {
      gesture: 'Swipe toast alert',
      where: 'Notification banners',
      detail: 'Flick any toast banner sideways to dismiss it immediately.',
    },
    {
      gesture: isNativeAndroid ? 'Android Back button' : 'System Back / Edge swipe',
      where: 'Modals, sheets & nested pages',
      detail: isNativeAndroid
        ? 'Closes the topmost sheet or dialog first before stepping back through routes.'
        : 'Native browser/iOS edge swipe stays untouched for predictable back navigation.',
    },
  ];

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      ariaLabel="Keyboard Shortcuts and Gestures"
      maxWidthClassName="max-w-xl"
      testId="keyboard-shortcuts-modal"
    >
      <div className="p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant/35">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary-fixed/65 text-primary-ink flex items-center justify-center shrink-0">
              <Icon name="key" className="text-[18px]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-base font-extrabold text-on-surface">
                  Keyboard Shortcuts
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-tertiary-fixed/70 text-on-tertiary-fixed text-[10px] font-extrabold">
                  {isMacOS ? 'macOS (⌘)' : 'Windows / Linux (Ctrl)'}
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant">
                Fast keyboard navigation across Yaarova on desktop &amp; laptop
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close keyboard shortcuts"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 flex items-center justify-center text-on-surface"
          >
            <Icon name="close" className="text-[17px]" />
          </button>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {shortcuts.map((item) => (
            <li
              key={item.description}
              className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-surface-container-low/75 border border-outline-variant/30"
            >
              <span className="text-xs font-medium text-on-surface leading-snug">
                {item.description}
              </span>
              <span className="flex items-center gap-1 shrink-0">
                {item.keys.map((k, idx) => (
                  <React.Fragment key={`${item.description}-${k}`}>
                    {idx > 0 && item.sep && (
                      <span className="text-[10px] text-outline font-bold">
                        {item.sep === 'then' ? '→' : item.sep}
                      </span>
                    )}
                    <kbd className="min-w-[24px] px-1.5 py-0.5 rounded-lg bg-surface-container-lowest border border-outline-variant/65 shadow-2xs text-[11px] font-mono font-bold text-on-surface text-center">
                      {k}
                    </kbd>
                  </React.Fragment>
                ))}
              </span>
            </li>
          ))}
        </ul>

        {hasTouch && (
          <div className="pt-2 border-t border-outline-variant/30 space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              Touch &amp; Mobile Gestures
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {touchGestures.map((g) => (
                <div
                  key={g.gesture}
                  className="rounded-xl bg-surface-container-low/65 border border-outline-variant/30 p-2.5 space-y-0.5"
                >
                  <div className="text-xs font-extrabold text-on-surface">{g.gesture}</div>
                  <div className="text-[10px] font-bold text-primary-ink">{g.where}</div>
                  <p className="text-[11px] text-on-surface-variant leading-snug">{g.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-on-surface-variant">
          <span>Shortcuts automatically pause while typing in forms.</span>
          <button
            type="button"
            onClick={onClose}
            className="sathi-press px-4 py-2 rounded-xl bg-primary text-white text-xs font-extrabold"
          >
            Got It
          </button>
        </div>
      </div>
    </AccessibleModal>
  );
};
