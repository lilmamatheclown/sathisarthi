import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { getBackdropVariants, getModalVariants } from '../../motion/motionVariants';
import { useDialogFocusRestore, useOverlayRegistration } from '../../motion/overlayRegistry';

interface AccessibleModalProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  maxWidthClassName?: string;
  className?: string;
  backdropClassName?: string;
  containerClassName?: string;
  testId?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  closeOnBackdropClick?: boolean;
  children: React.ReactNode;
}

export const AccessibleModal: React.FC<AccessibleModalProps> = ({
  open,
  onClose,
  ariaLabel,
  maxWidthClassName = 'max-w-md',
  className = '',
  backdropClassName = 'bg-black/50 backdrop-blur-xs',
  containerClassName = 'items-center justify-center p-4',
  testId,
  initialFocusRef,
  closeOnBackdropClick = true,
  children,
}) => {
  const { prefersReducedMotion } = useMotionCapabilities();
  const dialogRef = useRef<HTMLDivElement>(null);

  useOverlayRegistration(open, onClose, { kind: 'modal', lockScroll: true });
  useDialogFocusRestore(open, dialogRef, initialFocusRef);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="accessible-modal-backdrop"
          variants={getBackdropVariants(prefersReducedMotion)}
          initial="initial"
          animate="animate"
          exit="exit"
          onClick={() => {
            if (closeOnBackdropClick) onClose();
          }}
          className={`fixed inset-0 z-50 flex overflow-y-auto ${containerClassName} ${backdropClassName}`}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            data-testid={testId}
            tabIndex={-1}
            variants={getModalVariants(prefersReducedMotion)}
            initial="initial"
            animate="animate"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidthClassName} bg-surface-container-lowest rounded-3xl border border-outline-variant/45 shadow-2xl max-h-[90dvh] overflow-y-auto sathi-scrollbar focus:outline-none my-auto ${className}`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
