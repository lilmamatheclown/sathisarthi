import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react';
import { triggerHaptic } from '../../motion/haptics';
import {
  canStartSheetDrag,
  MOTION_SPRING,
  shouldDismissBottomSheet,
} from '../../motion/motionTokens';
import { getBackdropVariants, getSheetVariants, getModalVariants } from '../../motion/motionVariants';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { useDialogFocusRestore, useOverlayRegistration } from '../../motion/overlayRegistry';

interface DraggableBottomSheetProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  /** 'modal' centers on sm/md+, 'drawer' docks right on md+, 'sheet' stays bottom-anchored */
  desktopVariant?: 'modal' | 'drawer' | 'sheet';
  maxWidthClassName?: string;
  className?: string;
  backdropClassName?: string;
  swipeHint?: string;
  testId?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

export const DraggableBottomSheet: React.FC<DraggableBottomSheetProps> = ({
  open,
  onClose,
  ariaLabel,
  desktopVariant = 'modal',
  maxWidthClassName = 'max-w-md',
  className = '',
  backdropClassName = 'bg-black/50 backdrop-blur-xs',
  swipeHint = 'Swipe down to close',
  testId,
  initialFocusRef,
  children,
}) => {
  const { prefersReducedMotion, deviceClass, hasTouch } = useMotionCapabilities();
  const isMobileViewport = deviceClass === 'mobile';
  const dragControls = useDragControls();
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const touchStartYRef = useRef<number | null>(null);
  const dragEnabledOnTouchRef = useRef<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragY = useMotionValue(0);
  const dragBackdropOpacity = useTransform(dragY, [0, 260], [1, 0.25]);

  useEffect(() => {
    if (!open) {
      dragY.set(0);
      setIsDragging(false);
    }
  }, [open, dragY]);

  useOverlayRegistration(open, onClose, {
    kind: desktopVariant === 'modal' && !isMobileViewport ? 'modal' : 'sheet',
    lockScroll: true,
  });
  useDialogFocusRestore(open, panelRef, initialFocusRef);

  const allowVerticalDrag = isMobileViewport || desktopVariant === 'sheet';

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false);
    if (!allowVerticalDrag) return;
    const height = panelRef.current?.offsetHeight;
    if (
      shouldDismissBottomSheet({
        offsetY: info.offset.y,
        velocityY: info.velocity.y,
        sheetHeight: height,
      })
    ) {
      triggerHaptic('selection');
      onClose();
    } else {
      dragY.set(0);
    }
  };

  const handleHandlePointerDown = (e: React.PointerEvent) => {
    if (!allowVerticalDrag) return;
    dragControls.start(e);
  };

  const handlePanelTouchStart = (e: React.TouchEvent) => {
    if (!allowVerticalDrag) return;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
    dragEnabledOnTouchRef.current = false;
  };

  const handlePanelTouchMove = (e: React.TouchEvent) => {
    if (!allowVerticalDrag || touchStartYRef.current === null || dragEnabledOnTouchRef.current) {
      return;
    }
    const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
    const deltaY = currentY - touchStartYRef.current;
    const scrollEl = scrollBodyRef.current || panelRef.current;
    const scrollTop = scrollEl ? scrollEl.scrollTop : 0;

    if (
      canStartSheetDrag({
        startedOnHandle: false,
        scrollTop,
        deltaY,
      })
    ) {
      dragEnabledOnTouchRef.current = true;
    }
  };

  const containerAlignment =
    desktopVariant === 'drawer'
      ? 'items-end md:items-stretch justify-center md:justify-end p-0'
      : desktopVariant === 'modal'
        ? 'items-end sm:items-center justify-center p-0 sm:p-4'
        : 'items-end justify-center p-0';

  const panelShape =
    desktopVariant === 'drawer'
      ? 'rounded-t-3xl md:rounded-none md:rounded-l-3xl border-t md:border-t-0 md:border-l md:h-full md:max-h-dvh'
      : desktopVariant === 'modal'
        ? 'rounded-t-3xl sm:rounded-3xl border-t sm:border'
        : 'rounded-t-3xl border-t';

  const activeVariants =
    desktopVariant === 'drawer' && !isMobileViewport
      ? getSheetVariants(prefersReducedMotion, 'right')
      : desktopVariant === 'modal' && !isMobileViewport
        ? getModalVariants(prefersReducedMotion)
        : getSheetVariants(prefersReducedMotion, 'bottom');

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="sheet-backdrop"
          variants={getBackdropVariants(prefersReducedMotion)}
          initial="initial"
          animate="animate"
          exit="exit"
          style={allowVerticalDrag && !prefersReducedMotion ? { opacity: dragBackdropOpacity } : undefined}
          onClick={onClose}
          className={`fixed inset-0 z-50 flex ${containerAlignment} ${backdropClassName}`}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            data-testid={testId}
            tabIndex={-1}
            variants={activeVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={allowVerticalDrag ? { y: dragY } : undefined}
            drag={allowVerticalDrag ? 'y' : false}
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.35 }}
            dragMomentum={false}
            dragTransition={{
              bounceStiffness: MOTION_SPRING.sheet.stiffness,
              bounceDamping: MOTION_SPRING.sheet.damping,
            }}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onTouchStart={handlePanelTouchStart}
            onTouchMove={handlePanelTouchMove}
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidthClassName} bg-surface-container-lowest border-outline-variant/50 shadow-2xl flex flex-col max-h-[90dvh] overflow-hidden focus:outline-none ${panelShape} ${className}`}
          >
            {/* Dedicated Touch Drag Handle Strip + Subtle Gesture Hint */}
            {allowVerticalDrag && (
              <div
                onPointerDown={handleHandlePointerDown}
                aria-hidden="true"
                className="w-full pt-2.5 pb-1 flex flex-col items-center justify-center gap-1 shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
              >
                <div
                  className={`h-1.5 rounded-full transition-all duration-150 ${
                    isDragging ? 'w-14 bg-primary-ink/75' : 'w-10 bg-outline-variant/65'
                  }`}
                />
                {hasTouch && swipeHint && (
                  <span
                    className={`text-[9px] font-bold tracking-wide text-outline transition-opacity duration-150 ${
                      isDragging ? 'opacity-0' : 'opacity-75'
                    }`}
                  >
                    {swipeHint}
                  </span>
                )}
              </div>
            )}

            <div
              ref={scrollBodyRef}
              className="flex-1 overflow-y-auto overscroll-contain sathi-scrollbar pb-safe"
            >
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
