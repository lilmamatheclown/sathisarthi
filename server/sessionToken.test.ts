import assert from 'node:assert/strict';
import test from 'node:test';
import { createSignedSessionToken, verifySignedSessionToken } from './sessionToken';

test('createSignedSessionToken and verifySignedSessionToken round-trip valid claims', () => {
  const secret = 'test-session-secret-0123456789abcdef';
  const now = 1_800_000_000_000;
  const token = createSignedSessionToken(
    {
      uid: 'usr-admin-primary',
      role: 'admin',
      name: 'Trust Administrator',
      email: 'admin@sathisarthi.com',
      city: 'Bengaluru',
      exp: now + 60_000,
    },
    secret
  );

  const verified = verifySignedSessionToken(token, secret, now + 5_000);
  assert.ok(verified);
  assert.equal(verified.uid, 'usr-admin-primary');
  assert.equal(verified.role, 'admin');
  assert.equal(verified.email, 'admin@sathisarthi.com');
});

test('verifySignedSessionToken rejects tampered signature, wrong secret, and expired tokens', () => {
  const secret = 'test-session-secret-0123456789abcdef';
  const now = 1_800_000_000_000;
  const token = createSignedSessionToken(
    {
      uid: 'usr-aarav-demo',
      role: 'customer',
      name: 'Aarav S.',
      email: 'aarav.s@example.in',
      city: 'Jaipur',
      exp: now + 10_000,
    },
    secret
  );

  assert.equal(verifySignedSessionToken(token, 'wrong-secret', now), null);
  assert.equal(verifySignedSessionToken(token, secret, now + 15_000), null);

  const parts = token.split('.');
  const forgedPayload = Buffer.from(
    JSON.stringify({ uid: 'usr-admin', role: 'admin', exp: now + 999999 })
  ).toString('base64url');
  assert.equal(verifySignedSessionToken(`${parts[0]}.${forgedPayload}.${parts[2]}`, secret, now), null);
});
