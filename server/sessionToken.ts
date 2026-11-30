import crypto from 'node:crypto';
import { UserRole } from '../src/types/sathi';

export interface SignedSessionClaims {
  uid: string;
  role: UserRole;
  name: string;
  email: string;
  city: string;
  exp: number;
  jti: string;
}

const TOKEN_PREFIX = 's1';

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  return Buffer.from(normalized + '='.repeat(padLen), 'base64').toString('utf8');
}

export function createSignedSessionToken(
  claims: Omit<SignedSessionClaims, 'jti'>,
  secret: string
): string {
  const fullClaims: SignedSessionClaims = {
    ...claims,
    jti: crypto.randomBytes(16).toString('hex'),
  };
  const payloadB64 = toBase64Url(JSON.stringify(fullClaims));
  const sig = crypto.createHmac('sha256', secret).update(payloadB64).digest();
  return `${TOKEN_PREFIX}.${payloadB64}.${toBase64Url(sig)}`;
}

export function verifySignedSessionToken(
  token: string,
  secret: string,
  nowMs: number = Date.now()
): SignedSessionClaims | null {
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) return null;

  const [, payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  try {
    const expectedSig = toBase64Url(
      crypto.createHmac('sha256', secret).update(payloadB64).digest()
    );
    const a = Buffer.from(sigB64);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }

    const parsed = JSON.parse(fromBase64Url(payloadB64)) as SignedSessionClaims;
    if (!parsed.uid || !parsed.role || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.exp <= nowMs) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
