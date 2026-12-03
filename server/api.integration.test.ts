import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import { Duplex } from 'node:stream';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const tempDbPath = path.join(os.tmpdir(), `sathisarthi-test-${process.pid}-${Date.now()}.db`);
process.env.SATHI_SQLITE_PATH = tempDbPath;
process.env.SATHI_SKIP_AUTO_LISTEN = '1';
process.env.SESSION_SECRET = 'test-integration-session-secret-0123456789abcdef';
process.env.ADMIN_PASSCODE = 'TestAdminPass@999';

const { createApp } = await import('../server');
const { seedDatabaseIfEmpty, isSqliteAvailable, db } = await import('./db');
const { paymentGateway } = await import('./payments');
const { dispatchWhatsAppMessage } = await import('./whatsapp');
const {
  extractSupabaseProjectRef,
  inspectSupabaseSecretCandidate,
  getSupabaseSecretKey,
  getSupabaseAnonKey,
  resetSupabaseAdminKeyCache,
} = await import('./store');

seedDatabaseIfEmpty();
const app = createApp();

test.after(() => {
  try {
    db.close?.();
  } catch {
    // ignore
  }
  for (const suffix of ['', '-wal', '-shm']) {
    try {
      fs.unlinkSync(`${tempDbPath}${suffix}`);
    } catch {
      // ignore
    }
  }
});

class MockSocket extends Duplex {
  public chunks: Buffer[] = [];
  _read() {}
  _write(chunk: any, _encoding: BufferEncoding, callback: (error?: Error | null) => void) {
    this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    callback();
  }
}

async function api(
  pathname: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string;
    headers?: Record<string, string>;
    app?: ReturnType<typeof createApp>;
  } = {}
): Promise<{ status: number; body: Record<string, any> }> {
  const method = (options.method || 'GET').toUpperCase();
  const payloadStr =
    typeof options.body === 'string'
      ? options.body
      : options.body !== undefined
        ? JSON.stringify(options.body)
        : '';

  const socket = new MockSocket();
  const req = new http.IncomingMessage(socket as any);
  req.method = method;
  req.url = pathname;
  req.headers = {
    host: 'localhost:3000',
    'content-type': 'application/json',
    'content-length': String(Buffer.byteLength(payloadStr)),
    ...(options.headers || {}),
  };
  if (options.token) {
    req.headers.authorization = `Bearer ${options.token}`;
  }

  const res = new http.ServerResponse(req);
  const bodyChunks: Buffer[] = [];
  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);

  return new Promise((resolve, reject) => {
    res.write = ((chunk: any, ...rest: any[]) => {
      if (chunk) bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return origWrite(chunk, ...rest);
    }) as any;

    res.end = ((chunk?: any, ...rest: any[]) => {
      if (chunk && typeof chunk !== 'function') {
        bodyChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      }
      const raw = Buffer.concat(bodyChunks).toString('utf8');
      let parsed: Record<string, any> = {};
      try {
        parsed = raw ? JSON.parse(raw) : {};
      } catch {
        parsed = { raw };
      }
      const ret = origEnd(chunk, ...rest);
      resolve({ status: res.statusCode, body: parsed });
      return ret;
    }) as any;

    try {
      (options.app || app)(req as any, res as any);
      if (payloadStr) req.push(Buffer.from(payloadStr));
      req.push(null);
    } catch (err) {
      reject(err);
    }
  });
}

test('Auth registration starts Pending KYC, supports login, forgot password & DPDP deletion', async () => {
  const email = `member-${Date.now()}@example.in`;
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Priya Sharma',
      email,
      password: 'Password@123',
      city: 'Jaipur',
      ageConfirmed: true,
      platonicConfirmed: true,
    },
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.body.session.kycStatus, 'Pending');
  assert.ok(reg.body.session.token);

  const login = await api('/api/auth/login', {
    method: 'POST',
    body: { identifier: email, password: 'Password@123' },
  });
  assert.equal(login.status, 200);
  const token = login.body.session.token as string;
  assert.ok(token);

  // Submitting liveness moves status to Under Review (NOT KYC Verified!)
  const live = await api('/api/verification/liveness', {
    method: 'POST',
    token,
  });
  assert.equal(live.status, 200);
  const meAfterLive = await api('/api/auth/me', { token });
  assert.equal(meAfterLive.body.session.kycStatus, 'Under Review');

  // Neutral forgot password response
  const forgot = await api('/api/auth/forgot-password', {
    method: 'POST',
    body: { email },
  });
  assert.equal(forgot.status, 200);
  assert.equal(forgot.body.ok, true);

  // Public deletion request
  const pubDel = await api('/api/account/deletion-request', {
    method: 'POST',
    body: { identifier: email, reason: 'DPDP test' },
  });
  assert.equal(pubDel.status, 201);
  assert.ok(pubDel.body.requestId);

  // Self deletion
  const del = await api('/api/account', {
    method: 'DELETE',
    token,
  });
  assert.equal(del.status, 200);

  // Re-login fails after deletion
  const reLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { identifier: email, password: 'Password@123' },
  });
  assert.equal(reLogin.status, 401);
});

test('Non-admin gets 403 on admin routes and admin claim is locked once admin exists', async () => {
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Customer Zero',
      email: `cust-${Date.now()}@example.in`,
      password: 'Password@123',
      city: 'Delhi NCR',
      ageConfirmed: true,
      platonicConfirmed: true,
    },
  });
  const custToken = reg.body.session.token as string;

  const adminOverviewDenied = await api('/api/admin/overview', { token: custToken });
  assert.equal(adminOverviewDenied.status, 403);

  const adminUsersDenied = await api('/api/admin/users', { token: custToken });
  assert.equal(adminUsersDenied.status, 403);

  // Seeded DB already contains usr-admin-primary; public first-run claim must be locked (403 or 409)
  const claimAttempt = await api('/api/admin/claim', {
    method: 'POST',
    body: { email: 'attacker@evil.com', password: 'Password@123' },
  });
  assert.ok(claimAttempt.status === 403 || claimAttempt.status === 409);
});

test('Payments verify server-side totals, reject invalid webhook HMAC, and enforce strict admin approvals/refunds', async () => {
  const adminLogin = await api('/api/admin/login', {
    method: 'POST',
    body: { passcode: 'TestAdminPass@999', email: 'admin@sathisarthi.com' },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.session.token as string;

  const custReg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'PayTester',
      email: `pay-${Date.now()}@example.in`,
      password: 'Password@123',
      city: 'Jaipur',
      ageConfirmed: true,
      platonicConfirmed: true,
    },
  });
  const custToken = custReg.body.session.token as string;

  const compsRes = await api('/api/companions');
  const firstComp = compsRes.body.companions[0];
  assert.ok(firstComp?.id);

  const bkRes = await api('/api/bookings', {
    method: 'POST',
    token: custToken,
    body: {
      companionId: firstComp.id,
      activityTitle: 'Heritage Cafe Walk',
      dateLabel: 'Tomorrow • Integration Test',
      startTime: '4:00 PM',
      durationHours: 2,
      venueName: 'The Stepwell Cafe, Amer Road',
      paymentMethod: 'UPI/QR (test@okicici)',
      paymentProofRef: 'UTR9988776655',
      platonicConsent: true,
      publicVenueConsent: true,
      idempotencyKey: `test-bk-${Date.now()}`,
    },
  });
  assert.equal(bkRes.status, 201);
  assert.ok(bkRes.body.booking.escrowAmount > 0);

  const overview = await api('/api/admin/overview', { token: adminToken });
  assert.equal(overview.status, 200);
  const pendingOrder = (overview.body.paymentOrders || []).find(
    (po: any) => po.bookingId === bkRes.body.booking.id
  );
  assert.ok(pendingOrder);
  assert.equal(pendingOrder.status, 'pending_verification');

  const custApproveDenied = await api(`/api/admin/payments/${pendingOrder.orderId}/decision`, {
    method: 'POST',
    token: custToken,
    body: { decision: 'captured', note: 'self approve' },
  });
  assert.equal(custApproveDenied.status, 403);

  const adminApprove = await api(`/api/admin/payments/${pendingOrder.orderId}/decision`, {
    method: 'POST',
    token: adminToken,
    body: { decision: 'captured', note: 'Bank statement matched' },
  });
  assert.equal(adminApprove.status, 200);
  assert.equal(adminApprove.body.order.status, 'captured');

  const refundRes = await api(`/api/admin/payments/${pendingOrder.orderId}/refund`, {
    method: 'POST',
    token: adminToken,
    body: { reason: 'Customer test refund' },
  });
  assert.ok(refundRes.status === 200 || refundRes.status === 201);
  assert.equal(refundRes.body.refund.status, 'processed');

  process.env.RAZORPAY_WEBHOOK_SECRET = 'webhook_secret_unit_test';
  const badWebhook = await api('/api/payments/webhooks/razorpay', {
    method: 'POST',
    headers: { 'x-razorpay-signature': 'deadbeef' },
    body: { event: 'payment.captured' },
  });
  assert.equal(badWebhook.status, 401);

  process.env.RAZORPAY_KEY_SECRET = 'rzp_secret_unit_test';
  const validSig = crypto
    .createHmac('sha256', 'rzp_secret_unit_test')
    .update('order_123|pay_456')
    .digest('hex');
  assert.equal(
    paymentGateway.verifyCheckoutSignature({
      razorpayOrderId: 'order_123',
      razorpayPaymentId: 'pay_456',
      razorpaySignature: validSig,
    }),
    true
  );
  assert.equal(
    paymentGateway.verifyCheckoutSignature({
      razorpayOrderId: 'order_123',
      razorpayPaymentId: 'pay_456',
      razorpaySignature: 'forged_sig',
    }),
    false
  );
});

test('Blocking prevents companion booking/messaging & WhatsApp reports honest manual_wa_link when unconfigured', async () => {
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Safety Tester',
      email: `safety-${Date.now()}@example.in`,
      password: 'Password@123',
      city: 'Jaipur',
      ageConfirmed: true,
      platonicConfirmed: true,
    },
  });
  const token = reg.body.session.token as string;

  const compsRes = await api('/api/companions');
  const firstComp = compsRes.body.companions[0];
  assert.ok(firstComp?.id);

  const rep = await api('/api/reports', {
    method: 'POST',
    token,
    body: {
      targetType: 'companion',
      targetCompanionId: firstComp.id,
      reason: 'Boundary check test',
      details: 'Integration safety check',
    },
  });
  assert.equal(rep.status, 201);

  const blk = await api(`/api/blocks/${encodeURIComponent(firstComp.id)}`, {
    method: 'POST',
    token,
    body: { reason: 'Test block' },
  });
  assert.ok(blk.status === 200 || blk.status === 201);

  const blockedBooking = await api('/api/bookings', {
    method: 'POST',
    token,
    body: {
      companionId: firstComp.id,
      activityTitle: 'Blocked Attempt',
      dateLabel: 'Next Friday',
      startTime: '5:00 PM',
      durationHours: 2,
      venueName: 'The Stepwell Cafe',
      paymentMethod: 'Pay at Public Venue',
      platonicConsent: true,
      publicVenueConsent: true,
    },
  });
  assert.equal(blockedBooking.status, 403);

  const waRes = await dispatchWhatsAppMessage({
    provider: 'click_to_whatsapp',
    recipientPhone: '+919829044120',
    recipientName: 'Safety Tester',
    title: 'Booking Update',
    body: 'Test SathiSarthi alert',
    defaultCountryCode: '+91',
  });
  assert.equal(waRes.status, 'manual_wa_link');
});

test('Production fail-closed guard disables SQLite fallback and /api/health reports controlled 503', async () => {
  const devHealth = await api('/api/health');
  assert.equal(devHealth.status, 200);
  assert.equal(devHealth.body.status, 'ok');
  assert.equal(devHealth.body.schemaReady, true);
  assert.equal(devHealth.body.sessionSecretConfigured, true);

  const prevNodeEnv = process.env.NODE_ENV;
  const prevUrl = process.env.SUPABASE_URL;
  const prevSecret = process.env.SUPABASE_SECRET_KEY;
  const prevService = process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    process.env.NODE_ENV = 'production';
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    assert.equal(isSqliteAvailable(), false);

    const prodHealth = await api('/api/health');
    assert.equal(prodHealth.status, 503);
    assert.equal(prodHealth.body.status, 'error');
    assert.equal(prodHealth.body.errorCode, 'SUPABASE_CONFIGURATION_ERROR');

    const prodAdminStatus = await api('/api/auth/admin-status');
    assert.equal(prodAdminStatus.status, 503);
    assert.equal(prodAdminStatus.body.error.code, 'DATABASE_NOT_CONFIGURED');
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    if (prevUrl !== undefined) process.env.SUPABASE_URL = prevUrl;
    if (prevSecret !== undefined) process.env.SUPABASE_SECRET_KEY = prevSecret;
    if (prevService !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevService;
  }
});

test('Admin Map Control endpoints enforce RBAC and sync chosen map provider publicly', async () => {
  const adminLogin = await api('/api/admin/login', {
    method: 'POST',
    body: { passcode: 'TestAdminPass@999', email: 'admin@sathisarthi.com' },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.session.token as string;

  const custReg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'MapNonAdmin',
      email: `mapcust-${Date.now()}@example.in`,
      password: 'Password@123',
      city: 'Jaipur',
      ageConfirmed: true,
      platonicConfirmed: true,
    },
  });
  const custToken = custReg.body.session.token as string;

  const denied = await api('/api/admin/map-config', { token: custToken });
  assert.equal(denied.status, 403);

  const initialGet = await api('/api/admin/map-config', { token: adminToken });
  assert.equal(initialGet.status, 200);
  assert.equal(initialGet.body.mapConfig.enabled, true);

  const saveRes = await api('/api/admin/map-config', {
    method: 'PUT',
    token: adminToken,
    body: {
      ...initialGet.body.mapConfig,
      provider: 'osm_standard',
      defaultZoom: 14,
      privacyRadiusMeters: 650,
    },
  });
  assert.equal(saveRes.status, 200);
  assert.equal(saveRes.body.mapConfig.provider, 'osm_standard');
  assert.equal(saveRes.body.mapConfig.privacyRadiusMeters, 650);

  const pubCfg = await api('/api/public/marketplace-config');
  assert.equal(pubCfg.status, 200);
  assert.equal(pubCfg.body.mapConfig.provider, 'osm_standard');
  assert.equal(pubCfg.body.mapConfig.defaultZoom, 14);
});

function encodeFakeJwt(payloadObj: Record<string, unknown>): string {
  const hdr = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const pld = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  return `${hdr}.${pld}.fakesignature123`;
}

test('Supabase key sanitizer rejects publishable, CLI, anon, and wrong-project keys and picks valid secret', () => {
  const prevUrl = process.env.SUPABASE_URL;
  const prevSec = process.env.SUPABASE_SECRET_KEY;
  const prevSvc = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const prevPub = process.env.SUPABASE_PUBLISHABLE_KEY;

  try {
    assert.equal(extractSupabaseProjectRef('https://abcd1234.supabase.co/'), 'abcd1234');

    const anonJwt = encodeFakeJwt({ iss: 'supabase', ref: 'abcd1234', role: 'anon' });
    const otherProjJwt = encodeFakeJwt({ iss: 'supabase', ref: 'otherproj', role: 'service_role' });
    const validSvcJwt = encodeFakeJwt({ iss: 'supabase', ref: 'abcd1234', role: 'service_role' });

    assert.equal(
      inspectSupabaseSecretCandidate('SUPABASE_SECRET_KEY', 'sb_publishable_abc', 'abcd1234').info.format,
      'sb_publishable_WRONG'
    );
    assert.equal(
      inspectSupabaseSecretCandidate('SUPABASE_SECRET_KEY', 'sbp_cli_token_123', 'abcd1234').info.format,
      'sbp_cli_token_WRONG'
    );
    assert.equal(
      inspectSupabaseSecretCandidate('SUPABASE_SECRET_KEY', anonJwt, 'abcd1234').info.format,
      'jwt_anon_WRONG'
    );
    assert.equal(
      inspectSupabaseSecretCandidate('SUPABASE_SECRET_KEY', otherProjJwt, 'abcd1234').info.format,
      'jwt_project_mismatch'
    );
    assert.equal(
      inspectSupabaseSecretCandidate('SUPABASE_SERVICE_ROLE_KEY', `"${validSvcJwt}\\n"`, 'abcd1234').info.usable,
      true
    );
    assert.equal(
      inspectSupabaseSecretCandidate('SUPABASE_SECRET_KEY', '  "Bearer sb_secret_test123\\n"  ', 'abcd1234').info.usable,
      true
    );

    // If SUPABASE_SECRET_KEY holds a wrong-project JWT or CLI token while SUPABASE_SERVICE_ROLE_KEY is valid,
    // getSupabaseSecretKey automatically skips the bad one and picks SUPABASE_SERVICE_ROLE_KEY!
    resetSupabaseAdminKeyCache();
    process.env.SUPABASE_URL = ' "https://abcd1234.supabase.co/" ';
    process.env.SUPABASE_SECRET_KEY = otherProjJwt;
    process.env.SUPABASE_SERVICE_ROLE_KEY = `"${validSvcJwt}\\n"`;
    process.env.SUPABASE_PUBLISHABLE_KEY = 'sb_secret_accidental_leak_test';

    assert.equal(getSupabaseSecretKey(), validSvcJwt);
    assert.equal(getSupabaseAnonKey(), '');

    // If only an anon JWT is provided, getSupabaseSecretKey must return empty rather than leaking anon role
    resetSupabaseAdminKeyCache();
    process.env.SUPABASE_SECRET_KEY = anonJwt;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    assert.equal(getSupabaseSecretKey(), '');
  } finally {
    resetSupabaseAdminKeyCache();
    if (prevUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prevUrl;
    if (prevSec === undefined) delete process.env.SUPABASE_SECRET_KEY;
    else process.env.SUPABASE_SECRET_KEY = prevSec;
    if (prevSvc === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSvc;
    if (prevPub === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
    else process.env.SUPABASE_PUBLISHABLE_KEY = prevPub;
  }
});

test('All public SEO, health, config, and catalog HTTP endpoints return valid 200 responses', async () => {
  const routes = [
    '/api/health',
    '/api/config/public',
    '/api/public/marketplace-config',
    '/api/companions',
    '/api/plans',
    '/api/auth/admin-status',
    '/robots.txt',
    '/sitemap.xml',
    '/llms.txt',
  ];

  for (const route of routes) {
    const res = await api(route);
    assert.equal(res.status, 200, `Expected 200 on ${route}, got ${res.status}`);
  }

  const sitemapRes = await api('/sitemap.xml');
  const sitemapXml = String(sitemapRes.body.raw || '');
  assert.ok(sitemapXml.includes('/companions'));
  assert.ok(sitemapXml.includes('/lgbtq'));
  assert.ok(sitemapXml.includes('/docs'));
  assert.ok(sitemapXml.includes('/sitemap'));
  assert.ok(sitemapXml.includes('/venues'));
  assert.ok(sitemapXml.includes('/about'));
  assert.ok(sitemapXml.includes('/delete-account'));
  assert.ok(sitemapXml.includes('/terms'));
  assert.ok(sitemapXml.includes('/privacy'));
  assert.ok(sitemapXml.includes('/cancellation-refund-policy'));
  assert.ok(sitemapXml.includes('/disclaimer'));
  assert.ok(sitemapXml.includes('/contact'));
  assert.ok(sitemapXml.includes('/companion-terms'));
  assert.ok(sitemapXml.includes('/blog/hire-a-friend-rent-girlfriend-boyfriend-app-website-india'));

  const llmsRes = await api('/llms.txt');
  const llmsTxt = String(llmsRes.body.raw || '');
  assert.ok(llmsTxt.includes('Rent a Girlfriend'));
  assert.ok(llmsTxt.includes('/lgbtq'));
});

test('Role-scoped companion self-profile and strict admin vs moderator RBAC boundaries work end-to-end', async () => {
  // 1. Companion demo user can fetch & update their linked companion profile
  const compDemo = await api('/api/auth/demo-session', {
    method: 'POST',
    body: { preset: 'companion' },
  });
  assert.equal(compDemo.status, 200);
  const compToken = compDemo.body.session.token as string;
  assert.ok(compToken);

  const myProfileRes = await api('/api/companion/my-profile', { token: compToken });
  assert.equal(myProfileRes.status, 200);
  const compObj = myProfileRes.body.companion as { id: string; hourlyRate: number; acceptingBookings: boolean };
  assert.equal(compObj.id, 'aanya-s');

  const updatedRes = await api('/api/companion/my-profile', {
    method: 'PATCH',
    token: compToken,
    body: { acceptingBookings: false, hourlyRate: compObj.hourlyRate + 50 },
  });
  assert.equal(updatedRes.status, 200);
  const updatedComp = updatedRes.body.companion as { acceptingBookings: boolean; hourlyRate: number };
  assert.equal(updatedComp.acceptingBookings, false);
  assert.equal(updatedComp.hourlyRate, compObj.hourlyRate + 50);

  // Restore original companion profile state cleanly
  await api('/api/companion/my-profile', {
    method: 'PATCH',
    token: compToken,
    body: { acceptingBookings: compObj.acceptingBookings, hourlyRate: compObj.hourlyRate },
  });

  // 2. Customer cannot access companion self-profile
  const custDemo = await api('/api/auth/demo-session', {
    method: 'POST',
    body: { preset: 'customer' },
  });
  const custProfileDenied = await api('/api/companion/my-profile', {
    token: custDemo.body.session.token as string,
  });
  assert.equal(custProfileDenied.status, 403);

  // 3. Admin creates a Moderator -> Moderator can view overview/moderation, but is blocked from Owner-only infra/plans/admin-creation
  const adminLogin = await api('/api/admin/login', {
    method: 'POST',
    body: { passcode: 'TestAdminPass@999' },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.body.session.token as string;

  const modEmail = `mod-${Date.now()}@example.in`;
  const modCreate = await api('/api/admin/users', {
    method: 'POST',
    token: adminToken,
    body: {
      displayName: 'Safety Moderator',
      email: modEmail,
      password: 'ModPassword@123',
      role: 'moderator',
      city: 'Jaipur',
      kycStatus: 'KYC Verified',
    },
  });
  assert.equal(modCreate.status, 201);

  const modLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { identifier: modEmail, password: 'ModPassword@123' },
  });
  assert.equal(modLogin.status, 200);
  const modToken = modLogin.body.session.token as string;

  const modOverview = await api('/api/admin/overview', { token: modToken });
  assert.equal(modOverview.status, 200);

  const modPlansBlocked = await api('/api/admin/plans', {
    method: 'POST',
    token: modToken,
    body: {
      name: 'Sneaky Plan',
      audience: 'customer',
      monthlyPriceInr: 100,
      annualPriceInr: 1000,
      enquiriesLimit: 5,
      features: ['Test feature'],
    },
  });
  assert.equal(modPlansBlocked.status, 403);

  const modCreateAdminBlocked = await api('/api/admin/users', {
    method: 'POST',
    token: modToken,
    body: {
      displayName: 'Rogue Admin',
      email: `rogue-${Date.now()}@example.in`,
      password: 'Password@123',
      role: 'admin',
      city: 'Jaipur',
    },
  });
  assert.equal(modCreateAdminBlocked.status, 403);
});

test('SSR HTML injects route-specific Open Graph, Twitter Card, and Canonical metadata for share previews', async () => {
  const ssrApp = createApp({ enableSsrHtml: true });
  const headers = { host: 'sathisarthi.vercel.app', 'x-forwarded-proto': 'https' };

  const homeRes = await api('/', { app: ssrApp, headers });
  assert.equal(homeRes.status, 200);
  const homeHtml = String(homeRes.body.raw || '');
  assert.ok(homeHtml.includes('prefix="og: https://ogp.me/ns#"'));
  assert.ok(homeHtml.includes('property="og:url" content="https://sathisarthi.vercel.app/"'));
  assert.ok(homeHtml.includes('property="og:image" content="https://sathisarthi.vercel.app/og/home.jpg"'));
  assert.ok(homeHtml.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(homeHtml.includes('name="twitter:image" content="https://sathisarthi.vercel.app/og/home.jpg"'));

  const lgbtqRes = await api('/lgbtq', { app: ssrApp, headers });
  assert.equal(lgbtqRes.status, 200);
  const lgbtqHtml = String(lgbtqRes.body.raw || '');
  assert.ok(lgbtqHtml.includes('property="og:url" content="https://sathisarthi.vercel.app/lgbtq"'));
  assert.ok(lgbtqHtml.includes('property="og:image" content="https://sathisarthi.vercel.app/og/lgbtq.jpg"'));
  assert.ok(lgbtqHtml.includes('LGBTQ+ Safe Circle'));

  const compRes = await api('/companions/aanya-s-jaipur', { app: ssrApp, headers });
  assert.equal(compRes.status, 200);
  const compHtml = String(compRes.body.raw || '');
  assert.ok(compHtml.includes('property="og:type" content="profile"'));
  assert.ok(compHtml.includes('property="og:url" content="https://sathisarthi.vercel.app/companions/aanya-s-jaipur"'));
  assert.ok(compHtml.includes('property="og:image" content="https://sathisarthi.vercel.app/og/companions/aanya-s.jpg"'));
  assert.ok(compHtml.includes('Aanya S.'));

  const riyaRes = await api('/companions/riya-k-mumbai', { app: ssrApp, headers });
  assert.equal(riyaRes.status, 200);
  const riyaHtml = String(riyaRes.body.raw || '');
  assert.ok(riyaHtml.includes('property="og:type" content="profile"'));
  assert.ok(riyaHtml.includes('property="og:image" content="https://sathisarthi.vercel.app/og/companions/riya-lgbtq-bom.jpg"'));
  assert.ok(riyaHtml.includes('Riya K.'));

  const pricingRes = await api('/pricing', { app: ssrApp, headers });
  assert.equal(pricingRes.status, 200);
  assert.ok(String(pricingRes.body.raw || '').includes('content="https://sathisarthi.vercel.app/og/pricing.jpg"'));

  const termsRes = await api('/terms', { app: ssrApp, headers });
  assert.equal(termsRes.status, 200);
  assert.ok(String(termsRes.body.raw || '').includes('content="https://sathisarthi.vercel.app/og/legal.jpg"'));

  // API routes must still return JSON and never be swallowed by SSR HTML
  const healthRes = await api('/api/health', { app: ssrApp, headers });
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.body.ok, true);
});

test('All seeded companions use verified local media, auth/me restores full profile, and companion bookings + chat scoping enforce ownership', async () => {
  // 1. Companion catalog returns all 13 companions with zero legacy Google URLs
  const compList = await api('/api/companions');
  assert.equal(compList.status, 200);
  const items = compList.body.companions as Array<{ id: string; avatar: string; publicSpots: Array<{ image: string }> }>;
  assert.equal(items.length, 13);
  for (const item of items) {
    assert.ok(item.avatar.startsWith('/assets/images/'), `Expected local avatar for ${item.id}, got ${item.avatar}`);
    assert.ok(!item.avatar.includes('lh3.googleusercontent.com'));
    for (const spot of item.publicSpots || []) {
      assert.ok(!String(spot.image || '').includes('lh3.googleusercontent.com'));
    }
  }

  // 2. Register email user, update rich profile, confirm /api/auth/me retains rich fields cleanly
  const email = `fullflow-${Date.now()}@example.in`;
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Naina Kapoor',
      email,
      password: 'Password@2026',
      city: 'Jaipur',
      gender: 'Woman',
      age: 26,
      bio: 'Coffee lover & heritage walks',
      ageConfirmed: true,
      platonicConfirmed: true,
    },
  });
  assert.equal(reg.status, 201);
  const custToken = reg.body.session.token as string;
  assert.ok(custToken);

  const meRes = await api('/api/auth/me', { token: custToken });
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.session.gender, 'Woman');
  assert.equal(meRes.body.session.age, 26);
  assert.equal(meRes.body.session.bio, 'Coffee lover & heritage walks');

  // 3. Phone signup + phone login round-trip
  const randSuffix = String(Math.floor(10000000 + Math.random() * 89999999));
  const rawPhone = `98${randSuffix}`;
  const phoneReg = await api('/api/auth/register', {
    method: 'POST',
    body: {
      name: 'Kabir Phone Test',
      phone: `+91${rawPhone}`,
      password: 'PhonePass@123',
      city: 'Mumbai',
      ageConfirmed: true,
      platonicConfirmed: true,
    },
  });
  assert.equal(phoneReg.status, 201);

  const phoneLogin = await api('/api/auth/login', {
    method: 'POST',
    body: { identifier: rawPhone, password: 'PhonePass@123' },
  });
  assert.equal(phoneLogin.status, 200);
  assert.equal(phoneLogin.body.session.name, 'Kabir Phone Test');

  // 4. Customer cannot read another user's messages or decide incoming companion requests
  const custMessages = await api('/api/messages', { token: custToken });
  assert.equal(custMessages.status, 200);
  assert.equal((custMessages.body.messages as unknown[]).length, 0);

  const deniedIncoming = await api('/api/companion/incoming/req-demo-1/decision', {
    method: 'POST',
    token: custToken,
    body: { status: 'accepted' },
  });
  assert.equal(deniedIncoming.status, 403);

  const deniedPostMsg = await api('/api/messages', {
    method: 'POST',
    token: custToken,
    body: { bookingId: 'STH-JP-8842', text: 'Trying to inject into other user thread' },
  });
  assert.equal(deniedPostMsg.status, 403);

  // 5. Companion host demo receives assigned companion bookings via owned companion profile
  const compDemo = await api('/api/auth/demo-session', {
    method: 'POST',
    body: { preset: 'companion' },
  });
  assert.equal(compDemo.status, 200);
  const compToken = compDemo.body.session.token as string;

  const compBookings = await api('/api/bookings', { token: compToken });
  assert.equal(compBookings.status, 200);
  const bks = compBookings.body.bookings as Array<{ id: string; companionId: string }>;
  assert.ok(bks.some((b) => b.companionId === 'aanya-s'), 'Companion host must see bookings assigned to their companion ID');
});
