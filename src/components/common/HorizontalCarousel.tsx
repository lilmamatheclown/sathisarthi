import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { isEditableTarget } from '../../motion/useKeyboardShortcuts';
import { Icon } from './Icon';

interface HorizontalCarouselProps {
  ariaLabel: string;
  itemCount: number;
  className?: string;
  railClassName?: string;
  showArrows?: boolean;
  showDots?: boolean;
  swipeHintLabel?: string;
  children: React.ReactNode;
}

/**
 * Accessible horizontal content rail / gallery carousel:
 * - Natural touch swipe with scroll snapping (does not block vertical scroll)
 * - Subtle edge fade indicators + optional touch swipe cue (fades after first scroll)
 * - Desktop arrow controls & Shift+Wheel / trackpad scroll when content overflows
 * - Keyboard Left / Right arrow navigation when carousel has focus
 */
export const HorizontalCarousel: React.FC<HorizontalCarouselProps> = ({
  ariaLabel,
  itemCount,
  className = '',
  railClassName = '',
  showArrows = true,
  showDots = true,
  swipeHintLabel = 'Swipe ← →',
  children,
}) => {
  const { prefersReducedMotion, canHover, hasTouch } = useMotionCapabilities();
  const railRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (el.scrollLeft > 12) {
      setHasInteracted(true);
    }
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft < maxScroll - 8);

    if (itemCount > 1 && maxScroll > 0) {
      const ratio = el.scrollLeft / maxScroll;
      const idx = Math.round(ratio * (itemCount - 1));
      setActiveIndex(Math.max(0, Math.min(itemCount - 1, idx)));
    } else {
      setActiveIndex(0);
    }
  }, [itemCount]);

  useEffect(() => {
    syncScrollState();
    const el = railRef.current;
    if (!el) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncScrollState();
      });
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', syncScrollState, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncScrollState);
    };
  }, [syncScrollState]);

  const scrollByStep = useCallback(
    (direction: -1 | 1) => {
      const el = railRef.current;
      if (!el) return;
      setHasInteracted(true);
      const step = Math.max(220, Math.round(el.clientWidth * 0.78));
      el.scrollBy({
        left: direction * step,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion]
  );

  const scrollToIndex = useCallback(
    (idx: number) => {
      const el = railRef.current;
      if (!el || itemCount <= 1) return;
      setHasInteracted(true);
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      const targetLeft = (idx / (itemCount - 1)) * maxScroll;
      el.scrollTo({
        left: targetLeft,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [itemCount, prefersReducedMotion]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement | null;
    if (
      isEditableTarget(
        targetEl
          ? {
              tagName: targetEl.tagName,
              isContentEditable: targetEl.isContentEditable,
              role: targetEl.getAttribute?.('role'),
            }
          : null
      )
    ) {
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByStep(1);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el || !e.shiftKey || Math.abs(e.deltaY) < 2) return;
    if (el.scrollWidth <= el.clientWidth) return;
    e.preventDefault();
    el.scrollLeft += e.deltaY;
  };

  const hasOverflow = canScrollPrev || canScrollNext;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onWheel={handleWheel}
      className={`relative group focus-visible:outline-2 focus-visible:outline-primary-ink focus-visible:outline-offset-2 rounded-2xl ${className}`}
    >
      <div
        ref={railRef}
        style={{ touchAction: 'pan-x pan-y' }}
        className={`flex items-stretch overflow-x-auto no-scrollbar sathi-snap-rail ${railClassName}`}
      >
        {children}
      </div>

      {/* Subtle Edge Affordance Fades when offscreen items exist */}
      {canScrollPrev && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-surface/85 to-transparent rounded-l-2xl"
        />
      )}
      {canScrollNext && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-surface/90 to-transparent rounded-r-2xl"
        />
      )}

      {/* Non-intrusive Touch Swipe Hint (auto-hides once scrolled) */}
      {hasTouch && canScrollNext && !hasInteracted && swipeHintLabel && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 z-10 px-2 py-0.5 rounded-full bg-surface-container-lowest/92 dark:bg-surface-container/92 border border-outline-variant/55 shadow-xs text-[10px] font-extrabold text-primary-ink backdrop-blur-xs"
        >
          {swipeHintLabel}
        </span>
      )}

      {showArrows && hasOverflow && (
        <>
          <button
            type="button"
            aria-label={`Previous ${ariaLabel}`}
            disabled={!canScrollPrev}
            onClick={() => scrollByStep(-1)}
            className={`hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-surface-container-lowest/95 border border-outline-variant/60 shadow-md items-center justify-center text-on-surface transition-opacity duration-150 disabled:opacity-0 disabled:pointer-events-none ${
              canHover ? 'opacity-90 group-hover:opacity-100' : 'opacity-95'
            }`}
          >
            <Icon name="arrow_back" className="text-[15px]" />
          </button>
          <button
            type="button"
            aria-label={`Next ${ariaLabel}`}
            disabled={!canScrollNext}
            onClick={() => scrollByStep(1)}
            className={`hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-surface-container-lowest/95 border border-outline-variant/60 shadow-md items-center justify-center text-on-surface transition-opacity duration-150 disabled:opacity-0 disabled:pointer-events-none ${
              canHover ? 'opacity-90 group-hover:opacity-100' : 'opacity-95'
            }`}
          >
            <Icon name="arrow_forward" className="text-[15px]" />
          </button>
        </>
      )}

      {showDots && hasOverflow && itemCount > 1 && (
        <div
          aria-hidden="true"
          className="flex items-center justify-center gap-1.5 pt-2"
        >
          {Array.from({ length: Math.min(itemCount, 8) }).map((_, i) => {
            const mappedIdx =
              itemCount <= 8
                ? i
                : Math.round((i / 7) * (itemCount - 1));
            const isCurrent =
              itemCount <= 8
                ? i === activeIndex
                : Math.abs(activeIndex - mappedIdx) <= Math.ceil(itemCount / 14);
            return (
              <button
                key={i}
                type="button"
                tabIndex={-1}
                onClick={() => scrollToIndex(mappedIdx)}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  isCurrent
                    ? 'w-4 bg-primary-ink'
                    : 'w-1.5 bg-outline-variant/70 hover:bg-outline'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
