import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canStartSheetDrag,
  GESTURE_THRESHOLDS,
  resolveCarouselSwipeDirection,
  shouldDismissBottomSheet,
} from './motionTokens.ts';
import {
  getModalVariants,
  getRouteVariants,
  getSheetVariants,
  getStaggerItemVariants,
} from './motionVariants.ts';
import {
  closeTopOverlay,
  getOpenOverlayCount,
  hasOpenOverlay,
  pushOverlay,
} from './overlayRegistry.ts';
import { computeDeviceCapabilities } from './useDeviceCapabilities.ts';
import {
  isEditableTarget,
  resolveGlobalShortcut,
  resolveGoChordRoute,
} from './useKeyboardShortcuts.ts';
import { resolveAndroidBackAction } from '../lib/capacitorBridge.ts';

test('bottom sheet dismissal honors distance, proportional height, velocity, and jitter guards', () => {
  assert.equal(shouldDismissBottomSheet({ offsetY: -20, velocityY: 900 }), false);
  assert.equal(shouldDismissBottomSheet({ offsetY: 0, velocityY: 800 }), false);
  assert.equal(shouldDismissBottomSheet({ offsetY: Number.NaN, velocityY: 0 }), false);

  // Below distance & velocity thresholds -> settles back
  assert.equal(shouldDismissBottomSheet({ offsetY: 45, velocityY: 120 }), false);

  // Past full distance threshold -> dismisses even slowly
  assert.equal(
    shouldDismissBottomSheet({
      offsetY: GESTURE_THRESHOLDS.sheetDismissDistancePx,
      velocityY: 20,
    }),
    true
  );

  // Short sheet proportional threshold (28% of 260px = 72.8px)
  assert.equal(
    shouldDismissBottomSheet({ offsetY: 74, velocityY: 30, sheetHeight: 260 }),
    true
  );

  // High velocity flick past minimum flick distance -> dismisses
  assert.equal(
    shouldDismissBottomSheet({
      offsetY: 32,
      velocityY: GESTURE_THRESHOLDS.sheetDismissVelocityPxPerSec,
    }),
    true
  );

  // Tiny jitter even with high velocity -> must NOT dismiss
  assert.equal(shouldDismissBottomSheet({ offsetY: 12, velocityY: 900 }), false);
});

test('sheet drag yields to internal scroll when content is scrolled down', () => {
  assert.equal(
    canStartSheetDrag({ startedOnHandle: true, scrollTop: 120, deltaY: 14 }),
    true
  );
  assert.equal(
    canStartSheetDrag({ startedOnHandle: true, scrollTop: 0, deltaY: -12 }),
    false
  );
  assert.equal(
    canStartSheetDrag({ startedOnHandle: false, scrollTop: 64, deltaY: 20 }),
    false
  );
  assert.equal(
    canStartSheetDrag({ startedOnHandle: false, scrollTop: 2, deltaY: 16 }),
    true
  );
});

test('carousel swipe recognizes horizontal intent and protects vertical scrolling', () => {
  // Primarily vertical scroll -> cancel (0)
  assert.equal(
    resolveCarouselSwipeDirection({ offsetX: 12, offsetY: 85, velocityX: 60 }),
    0
  );

  // Sub-threshold horizontal nudge -> cancel (0)
  assert.equal(
    resolveCarouselSwipeDirection({ offsetX: -18, offsetY: 4, velocityX: -120 }),
    0
  );

  // Swipe left -> next (+1)
  assert.equal(
    resolveCarouselSwipeDirection({ offsetX: -64, offsetY: 10, velocityX: -150 }),
    1
  );

  // Swipe right -> previous (-1)
  assert.equal(
    resolveCarouselSwipeDirection({ offsetX: 56, offsetY: -8, velocityX: 140 }),
    -1
  );

  // Fast horizontal flick -> triggers even on shorter distance (>= 20px)
  assert.equal(
    resolveCarouselSwipeDirection({ offsetX: -24, offsetY: 2, velocityX: -410 }),
    1
  );
});

test('overlay LIFO stack closes strictly the topmost overlay one layer at a time', () => {
  const closed: string[] = [];
  const removeModal = pushOverlay('modal', () => closed.push('modal'));
  const removeDropdown = pushOverlay('dropdown', () => closed.push('dropdown'));

  assert.equal(hasOpenOverlay(), true);
  assert.equal(getOpenOverlayCount(), 2);

  // First close closes ONLY dropdown
  assert.equal(closeTopOverlay(), true);
  assert.deepEqual(closed, ['dropdown']);
  removeDropdown();
  assert.equal(getOpenOverlayCount(), 1);

  // Second close closes modal
  assert.equal(closeTopOverlay(), true);
  assert.deepEqual(closed, ['dropdown', 'modal']);
  removeModal();
  assert.equal(hasOpenOverlay(), false);
  assert.equal(closeTopOverlay(), false);
});

test('keyboard shortcut guard blocks typing contexts and preserves protected admin hotkey', () => {
  assert.equal(isEditableTarget({ tagName: 'INPUT' }), true);
  assert.equal(isEditableTarget({ tagName: 'TEXTAREA' }), true);
  assert.equal(isEditableTarget({ tagName: 'SELECT' }), true);
  assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(isEditableTarget({ tagName: 'DIV', role: 'combobox' }), true);
  assert.equal(isEditableTarget({ tagName: 'BUTTON' }), false);

  // '/' and '?' blocked when typing
  assert.equal(
    resolveGlobalShortcut({
      key: '/',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: true,
      hasOverlayOpen: false,
    }),
    null
  );
  assert.equal(
    resolveGlobalShortcut({
      key: '?',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: true,
      isEditable: true,
      hasOverlayOpen: false,
    }),
    null
  );

  // '/' and '?' work when not typing
  assert.equal(
    resolveGlobalShortcut({
      key: '/',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: false,
      hasOverlayOpen: false,
    }),
    'open-search'
  );
  assert.equal(
    resolveGlobalShortcut({
      key: '?',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: true,
      isEditable: false,
      hasOverlayOpen: false,
    }),
    'toggle-help'
  );

  // Ctrl/Cmd + K opens search; Ctrl+Shift+Alt+A is NOT intercepted
  assert.equal(
    resolveGlobalShortcut({
      key: 'k',
      ctrlKey: true,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: true,
      hasOverlayOpen: false,
    }),
    'open-search'
  );
  assert.equal(
    resolveGlobalShortcut({
      key: 'a',
      ctrlKey: true,
      metaKey: false,
      altKey: true,
      shiftKey: true,
      isEditable: false,
      hasOverlayOpen: false,
    }),
    null
  );

  // Escape closes overlay only when one is open
  assert.equal(
    resolveGlobalShortcut({
      key: 'Escape',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: false,
      hasOverlayOpen: true,
    }),
    'close-overlay'
  );
  assert.equal(
    resolveGlobalShortcut({
      key: 'Escape',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: false,
      hasOverlayOpen: false,
    }),
    null
  );

  // 't' toggles theme and 'g' starts chord only when no overlay is open & not typing
  assert.equal(
    resolveGlobalShortcut({
      key: 't',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: false,
      hasOverlayOpen: false,
    }),
    'toggle-theme'
  );
  assert.equal(
    resolveGlobalShortcut({
      key: 't',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: false,
      hasOverlayOpen: true,
    }),
    null
  );
  assert.equal(
    resolveGlobalShortcut({
      key: 'g',
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      isEditable: false,
      hasOverlayOpen: false,
    }),
    'start-go-chord'
  );
  assert.equal(resolveGoChordRoute('h'), 'home');
  assert.equal(resolveGoChordRoute('e'), 'explore');
  assert.equal(resolveGoChordRoute('v'), 'venues');
  assert.equal(resolveGoChordRoute('d'), 'operations');
  assert.equal(resolveGoChordRoute('l'), 'lgbtq');
  assert.equal(resolveGoChordRoute('z'), null);
});

test('device capability detector handles mobile, hybrid tablet, and desktop accurately', () => {
  const mobile = computeDeviceCapabilities({
    canHover: false,
    hasFinePointer: false,
    hasCoarsePointer: true,
    maxTouchPoints: 5,
    hasTouchEvents: true,
    viewportWidth: 390,
    viewportHeight: 844,
    isNativePlatform: true,
    platform: 'android',
    platformLabel: 'Linux armv8l',
    prefersReducedMotion: false,
  });
  assert.equal(mobile.deviceClass, 'mobile');
  assert.equal(mobile.hasTouch, true);
  assert.equal(mobile.isHybridDevice, false);
  assert.equal(mobile.isNativeAndroid, true);

  const hybridTablet = computeDeviceCapabilities({
    canHover: true,
    hasFinePointer: true,
    hasCoarsePointer: true,
    maxTouchPoints: 10,
    hasTouchEvents: true,
    viewportWidth: 820,
    viewportHeight: 1180,
    isNativePlatform: false,
    platform: 'web',
    platformLabel: 'Win32',
    prefersReducedMotion: true,
  });
  assert.equal(hybridTablet.deviceClass, 'tablet');
  assert.equal(hybridTablet.isHybridDevice, true);
  assert.equal(hybridTablet.canHover, true);
  assert.equal(hybridTablet.hasTouch, true);
  assert.equal(hybridTablet.prefersReducedMotion, true);

  const macDesktop = computeDeviceCapabilities({
    canHover: true,
    hasFinePointer: true,
    hasCoarsePointer: false,
    maxTouchPoints: 0,
    hasTouchEvents: false,
    viewportWidth: 1440,
    viewportHeight: 900,
    isNativePlatform: false,
    platform: 'web',
    platformLabel: 'MacIntel',
    prefersReducedMotion: false,
  });
  assert.equal(macDesktop.deviceClass, 'desktop');
  assert.equal(macDesktop.isMacOS, true);
  assert.equal(macDesktop.hasTouch, false);
});

test('reduced-motion variants eliminate translation and scale transforms', () => {
  const routeReduced = getRouteVariants(true);
  assert.equal('y' in (routeReduced.initial as object), false);

  const modalReduced = getModalVariants(true);
  assert.equal('scale' in (modalReduced.initial as object), false);
  assert.equal('y' in (modalReduced.initial as object), false);

  const sheetReduced = getSheetVariants(true, 'bottom');
  assert.equal('y' in (sheetReduced.initial as object), false);

  const staggerReduced = getStaggerItemVariants(true);
  assert.equal('y' in (staggerReduced.hidden as object), false);
});

test('Android hardware back follows strict priority: overlay -> history -> home -> minimize', () => {
  assert.equal(
    resolveAndroidBackAction({
      hasOverlay: true,
      canGoBack: true,
      historyLength: 4,
      pathname: '/companions',
      hasRootCallback: false,
    }),
    'close-overlay'
  );
  assert.equal(
    resolveAndroidBackAction({
      hasOverlay: false,
      canGoBack: true,
      historyLength: 3,
      pathname: '/companions',
      hasRootCallback: false,
    }),
    'history-back'
  );
  assert.equal(
    resolveAndroidBackAction({
      hasOverlay: false,
      canGoBack: false,
      historyLength: 1,
      pathname: '/companions/aanya-s',
      hasRootCallback: false,
    }),
    'navigate-home'
  );
  assert.equal(
    resolveAndroidBackAction({
      hasOverlay: false,
      canGoBack: false,
      historyLength: 1,
      pathname: '/',
      hasRootCallback: false,
    }),
    'minimize'
  );
});
