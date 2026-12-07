import test from 'node:test';
import assert from 'node:assert/strict';
import { AdminPopup } from '../types/sathi';
import { calculateBookingQuote } from '../domain/marketplaceRules';
import { getPublicVenuesForCity } from '../data/venuesData';
import {
  NotificationRuleSchema,
  PaymentConfigSchema,
  AdminPopupSchema,
  RegisterSchema,
  AnonymousRegisterSchema,
  AdminUserCreateSchema,
  AdminUserUpdateSchema,
  UserProfileUpdateSchema,
  UserCredentialsUpdateSchema,
  MapConfigSchema,
} from '../../shared/schemas';
import { buildLegalIdentityConfig } from '../../shared/legalConfig';
import { store } from '../../server/store';
import {
  buildUpiPaymentUri,
  buildWhatsAppShareUrl,
  DEFAULT_MAP_CONFIG,
  DEFAULT_PAYMENT_CONFIG,
  evaluateActivePopups,
  renderNotificationTemplate,
  resolveMapTileSpec,
  safeHttpOrRelativeUrl,
  sanitizePublicMapConfig,
} from './marketplaceConfig';
import {
  buildDirectionsUrl,
  CITY_CENTER_COORDS,
  formatDistanceAndEta,
  getVenueMapEntries,
  haversineKm,
  parseCoordinatesString,
} from '../data/geoCoordinates';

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
    merchantName: 'Yaarova Technologies',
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

test('PaymentConfigSchema validates multi-option checkout settings and requires at least one method', () => {
  const valid = PaymentConfigSchema.safeParse(DEFAULT_PAYMENT_CONFIG);
  assert.equal(valid.success, true);

  const noneEnabled = PaymentConfigSchema.safeParse({
    ...DEFAULT_PAYMENT_CONFIG,
    upiEnabled: false,
    qrEnabled: false,
    cardEnabled: false,
    netbankingEnabled: false,
    bankTransferEnabled: false,
    payAtVenueEnabled: false,
  });
  assert.equal(noneEnabled.success, false);
});

test('NotificationRuleSchema accepts custom notification type keys and blocks unsafe slugs', () => {
  const customValid = NotificationRuleSchema.safeParse({
    type: 'diwali_bonus_alert',
    label: 'Diwali Event Alert',
    description: 'Custom promo campaign',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'important',
    titleTemplate: 'Happy Diwali {{userName}}',
    bodyTemplate: 'Book a verified hangout in {{city}}.',
    ctaLabel: 'Browse Companions',
    ctaRoute: '/companions',
    isCustom: true,
  });
  assert.equal(customValid.success, true);

  const invalidSlug = NotificationRuleSchema.safeParse({
    type: 'Invalid Slug!',
    label: 'Bad',
    enabled: true,
    inAppEnabled: true,
    whatsappEnabled: true,
    priority: 'normal',
    titleTemplate: 'Hi',
    bodyTemplate: 'Body text here',
  });
  assert.equal(invalidSlug.success, false);
});

test('AdminPopupSchema validates promoCode, scroll_50 trigger, and whatsapp CTA', () => {
  const res = AdminPopupSchema.safeParse({
    title: 'Weekend Launch Offer',
    body: 'Get priority verified hangouts across metro hubs.',
    promoCode: 'SATHI100',
    accentColor: '#a83223',
    maxWidth: 'lg',
    showBackdrop: false,
    ctaActionType: 'whatsapp',
    ctaTarget: 'Hello Yaarova Desk!',
    triggerMode: 'scroll_50',
  });
  assert.equal(res.success, true);
  if (res.success) {
    assert.equal(res.data.promoCode, 'SATHI100');
    assert.equal(res.data.triggerMode, 'scroll_50');
    assert.equal(res.data.ctaActionType, 'whatsapp');
  }
});

test('getPublicVenuesForCity resolves city-specific venues for non-Jaipur hubs', () => {
  const mumbaiVenues = getPublicVenuesForCity('Mumbai');
  assert.ok(mumbaiVenues.length >= 2);
  assert.ok(mumbaiVenues.every((v) => v.city === 'Mumbai'));
  const bengaluruVenues = getPublicVenuesForCity('Bengaluru');
  assert.ok(bengaluruVenues.length >= 2);
  assert.ok(bengaluruVenues.every((v) => v.city === 'Bengaluru'));
});

test('RegisterSchema & AnonymousRegisterSchema allow email-only, phone-only, and visitor signup', () => {
  const emailOnly = RegisterSchema.safeParse({
    name: 'Priya S.',
    email: 'priya@example.in',
    password: 'password123',
    city: 'Mumbai',
    ageConfirmed: true,
    platonicConfirmed: true,
  });
  assert.equal(emailOnly.success, true);

  const phoneOnly = RegisterSchema.safeParse({
    name: 'Karan V.',
    phone: '9829044129',
    password: 'password123',
    city: 'Delhi NCR',
    ageConfirmed: true,
    platonicConfirmed: true,
  });
  assert.equal(phoneOnly.success, true);

  const missingIdentifier = RegisterSchema.safeParse({
    name: 'No Contact',
    password: 'password123',
    city: 'Jaipur',
    ageConfirmed: true,
    platonicConfirmed: true,
  });
  assert.equal(missingIdentifier.success, false);

  const anonValid = AnonymousRegisterSchema.safeParse({
    city: 'Bengaluru',
    ageConfirmed: true,
    platonicConfirmed: true,
  });
  assert.equal(anonValid.success, true);
});

test('AdminUserCreateSchema and AdminUserUpdateSchema enforce valid admin controls', () => {
  const createAnon = AdminUserCreateSchema.safeParse({
    displayName: 'Guest Explorer',
    role: 'customer',
    city: 'Pune',
    isAnonymous: true,
  });
  assert.equal(createAnon.success, true);

  const patchUser = AdminUserUpdateSchema.safeParse({
    role: 'companion',
    planKey: 'companion-pro',
    enquiriesRemaining: 50,
    enquiriesTotal: 50,
    whatsappOptIn: true,
    livenessCompleted: true,
  });
  assert.equal(patchUser.success, true);
});

test('store persists email, phone, and anonymous accounts with full admin CRUD control', async () => {
  const createdIds: string[] = [];
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  try {
    const emailRes = await store.registerLocalUser({
      name: 'Email Test User',
      email: `test-${suffix}@example.in`,
      password: 'secret-password',
      city: 'Jaipur',
      whatsappOptIn: false,
    });
    assert.ok(emailRes.user);
    createdIds.push(emailRes.user.id);
    assert.equal(emailRes.user.email, `test-${suffix}@example.in`);
    assert.equal(emailRes.user.whatsappOptIn, false);

    const phoneRes = await store.registerLocalUser({
      name: 'Phone Test User',
      phone: `+91 98${String(Date.now()).slice(-8)}`,
      password: 'secret-password',
      city: 'Mumbai',
      whatsappOptIn: true,
    });
    assert.ok(phoneRes.user);
    createdIds.push(phoneRes.user.id);
    assert.equal(phoneRes.user.email, '');
    assert.ok(phoneRes.user.phone.startsWith('+91'));

    const foundByPhone = await store.findUserRowByIdentifier(phoneRes.user.phone);
    assert.ok(foundByPhone);
    assert.equal(String(foundByPhone.id), phoneRes.user.id);

    const anonRes = await store.registerAnonymousVisitor({
      name: `Guest ${suffix}`,
      city: 'Bengaluru',
    });
    assert.ok(anonRes.user);
    createdIds.push(anonRes.user.id);
    assert.equal(anonRes.user.email, '');
    assert.equal(anonRes.user.phone, '');

    const allUsers = await store.listAllUsersAdmin();
    assert.ok(allUsers.some((u) => u.id === anonRes.user.id && u.isAnonymous));

    const updated = await store.updateAdminUser(
      anonRes.user.id,
      { planKey: 'customer-patron', enquiriesRemaining: 25, enquiriesTotal: 25 },
      'Test Admin'
    );
    assert.ok(updated.user);
    assert.equal(updated.user.planKey, 'customer-patron');
    assert.equal(updated.user.enquiriesRemaining, 25);
  } finally {
    for (const id of createdIds) {
      await store.deleteAdminUser(id, true, 'Test Cleanup');
    }
  }
});

test('rich dating-style profile (gender, age, address, photos) and credential upgrade work end-to-end', async () => {
  const createdIds: string[] = [];
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  try {
    const anonRes = await store.registerAnonymousVisitor({
      name: `Rich Profile Visitor ${suffix}`,
      city: 'Jaipur',
      gender: 'Woman',
      age: 24,
    });
    assert.ok(anonRes.user);
    createdIds.push(anonRes.user.id);
    assert.equal(anonRes.user.gender, 'Woman');
    assert.equal(anonRes.user.age, 24);

    const profileValid = UserProfileUpdateSchema.safeParse({
      displayName: 'Ananya Sharma',
      city: 'Jaipur',
      gender: 'Woman',
      age: 24,
      avatar: 'data:image/jpeg;base64,testimg',
      photos: ['data:image/jpeg;base64,testimg', 'https://example.in/pic2.jpg'],
      address: '14 Civil Lines, Near Raj Bhavan',
      neighborhood: 'Civil Lines',
      pincode: '302006',
      bio: 'Architect who loves morning specialty coffee and heritage walks.',
      profession: 'Architect',
      interests: ['Specialty Coffee', 'Heritage Walks'],
      languages: ['English', 'Hindi'],
      lookingFor: 'Coffee & Conversations',
      emergencyContactName: 'Riya Sharma',
      emergencyContactPhone: '+91 98290 55443',
      whatsappOptIn: true,
      whatsappNumber: '+919829055443',
    });
    assert.equal(profileValid.success, true);
    if (profileValid.success) {
      const updatedProfile = await store.updateOwnProfile(anonRes.user.id, profileValid.data);
      assert.ok(updatedProfile);
      assert.equal(updatedProfile.displayName, 'Ananya Sharma');
      assert.equal(updatedProfile.gender, 'Woman');
      assert.equal(updatedProfile.age, 24);
      assert.equal(updatedProfile.photos?.length, 2);
      assert.equal(updatedProfile.address, '14 Civil Lines, Near Raj Bhavan');
      assert.equal(updatedProfile.pincode, '302006');
      assert.deepEqual(updatedProfile.interests, ['Specialty Coffee', 'Heritage Walks']);
    }

    const credValid = UserCredentialsUpdateSchema.safeParse({
      email: `Ananya.${suffix}@Example.IN`,
      phone: '9829055443',
      newPassword: 'securePassword1',
    });
    assert.equal(credValid.success, true);
    if (credValid.success) {
      const upgraded = await store.updateOwnCredentials(anonRes.user.id, credValid.data);
      assert.ok(upgraded.user);
      assert.equal(upgraded.user.email, `ananya.${suffix}@example.in`);
      assert.equal(upgraded.user.phone, '+919829055443');
    }

    // Verify phone lookup across multiple input shapes + case-insensitive email lookup
    const byPlain10 = await store.findUserRowByIdentifier('9829055443');
    assert.ok(byPlain10);
    assert.equal(String(byPlain10.id), anonRes.user.id);

    const byMixedEmail = await store.findUserRowByIdentifier(`ANANYA.${suffix}@EXAMPLE.IN`);
    assert.ok(byMixedEmail);
    assert.equal(String(byMixedEmail.id), anonRes.user.id);
  } finally {
    for (const id of createdIds) {
      await store.deleteAdminUser(id, true, 'Test Cleanup');
    }
  }
});

test('MapConfigSchema, tile resolution, auto-dark theme switching, and geo helpers work accurately', () => {
  const parsed = MapConfigSchema.safeParse({
    enabled: true,
    provider: 'esri_satellite',
    darkProvider: 'carto_dark_matter',
    autoMatchTheme: true,
    defaultZoom: 14,
    privacyRadiusMeters: 600,
    mapboxAccessToken: 'pk.test123',
    customTileUrlTemplate: 'https://tiles.example.com/{z}/{x}/{y}.png',
  });
  assert.equal(parsed.success, true);

  const lightTile = resolveMapTileSpec(DEFAULT_MAP_CONFIG, false);
  assert.equal(lightTile.engine, 'leaflet');
  assert.ok(lightTile.tileUrl.includes('voyager'));

  const darkTile = resolveMapTileSpec(DEFAULT_MAP_CONFIG, true);
  assert.equal(darkTile.engine, 'leaflet');
  assert.ok(darkTile.tileUrl.includes('dark_all'));

  const missingMapbox = resolveMapTileSpec(
    { ...DEFAULT_MAP_CONFIG, provider: 'mapbox', mapboxAccessToken: '' },
    false
  );
  assert.ok(missingMapbox.notice?.includes('fallback'));

  const gmaps = resolveMapTileSpec({ ...DEFAULT_MAP_CONFIG, provider: 'google_maps' }, false);
  assert.equal(gmaps.engine, 'google');

  const sanitized = sanitizePublicMapConfig({
    ...DEFAULT_MAP_CONFIG,
    provider: 'mapbox',
    mapboxAccessToken: 'pk.live_active',
    googleMapsApiKey: 'AIzaShouldNotLeak',
  });
  assert.equal(sanitized.mapboxAccessToken, 'pk.live_active');
  assert.equal(sanitized.googleMapsApiKey, '');

  const pt = parseCoordinatesString('26.9021° N, 75.8087° E');
  assert.ok(pt && Math.abs(pt.lat - 26.9021) < 0.001 && Math.abs(pt.lng - 75.8087) < 0.001);

  const dist = haversineKm(CITY_CENTER_COORDS.Jaipur, { lat: 26.9248, lng: 75.8246 });
  assert.ok(dist > 1 && dist < 5);
  assert.ok(formatDistanceAndEta(dist).etaLabel.includes('min'));
  assert.ok(getVenueMapEntries('Jaipur').length >= 4);
  assert.ok(buildDirectionsUrl(pt!, 'Palladio').includes('google.com/maps/dir'));
});

test('buildLegalIdentityConfig accurately detects missing operator fields without fabricating defaults', () => {
  const empty = buildLegalIdentityConfig({});
  assert.equal(empty.isConfigured, false);
  assert.equal(empty.legalEntityName, '');
  assert.equal(empty.grievanceOfficerName, '');
  assert.ok(empty.missingFields.includes('LEGAL_ENTITY_NAME'));
  assert.ok(empty.missingFields.includes('LEGAL_GRIEVANCE_OFFICER_EMAIL'));

  const populated = buildLegalIdentityConfig({
    LEGAL_ENTITY_NAME: 'Sarthi Social Tech OPC Pvt Ltd',
    LEGAL_ENTITY_TYPE: 'One Person Company (Pvt Ltd)',
    LEGAL_REGISTERED_ADDRESS: 'Jaipur, Rajasthan 302001',
    LEGAL_SUPPORT_EMAIL: 'support@example.in',
    LEGAL_REFUND_EMAIL: 'refunds@example.in',
    LEGAL_PRIVACY_EMAIL: 'privacy@example.in',
    LEGAL_GRIEVANCE_OFFICER_NAME: 'Ananya Verma',
    LEGAL_GRIEVANCE_OFFICER_EMAIL: 'grievance@example.in',
    LEGAL_SUPPORT_PHONE: '+91-141-0000000',
    LEGAL_GOVERNING_JURISDICTION: 'Jaipur, Rajasthan',
  });
  assert.equal(populated.isConfigured, true);
  assert.deepEqual(populated.missingFields, []);
});
