import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  decodeJwtParts,
  isJwtClaimsValid,
  resolveJwksUrl,
  verifyJwtSignatureWithJwk,
} from './supabaseAuth';

function toBase64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

test('resolveJwksUrl prefers explicit URL and falls back to project auth well-known endpoint', () => {
  assert.equal(
    resolveJwksUrl('https://proj.supabase.co/', 'https://custom.example/jwks.json'),
    'https://custom.example/jwks.json'
  );
  assert.equal(
    resolveJwksUrl('https://proj.supabase.co/'),
    'https://proj.supabase.co/auth/v1/.well-known/jwks.json'
  );
  assert.equal(resolveJwksUrl('', ''), '');
});

test('decodeJwtParts & verifyJwtSignatureWithJwk verify ES256 Supabase-style tokens', () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const publicJwk = publicKey.export({ format: 'jwk' });

  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'ES256', typ: 'JWT', kid: 'key-1' }));
  const payload = toBase64Url(
    JSON.stringify({
      sub: 'usr-123',
      email: 'admin@sathisarthi.com',
      iss: 'https://wontutqqkrsvtdiyvowq.supabase.co/auth/v1',
      exp: now + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const sig = crypto.sign('sha256', Buffer.from(signingInput, 'utf8'), {
    key: privateKey,
    dsaEncoding: 'ieee-p1363',
  });
  const jwt = `${signingInput}.${toBase64Url(sig)}`;

  const parts = decodeJwtParts(jwt);
  assert.ok(parts);
  assert.equal(parts.header.alg, 'ES256');
  assert.equal(
    isJwtClaimsValid(parts.payload, 'https://wontutqqkrsvtdiyvowq.supabase.co/auth/v1', now),
    true
  );
  assert.equal(
    verifyJwtSignatureWithJwk(parts.signingInput, parts.signature, 'ES256', publicJwk),
    true
  );
  assert.equal(
    verifyJwtSignatureWithJwk(`${parts.signingInput}tamper`, parts.signature, 'ES256', publicJwk),
    false
  );
});

test('isJwtClaimsValid rejects expired tokens and wrong issuers', () => {
  const now = 1700000000;
  assert.equal(
    isJwtClaimsValid(
      { sub: 'u1', exp: now - 10, iss: 'https://wontutqqkrsvtdiyvowq.supabase.co/auth/v1' },
      'https://wontutqqkrsvtdiyvowq.supabase.co/auth/v1',
      now
    ),
    false
  );
  assert.equal(
    isJwtClaimsValid(
      { sub: 'u1', exp: now + 60, iss: 'https://other.supabase.co/auth/v1' },
      'https://wontutqqkrsvtdiyvowq.supabase.co/auth/v1',
      now
    ),
    false
  );
});
