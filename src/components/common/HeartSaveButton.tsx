import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { triggerHaptic } from '../../motion/haptics';
import { MOTION_SPRING } from '../../motion/motionTokens';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { Icon } from './Icon';

interface HeartSaveButtonProps {
  isSaved: boolean;
  ariaLabel: string;
  onToggle: () => Promise<void> | void;
  variant?: 'icon' | 'pill';
  labelSaved?: string;
  labelUnsaved?: string;
  className?: string;
  iconClassName?: string;
}

/**
 * Tactile Save/Favorite button with rapid-tap deduplication.
 * Reflects only real server-confirmed state (`isSaved`) and never fakes success.
 */
export const HeartSaveButton: React.FC<HeartSaveButtonProps> = ({
  isSaved,
  ariaLabel,
  onToggle,
  variant = 'icon',
  labelSaved = 'Saved',
  labelUnsaved = 'Save',
  className = '',
  iconClassName = '',
}) => {
  const { prefersReducedMotion, canHover } = useMotionCapabilities();
  const [busy, setBusy] = useState(false);
  const inFlightRef = useRef(false);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(true);
    triggerHaptic('selection');
    try {
      await onToggle();
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  };

  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={isSaved}
      disabled={busy}
      onClick={handleClick}
      whileHover={canHover && !prefersReducedMotion ? { scale: 1.05 } : undefined}
      whileTap={!prefersReducedMotion ? { scale: 0.9 } : undefined}
      transition={MOTION_SPRING.tactile}
      className={
        variant === 'pill'
          ? `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors min-h-[40px] disabled:opacity-75 ${
              isSaved
                ? 'bg-primary-fixed/50 border-primary text-primary-ink'
                : 'bg-surface-container-lowest border-outline-variant/40 text-on-surface-variant hover:text-primary-ink'
            } ${className}`
          : `w-10 h-10 rounded-full bg-white/95 dark:bg-surface-container/95 text-primary-ink flex items-center justify-center shadow-sm transition-colors disabled:opacity-75 ${className}`
      }
    >
      <motion.span
        key={isSaved ? 'saved' : 'unsaved'}
        initial={prefersReducedMotion ? false : { scale: isSaved ? 0.78 : 0.92 }}
        animate={{ scale: 1 }}
        transition={MOTION_SPRING.tactile}
        className="inline-flex items-center justify-center"
      >
        <Icon
          name="favorite"
          filled={isSaved}
          className={`${variant === 'pill' ? 'text-[16px]' : 'text-[18px]'} ${iconClassName}`}
        />
      </motion.span>
      {variant === 'pill' && <span>{isSaved ? labelSaved : labelUnsaved}</span>}
    </motion.button>
  );
};
