/**
 * Yaarova Global Motion Design Tokens & Pure Gesture Mathematics
 *
 * All durations follow the Yaarova motion scale:
 * - micro interactions: 100–150ms
 * - button/card feedback: 120–180ms
 * - small UI transitions: 160–220ms
 * - dropdown & modal transitions: 180–280ms
 * - route transitions: 180–260ms
 * - onboarding/wizard transitions: 220–350ms
 */

export const MOTION_EASE_OUT: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];
export const MOTION_EASE_IN_OUT: readonly [number, number, number, number] = [0.4, 0, 0.2, 1];

export const MOTION_DURATION = {
  micro: 0.12,
  feedback: 0.15,
  small: 0.18,
  modal: 0.24,
  route: 0.21,
  wizard: 0.28,
} as const;

export const MOTION_SPRING = {
  tactile: { type: 'spring' as const, stiffness: 520, damping: 34, mass: 0.7 },
  sheet: { type: 'spring' as const, stiffness: 410, damping: 36, mass: 0.85 },
  tab: { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.8 },
} as const;

export const GESTURE_THRESHOLDS = {
  /** Minimum downward drag distance (px) to dismiss a bottom sheet */
  sheetDismissDistancePx: 96,
  /** Minimum downward drag velocity (px/s) to dismiss a bottom sheet even on shorter flicks */
  sheetDismissVelocityPxPerSec: 480,
  /** Minimum distance (px) required alongside high velocity so tiny jitters don't dismiss */
  sheetMinFlickDistancePx: 28,
  /** Minimum horizontal drag distance (px) for swipe carousel navigation */
  carouselSwipeDistancePx: 48,
  /** Minimum horizontal velocity (px/s) for swipe carousel navigation */
  carouselSwipeVelocityPxPerSec: 320,
  /** Maximum downward drag distance allowed before scroll-vs-drag yields to scroll */
  scrollLockTolerancePx: 4,
} as const;

export interface SheetDragMetrics {
  offsetY: number;
  velocityY: number;
  sheetHeight?: number;
}

/**
 * Pure dismissal predicate for draggable bottom sheets.
 * Dismisses if the user drags past 96px (or 28% of short sheets),
 * or flicks downward fast (>= 480px/s) after moving at least 28px.
 */
export function shouldDismissBottomSheet({
  offsetY,
  velocityY,
  sheetHeight,
}: SheetDragMetrics): boolean {
  if (!Number.isFinite(offsetY) || !Number.isFinite(velocityY)) return false;
  if (offsetY <= 0) return false;

  const proportionalThreshold =
    typeof sheetHeight === 'number' && sheetHeight > 0
      ? Math.min(GESTURE_THRESHOLDS.sheetDismissDistancePx, Math.max(64, sheetHeight * 0.28))
      : GESTURE_THRESHOLDS.sheetDismissDistancePx;

  if (offsetY >= proportionalThreshold) return true;
  if (
    velocityY >= GESTURE_THRESHOLDS.sheetDismissVelocityPxPerSec &&
    offsetY >= GESTURE_THRESHOLDS.sheetMinFlickDistancePx
  ) {
    return true;
  }
  return false;
}

/**
 * Resolves whether a vertical drag gesture on a bottom sheet should initiate
 * sheet dismissal rather than scrolling internal content.
 */
export function canStartSheetDrag({
  startedOnHandle,
  scrollTop,
  deltaY,
}: {
  startedOnHandle: boolean;
  scrollTop: number;
  deltaY: number;
}): boolean {
  if (startedOnHandle) return deltaY > 0;
  return scrollTop <= GESTURE_THRESHOLDS.scrollLockTolerancePx && deltaY > 0;
}

/**
 * Pure directional resolver for horizontal carousels and galleries.
 * Returns -1 (previous item), 1 (next item), or 0 (cancel / stay).
 */
export function resolveCarouselSwipeDirection({
  offsetX,
  offsetY,
  velocityX,
}: {
  offsetX: number;
  offsetY: number;
  velocityX: number;
}): -1 | 0 | 1 {
  if (!Number.isFinite(offsetX) || !Number.isFinite(offsetY) || !Number.isFinite(velocityX)) {
    return 0;
  }
  // Never steal a primarily vertical scroll gesture
  if (Math.abs(offsetY) > Math.abs(offsetX) * 0.9 && Math.abs(offsetX) < 32) {
    return 0;
  }

  const passedDistance = Math.abs(offsetX) >= GESTURE_THRESHOLDS.carouselSwipeDistancePx;
  const passedVelocity =
    Math.abs(velocityX) >= GESTURE_THRESHOLDS.carouselSwipeVelocityPxPerSec &&
    Math.abs(offsetX) >= 20;

  if (!passedDistance && !passedVelocity) return 0;

  // Swiping left (negative offsetX/velocity) advances to next item (+1)
  return offsetX < 0 || (offsetX === 0 && velocityX < 0) ? 1 : -1;
}
