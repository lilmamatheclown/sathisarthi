import crypto from 'node:crypto';

export interface VerifiedJwtIdentity {
  sub: string;
  email?: string;
  phone?: string;
  userMetadata?: Record<string, unknown>;
}

interface JwkWithMeta extends crypto.JsonWebKey {
  kid?: string;
  alg?: string;
  kty?: string;
}

const jwksCache = new Map<string, { keys: JwkWithMeta[]; fetchedAt: number }>();
const JWKS_CACHE_TTL_MS = 15 * 60 * 1000;

export function resolveJwksUrl(supabaseUrl?: string, configuredJwksUrl?: string): string {
  const direct = configuredJwksUrl?.trim() || '';
  if (direct) return direct;
  const base = supabaseUrl?.trim().replace(/\/+$/, '') || '';
  return base ? `${base}/auth/v1/.well-known/jwks.json` : '';
}

function base64UrlDecode(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

export function decodeJwtParts(token: string): {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signingInput: string;
  signature: Buffer;
} | null {
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((p) => !p)) return null;
  try {
    const header = JSON.parse(base64UrlDecode(parts[0]).toString('utf8')) as Record<string, unknown>;
    const payload = JSON.parse(base64UrlDecode(parts[1]).toString('utf8')) as Record<string, unknown>;
    const signature = base64UrlDecode(parts[2]);
    return {
      header,
      payload,
      signingInput: `${parts[0]}.${parts[1]}`,
      signature,
    };
  } catch {
    return null;
  }
}

export function isJwtClaimsValid(
  payload: Record<string, unknown>,
  expectedIssuerPrefix?: string,
  nowSec: number = Math.floor(Date.now() / 1000)
): boolean {
  if (typeof payload.sub !== 'string' || !payload.sub.trim()) return false;
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return false;
  if (typeof payload.nbf === 'number' && payload.nbf > nowSec + 30) return false;
  if (expectedIssuerPrefix) {
    const iss = typeof payload.iss === 'string' ? payload.iss.replace(/\/+$/, '') : '';
    const prefix = expectedIssuerPrefix.replace(/\/+$/, '');
    if (!iss.startsWith(prefix)) return false;
  }
  return true;
}

export function verifyJwtSignatureWithJwk(
  signingInput: string,
  signature: Buffer,
  alg: string,
  jwk: crypto.JsonWebKey
): boolean {
  try {
    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const data = Buffer.from(signingInput, 'utf8');

    if (alg === 'ES256') {
      return crypto.verify('sha256', data, { key: publicKey, dsaEncoding: 'ieee-p1363' }, signature);
    }
    if (alg === 'ES384') {
      return crypto.verify('sha384', data, { key: publicKey, dsaEncoding: 'ieee-p1363' }, signature);
    }
    if (alg === 'RS256') {
      return crypto.verify('sha256', data, publicKey, signature);
    }
    if (alg === 'EdDSA') {
      return crypto.verify(null, data, publicKey, signature);
    }
    return false;
  } catch {
    return false;
  }
}

async function fetchJwksKeys(jwksUrl: string, forceRefresh = false): Promise<JwkWithMeta[]> {
  const cached = jwksCache.get(jwksUrl);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < JWKS_CACHE_TTL_MS) {
    return cached.keys;
  }

  const parsed = new URL(jwksUrl);
  const isLocal = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(isLocal && parsed.protocol === 'http:')) {
    throw new Error('JWKS URL must use HTTPS.');
  }

  const res = await fetch(jwksUrl, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`JWKS fetch failed (${res.status})`);
  }
  const body = (await res.json()) as { keys?: JwkWithMeta[] };
  const keys = Array.isArray(body.keys) ? body.keys : [];
  jwksCache.set(jwksUrl, { keys, fetchedAt: Date.now() });
  return keys;
}

export async function verifySupabaseJwtViaJwks(
  token: string,
  jwksUrl: string,
  expectedIssuer?: string
): Promise<VerifiedJwtIdentity | null> {
  if (!jwksUrl) return null;
  const decoded = decodeJwtParts(token);
  if (!decoded) return null;

  const alg = typeof decoded.header.alg === 'string' ? decoded.header.alg : '';
  if (!['ES256', 'ES384', 'RS256', 'EdDSA'].includes(alg)) {
    return null;
  }

  if (!isJwtClaimsValid(decoded.payload, expectedIssuer)) {
    return null;
  }

  try {
    const kid = typeof decoded.header.kid === 'string' ? decoded.header.kid : undefined;
    let keys = await fetchJwksKeys(jwksUrl, false);
    let candidate = kid ? keys.find((k) => k.kid === kid) : keys[0];

    if (!candidate && kid) {
      keys = await fetchJwksKeys(jwksUrl, true);
      candidate = keys.find((k) => k.kid === kid);
    }
    if (!candidate) return null;

    const ok = verifyJwtSignatureWithJwk(decoded.signingInput, decoded.signature, alg, candidate);
    if (!ok) return null;

    return {
      sub: String(decoded.payload.sub),
      email: typeof decoded.payload.email === 'string' ? decoded.payload.email : undefined,
      phone: typeof decoded.payload.phone === 'string' ? decoded.payload.phone : undefined,
      userMetadata:
        decoded.payload.user_metadata && typeof decoded.payload.user_metadata === 'object'
          ? (decoded.payload.user_metadata as Record<string, unknown>)
          : undefined,
    };
  } catch {
    return null;
  }
}
