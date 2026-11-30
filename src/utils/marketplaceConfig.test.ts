import test from 'node:test';
import assert from 'node:assert/strict';
import { AdminPopup } from '../types/sathi';
import { calculateBookingQuote } from '../domain/marketplaceRules';
import {
  buildUpiPaymentUri,
  buildWhatsAppShareUrl,
  evaluateActivePopups,
  renderNotificationTemplate,
  safeHttpOrRelativeUrl,
} from './marketplaceConfig';

test('safeHttpOrRelativeUrl permits safe URLs and blocks script schemes', () => {
  assert.equal(safeHttpOrRelativeUrl('/companions'), '/companions');
  assert.equal(safeHttpOrRelativeUrl('https://sathi.in/qr.png'), 'https://sathi.in/qr.png');
  assert.equal(safeHttpOrRelativeUrl('javascript:alert(1)'), '');
  assert.equal(safeHttpOrRelativeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(safeHttpOrRelativeUrl('data:image/svg+xml;base64,PHN2Zz4=', true), '');
  assert.equal(
    safeHttpOrRelativeUrl('data:image/png;base64,iVBORw0KGgo=', true),
    'data:image/png;base64,iVBORw0KGgo='
  );
});

test('buildUpiPaymentUri constructs standard INR UPI payment link', () => {
  const uri = buildUpiPaymentUri({
    vpa: 'sathi.escrow@icici',
    merchantName: 'Sathi Technologies',
    amountInr: 1877,
    note: 'Booking STH-JP-8842',
  });
  assert.ok(uri.startsWith('upi://pay?'));
  assert.ok(uri.includes('pa=sathi.escrow%40icici'));
  assert.ok(uri.includes('am=1877.00'));
  assert.ok(uri.includes('cu=INR'));
});

test('calculateBookingQuote applies admin-configured platform fee and GST percent', () => {
  const q = calculateBookingQuote(1000, 2, 200, 18);
  assert.equal(q.baseFee, 2000);
  assert.equal(q.platformFee, 200);
  assert.equal(q.gstFee, 36);
  assert.equal(q.totalEscrow, 2236);
});

test('renderNotificationTemplate and buildWhatsAppShareUrl format messages properly', () => {
  const msg = renderNotificationTemplate('Hello {{userName}}, ref {{bookingId}} in {{city}}', {
    userName: 'Aarav',
    bookingId: 'STH-99',
    city: 'Jaipur',
  });
  assert.equal(msg, 'Hello Aarav, ref STH-99 in Jaipur');
  const wa = buildWhatsAppShareUrl('9829044120', msg);
  assert.equal(
    wa,
    'https://wa.me/919829044120?text=Hello%20Aarav%2C%20ref%20STH-99%20in%20Jaipur'
  );
});

test('evaluateActivePopups filters by route, city, audience, schedule, and dismissal frequency', () => {
  const basePopup: AdminPopup = {
    id: 'pop-1',
    title: 'Jaipur Heritage Weekend',
    subtitle: 'Limited slots',
    body: 'Book vetted architects this weekend.',
    badgeText: 'Featured',
    popupType: 'promo',
    themeTone: 'terracotta',
    layout: 'center_modal',
    imageUrl: '',
    ctaLabel: 'Explore',
    ctaActionType: 'route',
    ctaTarget: '/companions',
    secondaryCtaLabel: 'Later',
    targetRoutes: ['home', 'explore'],
    targetCity: 'Jaipur',
    targetAudience: 'customers',
    triggerMode: 'immediate',
    delaySeconds: 0,
    frequency: 'once_per_day',
    dismissible: true,
    priority: 10,
    startsAt: '2026-01-01T00:00:00.000Z',
    endsAt: '2027-01-01T00:00:00.000Z',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const now = Date.parse('2026-06-01T12:00:00.000Z');
  assert.equal(
    evaluateActivePopups({
      popups: [basePopup],
      route: 'home',
      city: 'Jaipur',
      session: { signedIn: true, role: 'customer' },
      nowMs: now,
    }).length,
    1
  );

  // Wrong city
  assert.equal(
    evaluateActivePopups({
      popups: [basePopup],
      route: 'home',
      city: 'Mumbai',
      session: { signedIn: true, role: 'customer' },
      nowMs: now,
    }).length,
    0
  );

  // Dismissed within 24 hours
  assert.equal(
    evaluateActivePopups({
      popups: [basePopup],
      route: 'home',
      city: 'Jaipur',
      session: { signedIn: true, role: 'customer' },
      nowMs: now,
      dismissedMap: { 'pop-1': now - 3600_000 },
    }).length,
    0
  );
});
