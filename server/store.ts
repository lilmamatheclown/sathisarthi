import crypto from 'node:crypto';
import { createClient, SupabaseClient, User as SupabaseAuthUser } from '@supabase/supabase-js';
import { buildLegalIdentityConfig } from '../shared/legalConfig';
import { INITIAL_SUBSCRIPTION_PLANS } from '../src/data/cmsContent';
import {
  INITIAL_BOOKINGS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_COMPANIONS,
  INITIAL_INCOMING_REQUEST,
  JAIPUR_VENUES,
  STEPWELL_LANDMARK_URL,
} from '../src/data/sathiData';
import { getPublicVenuesForCity } from '../src/data/venuesData';
import { hasBookingOverlap } from '../src/domain/marketplaceRules';
import {
  AdminUserRecord,
  BookingRecord,
  BookingStatus,
  ChatMessage,
  CityHub,
  Companion,
  IncomingCompanionRequest,
  KycStatus,
  PaymentOrderRecord,
  RefundRecord,
  SubscriptionPlan,
  SupportTicketRecord,
  UserGender,
  UserReportRecord,
  UserRole,
} from '../src/types/sathi';
import {
  db,
  hashPassword,
  hashToken,
  isProductionRuntime,
  isSqliteAvailable,
  normalizePhone,
  seedDatabaseIfEmpty,
  verifyPassword,
} from './db';
import { isWhatsAppCloudApiConfigured } from './whatsapp';

import {
  resolveJwksUrl,
  verifySupabaseJwtViaJwks,
} from './supabaseAuth';
import { verifySignedSessionToken } from './sessionToken';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const revokedFallbackTokenHashes = new Set<string>();

export function getSessionSecret(): string {
  const configured = (process.env.SESSION_SECRET || '').trim();
  if (configured) return configured;
  if (isProductionRuntime()) {
    throw new Error('SESSION_SECRET environment variable must be configured in production.');
  }
  return FALLBACK_SESSION_SECRET;
}

function isMissingTableOrColumnError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = String(err.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === '42703' ||
    code === '42501' ||
    code === 'PGRST204' ||
    code === 'PGRST205' ||
    msg.includes('permission denied') ||
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    msg.includes('could not find the table') ||
    msg.includes('could not find the')
  );
}

export interface AuthedUser {
  id: string;
  role: UserRole;
  displayName: string;
  email: string;
  phone: string;
  city: string;
  kycStatus: KycStatus;
  livenessCompleted: boolean;
  planKey: string;
  enquiriesRemaining: number;
  enquiriesTotal: number;
  whatsappOptIn?: boolean;
  whatsappNumber?: string;
  gender?: UserGender;
  age?: number;
  avatar?: string;
  photos?: string[];
  address?: string;
  neighborhood?: string;
  pincode?: string;
  bio?: string;
  profession?: string;
  interests?: string[];
  languages?: string[];
  lookingFor?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  legalName?: string;
  pronouns?: string;
  dob?: string;
  state?: string;
  country?: string;
  restrictedBooking?: boolean;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  isAnonymous?: boolean;
}

function cleanEnvValue(raw: string | undefined): string {
  return String(raw || '')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .replace(/(?:\\r|\\n)+$/gi, '')
    .replace(/^["']+|["']+$/g, '')
    .replace(/^Bearer\s+/i, '')
    .replace(/[\r\n]+/g, '')
    .trim();
}

function isPlaceholderSecret(val: string): boolean {
  const lower = val.toLowerCase();
  return (
    !val ||
    lower.startsWith('your_') ||
    lower.startsWith('replace_with_') ||
    lower.startsWith('<') ||
    lower.includes('placeholder')
  );
}

export function extractSupabaseProjectRef(url: string): string {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.endsWith('.supabase.co')) {
      return host.slice(0, -'.supabase.co'.length);
    }
    return '';
  } catch {
    return '';
  }
}

export interface SafeKeyInspection {
  source: 'SUPABASE_SECRET_KEY' | 'SUPABASE_SERVICE_ROLE_KEY';
  format:
    | 'sb_secret'
    | 'jwt_service_role'
    | 'jwt_anon_WRONG'
    | 'jwt_project_mismatch'
    | 'sb_publishable_WRONG'
    | 'sbp_cli_token_WRONG'
    | 'placeholder'
    | 'unrecognized_format';
  jwtRole?: string;
  jwtRef?: string;
  refMatch?: boolean;
  usable: boolean;
}

export function inspectSupabaseSecretCandidate(
  source: SafeKeyInspection['source'],
  rawValue: string,
  expectedRef: string
): { value: string; info: SafeKeyInspection } {
  const value = cleanEnvValue(rawValue).replace(/\s+/g, '');
  if (!value || isPlaceholderSecret(value)) {
    return { value, info: { source, format: 'placeholder', usable: false } };
  }
  if (value.startsWith('sb_publishable_')) {
    return { value, info: { source, format: 'sb_publishable_WRONG', usable: false } };
  }
  if (value.startsWith('sbp_')) {
    return { value, info: { source, format: 'sbp_cli_token_WRONG', usable: false } };
  }
  if (value.startsWith('sb_secret_')) {
    return { value, info: { source, format: 'sb_secret', usable: true } };
  }

  const parts = value.split('.');
  if (parts.length === 3 && parts.every(Boolean)) {
    try {
      const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
      const payload = JSON.parse(Buffer.from(normalized + pad, 'base64').toString('utf8')) as Record<
        string,
        unknown
      >;
      const jwtRole = typeof payload.role === 'string' ? payload.role : '';
      const jwtRef = typeof payload.ref === 'string' ? payload.ref : '';
      const refMatch = !expectedRef || !jwtRef ? undefined : jwtRef === expectedRef;

      if (jwtRole === 'anon') {
        return {
          value,
          info: { source, format: 'jwt_anon_WRONG', jwtRole, jwtRef, refMatch, usable: false },
        };
      }
      if (refMatch === false) {
        return {
          value,
          info: {
            source,
            format: 'jwt_project_mismatch',
            jwtRole: jwtRole || undefined,
            jwtRef,
            refMatch: false,
            usable: false,
          },
        };
      }
      if (jwtRole === 'service_role') {
        return {
          value,
          info: { source, format: 'jwt_service_role', jwtRole, jwtRef, refMatch, usable: true },
        };
      }
    } catch {
      // fall through to unrecognized_format
    }
  }

  return { value, info: { source, format: 'unrecognized_format', usable: false } };
}

export function getSupabaseUrl(): string {
  return cleanEnvValue(
    process.env.SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.VITE_SUPABASE_URL
  )
    .replace(/\s+/g, '')
    .replace(/\/+$/, '');
}

let verifiedSecretEnvFingerprint = '';
let verifiedWorkingSecretKey = '';
let lastWorkingSource: SafeKeyInspection['source'] | '' = '';

export function resetSupabaseAdminKeyCache(): void {
  verifiedSecretEnvFingerprint = '';
  verifiedWorkingSecretKey = '';
  lastWorkingSource = '';
  supabaseAdminClient = null;
  supabaseAdminCacheKey = '';
}

function getSecretEnvFingerprint(): string {
  return `${getSupabaseUrl()}::${cleanEnvValue(process.env.SUPABASE_SECRET_KEY)}::${cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY)}`;
}

export function getSupabaseSecretCandidates(): { value: string; info: SafeKeyInspection }[] {
  const url = getSupabaseUrl();
  const expectedRef = extractSupabaseProjectRef(url);
  const rawPairs: [SafeKeyInspection['source'], string | undefined][] = [
    ['SUPABASE_SECRET_KEY', process.env.SUPABASE_SECRET_KEY],
    ['SUPABASE_SERVICE_ROLE_KEY', process.env.SUPABASE_SERVICE_ROLE_KEY],
  ];

  const inspected = rawPairs
    .filter(([, raw]) => Boolean(cleanEnvValue(raw)))
    .map(([source, raw]) => inspectSupabaseSecretCandidate(source, raw || '', expectedRef));

  const seen = new Set<string>();
  const deduped = inspected.filter((item) => {
    if (!item.value || seen.has(item.value)) return false;
    seen.add(item.value);
    return true;
  });

  // Sort usable keys first, prioritizing verifiedWorkingSecretKey if env hasn't changed
  const fp = getSecretEnvFingerprint();
  if (verifiedWorkingSecretKey && verifiedSecretEnvFingerprint === fp) {
    deduped.sort((a, b) => {
      if (a.value === verifiedWorkingSecretKey) return -1;
      if (b.value === verifiedWorkingSecretKey) return 1;
      return Number(b.info.usable) - Number(a.info.usable);
    });
  } else {
    deduped.sort((a, b) => Number(b.info.usable) - Number(a.info.usable));
  }

  return deduped;
}

export function getSupabaseSecretKey(): string {
  const candidates = getSupabaseSecretCandidates();
  const preferred = candidates.find((c) => c.info.usable);
  return preferred?.value || '';
}

export function getSupabaseAnonKey(): string {
  const rawCandidates = [
    process.env.SUPABASE_PUBLISHABLE_KEY,
    process.env.SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    process.env.VITE_SUPABASE_ANON_KEY,
  ];
  for (const raw of rawCandidates) {
    const cleaned = cleanEnvValue(raw).replace(/\s+/g, '');
    if (!cleaned || isPlaceholderSecret(cleaned) || cleaned.startsWith('sb_secret_')) continue;
    return cleaned;
  }
  return '';
}

export function getSupabaseJwksUrl(): string {
  return resolveJwksUrl(getSupabaseUrl(), cleanEnvValue(process.env.SUPABASE_JWKS_URL));
}

export function isSupabaseBackendConfigured(): boolean {
  const url = getSupabaseUrl();
  const secret = getSupabaseSecretKey();
  return Boolean(
    url &&
      !isPlaceholderSecret(url) &&
      secret &&
      !secret.startsWith('sb_publishable_') &&
      !isPlaceholderSecret(secret)
  );
}

export function getPublicSupabaseConfig() {
  return {
    supabaseUrl: getSupabaseUrl(),
    supabasePublishableKey: getSupabaseAnonKey(),
  };
}

export function getStorageMode(): 'supabase-postgres' | 'sqlite-local' | 'unconfigured' {
  if (isSupabaseBackendConfigured()) return 'supabase-postgres';
  if (isSqliteAvailable()) return 'sqlite-local';
  return 'unconfigured';
}

export function getEnvStatus() {
  return {
    database: getStorageMode(),
    productionMode: isProductionRuntime(),
    supabaseUrlConfigured: Boolean(getSupabaseUrl()),
    secretKeyConfigured: Boolean(getSupabaseSecretKey()),
    publishableKeyConfigured: Boolean(getSupabaseAnonKey()),
    jwksUrlConfigured: Boolean(getSupabaseJwksUrl()),
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    adminPasscodeConfigured: Boolean(process.env.ADMIN_PASSCODE),
    sessionSecretConfigured: Boolean(process.env.SESSION_SECRET?.trim()),
  };
}

function isSupabaseAuthKeyError(err: { message?: string } | null | undefined): boolean {
  const msg = String(err?.message || '').toLowerCase();
  return (
    msg.includes('unregistered api key') ||
    msg.includes('invalid api key') ||
    msg.includes('no api key found')
  );
}

export async function probeAndSelectWorkingSupabaseAdmin(): Promise<{
  client: SupabaseClient | null;
  activeSource: string;
  urlProjectRef: string;
  candidateResults: {
    source: SafeKeyInspection['source'];
    format: SafeKeyInspection['format'];
    jwtRole?: string;
    jwtRef?: string;
    refMatch?: boolean;
    authResult: string;
  }[];
}> {
  const url = getSupabaseUrl();
  const urlProjectRef = extractSupabaseProjectRef(url);
  const candidates = getSupabaseSecretCandidates();
  const fp = getSecretEnvFingerprint();
  const candidateResults: {
    source: SafeKeyInspection['source'];
    format: SafeKeyInspection['format'];
    jwtRole?: string;
    jwtRef?: string;
    refMatch?: boolean;
    authResult: string;
  }[] = [];

  if (!url || isPlaceholderSecret(url) || candidates.length === 0) {
    return { client: null, activeSource: '', urlProjectRef, candidateResults };
  }

  let selectedClient: SupabaseClient | null = null;
  let activeSource = '';

  for (const cand of candidates) {
    if (cand.info.format === 'sb_publishable_WRONG' || cand.info.format === 'sbp_cli_token_WRONG' || cand.info.format === 'jwt_anon_WRONG' || cand.info.format === 'placeholder') {
      candidateResults.push({
        source: cand.info.source,
        format: cand.info.format,
        jwtRole: cand.info.jwtRole,
        jwtRef: cand.info.jwtRef,
        refMatch: cand.info.refMatch,
        authResult: `skipped_${cand.info.format}`,
      });
      continue;
    }

    const testClient = createClient(url, cand.value, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    try {
      const { error } = await testClient.from('users').select('id').limit(1);
      if (!error || !isSupabaseAuthKeyError(error)) {
        verifiedSecretEnvFingerprint = fp;
        verifiedWorkingSecretKey = cand.value;
        lastWorkingSource = cand.info.source;
        supabaseAdminClient = testClient;
        supabaseAdminCacheKey = `${url}::${cand.value}`;
        selectedClient = testClient;
        activeSource = cand.info.source;
        candidateResults.push({
          source: cand.info.source,
          format: cand.info.format,
          jwtRole: cand.info.jwtRole,
          jwtRef: cand.info.jwtRef,
          refMatch: cand.info.refMatch,
          authResult: error ? `key_accepted_db_notice(${error.code || error.message})` : 'ok',
        });
        break;
      }

      candidateResults.push({
        source: cand.info.source,
        format: cand.info.format,
        jwtRole: cand.info.jwtRole,
        jwtRef: cand.info.jwtRef,
        refMatch: cand.info.refMatch,
        authResult: `rejected(${error.message})`,
      });
    } catch (probeErr) {
      candidateResults.push({
        source: cand.info.source,
        format: cand.info.format,
        jwtRole: cand.info.jwtRole,
        jwtRef: cand.info.jwtRef,
        refMatch: cand.info.refMatch,
        authResult: probeErr instanceof Error ? probeErr.message : 'probe_error',
      });
    }
  }

  return { client: selectedClient, activeSource, urlProjectRef, candidateResults };
}

export async function getRuntimeDiagnostics() {
  const base = getEnvStatus();
  const legalCfg = buildLegalIdentityConfig();
  const candidates = getSupabaseSecretCandidates();
  const secretKeyLooksPublishable = candidates.some(
    (c) => c.info.format === 'sb_publishable_WRONG'
  ) && !candidates.some((c) => c.info.usable);
  const whatsappMode: 'cloud_api' | 'manual_wa_link' = isWhatsAppCloudApiConfigured()
    ? 'cloud_api'
    : 'manual_wa_link';

  if (!isSupabaseBackendConfigured()) {
    const urlProjectRef = extractSupabaseProjectRef(getSupabaseUrl()) || undefined;
    const rejectedKeySummary = candidates
      .filter((c) => !c.info.usable)
      .map((c) => {
        if (c.info.format === 'jwt_anon_WRONG') {
          return `${c.info.source} holds the public ANON JWT (role="anon") — replace it with your Secret Key (sb_secret_... or service_role JWT)`;
        }
        if (c.info.format === 'sb_publishable_WRONG') {
          return `${c.info.source} starts with sb_publishable_ — replace it with your Secret Key (sb_secret_... or service_role JWT)`;
        }
        if (c.info.format === 'jwt_project_mismatch') {
          return `${c.info.source} belongs to project "${c.info.jwtRef}" instead of "${urlProjectRef || 'your Supabase project'}"`;
        }
        if (c.info.format === 'sbp_cli_token_WRONG') {
          return `${c.info.source} holds a Supabase CLI token (sbp_...) instead of your project Secret Key`;
        }
        return `${c.info.source} has invalid/unrecognized secret key format (${c.info.format})`;
      })
      .join(' | ');
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: isSqliteAvailable(),
      schema0005Ready: isSqliteAvailable(),
      schema0006Ready: isSqliteAvailable(),
      whatsappMode,
      supabaseProjectRef: urlProjectRef,
      keyDiagnostics: candidates.map((c) => ({
        source: c.info.source,
        format: c.info.format,
        jwtRole: c.info.jwtRole,
        jwtRef: c.info.jwtRef,
        refMatch: c.info.refMatch,
        authResult: c.info.usable ? 'unchecked' : `skipped_${c.info.format}`,
      })),
      supabaseDiagnostic: rejectedKeySummary
        ? `SUPABASE_AUTH_KEY_INVALID: ${rejectedKeySummary}.`
        : isSqliteAvailable()
          ? 'Using local SQLite storage (development only)'
          : 'Production requires Supabase PostgreSQL (SUPABASE_URL + SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY)',
      legalIdentityConfigured: legalCfg.isConfigured,
      missingLegalFields: legalCfg.missingFields,
    };
  }

  const probe = await probeAndSelectWorkingSupabaseAdmin();
  const sb = probe.client;
  if (!sb) {
    const mismatchMsg = probe.candidateResults
      .map(
        (r) =>
          `${r.source}[${r.format}${r.refMatch === false ? `, jwtRef=${r.jwtRef}!=urlRef=${probe.urlProjectRef}` : ''}]: ${r.authResult}`
      )
      .join(' | ');
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: false,
      schema0005Ready: false,
      schema0006Ready: false,
      whatsappMode,
      supabaseProjectRef: probe.urlProjectRef || undefined,
      keyDiagnostics: probe.candidateResults,
      supabaseDiagnostic:
        mismatchMsg
          ? `SUPABASE_AUTH_KEY_INVALID (${mismatchMsg}). Re-copy your Secret Key (sb_secret_... or service_role JWT) from Supabase Project Settings -> API for project "${probe.urlProjectRef || 'your project'}".`
          : 'SUPABASE_AUTH_KEY_INVALID: No valid Supabase secret key found.',
    };
  }

  try {
    const [usersCheck, adminCheck, sessionsCheck, richProfileCheck, hardeningCheck] = await Promise.all([
      sb.from('users').select('id').limit(1),
      sb.from('admin_credentials').select('id').limit(1),
      sb.from('sessions').select('token_hash').limit(1),
      sb.from('users').select('gender, photos_json, address').limit(1),
      sb.from('payment_orders').select('order_id').limit(1),
    ]);

    const supabaseReachable = !usersCheck.error;
    const schema0002Ready = supabaseReachable && !adminCheck.error && !sessionsCheck.error;
    const schema0005Ready = supabaseReachable && !richProfileCheck.error;
    const schema0006Ready = supabaseReachable && !hardeningCheck.error;
    let supabaseDiagnostic = 'ok';
    if (usersCheck.error) {
      const rawMsg = String(usersCheck.error.message || '');
      if (isSupabaseAuthKeyError(usersCheck.error)) {
        const detail = probe.candidateResults
          .map((r) => `${r.source}[${r.format}]: ${r.authResult}`)
          .join(' | ');
        supabaseDiagnostic = `SUPABASE_AUTH_KEY_INVALID: Supabase rejected ${detail || 'SECRET KEY'}. Ensure the Secret Key (sb_secret_... or service_role JWT) in Vercel matches Supabase Project "${probe.urlProjectRef || ''}" -> Settings -> API Keys without quotes or extra whitespace.`;
      } else {
        supabaseDiagnostic = `${usersCheck.error.code || 'SUPABASE_ERROR'}: ${rawMsg}`;
      }
    } else if (adminCheck.error || sessionsCheck.error) {
      const errObj = adminCheck.error || sessionsCheck.error;
      supabaseDiagnostic = `Migration 0002 / grant pending (${errObj?.code || 'CHECK'}: ${errObj?.message || 'run 0002 SQL migration'})`;
    } else if (richProfileCheck.error) {
      supabaseDiagnostic = `Migration 0005 pending (${richProfileCheck.error.message})`;
    } else if (hardeningCheck.error) {
      supabaseDiagnostic = `Migration 0006 pending (${hardeningCheck.error.message})`;
    }

    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable,
      schema0002Ready,
      schema0005Ready,
      schema0006Ready,
      whatsappMode,
      activeSecretSource: probe.activeSource || lastWorkingSource || undefined,
      supabaseProjectRef: probe.urlProjectRef || undefined,
      keyDiagnostics: probe.candidateResults,
      supabaseDiagnostic,
      legalIdentityConfigured: legalCfg.isConfigured,
      missingLegalFields: legalCfg.missingFields,
    };
  } catch (err) {
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: false,
      schema0005Ready: false,
      schema0006Ready: false,
      whatsappMode,
      supabaseProjectRef: probe.urlProjectRef || undefined,
      keyDiagnostics: probe.candidateResults,
      supabaseDiagnostic: err instanceof Error ? err.message : 'Supabase check failed',
    };
  }
}

let supabaseAdminClient: SupabaseClient | null = null;
let supabaseAdminCacheKey = '';
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabaseSecretKey();
  if (!url || !key || key.startsWith('sb_publishable_')) return null;
  const cacheKey = `${url}::${key}`;
  if (!supabaseAdminClient || supabaseAdminCacheKey !== cacheKey) {
    supabaseAdminClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    supabaseAdminCacheKey = cacheKey;
  }
  return supabaseAdminClient;
}

export function getSupabaseAnon(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function sanitizePublicEmail(emailVal: unknown): string {
  const email = emailVal ? String(emailVal).trim() : '';
  if (!email) return '';
  if (email.endsWith('@anon.sathi.local') || email.endsWith('@phone.sathi.local')) {
    return '';
  }
  return email;
}

function isAnonymousRecord(row: Record<string, unknown>): boolean {
  const email = row.email ? String(row.email).trim().toLowerCase() : '';
  const phone = row.phone ? String(row.phone).trim() : '';
  const id = row.id ? String(row.id) : '';
  if (email.endsWith('@anon.sathi.local') || id.startsWith('usr-anon-')) return true;
  return !email && !phone;
}

function parseStringArray(val: unknown): string[] {
  const parsed = parseJsonField<unknown>(val, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.map((v) => String(v)).filter(Boolean);
}

export function toAuthedUser(row: Record<string, unknown>): AuthedUser {
  const photos = parseStringArray(row.photos_json);
  const avatar = row.avatar ? String(row.avatar) : photos[0] || '';
  const kycRaw = String(row.kyc_status || 'Pending') as KycStatus;
  return {
    id: String(row.id),
    role: row.role as UserRole,
    displayName: String(row.display_name || 'Yaarova Member'),
    email: sanitizePublicEmail(row.email),
    phone: row.phone ? String(row.phone) : '',
    city: String(row.city || 'Jaipur'),
    kycStatus: kycRaw,
    livenessCompleted: Boolean(row.liveness_completed),
    planKey: String(row.active_plan_key || 'customer-free'),
    enquiriesRemaining: Number(row.enquiries_remaining ?? 2),
    enquiriesTotal: Number(row.enquiries_total ?? 2),
    whatsappOptIn:
      row.whatsapp_opt_in === undefined || row.whatsapp_opt_in === null
        ? true
        : Boolean(row.whatsapp_opt_in),
    whatsappNumber: row.whatsapp_number
      ? String(row.whatsapp_number)
      : row.phone
        ? String(row.phone)
        : '',
    gender: (row.gender ? String(row.gender) : '') as UserGender,
    age: row.age !== null && row.age !== undefined && Number(row.age) >= 18 ? Number(row.age) : undefined,
    avatar,
    photos,
    address: row.address ? String(row.address) : '',
    neighborhood: row.neighborhood ? String(row.neighborhood) : '',
    pincode: row.pincode ? String(row.pincode) : '',
    bio: row.bio ? String(row.bio) : '',
    profession: row.profession ? String(row.profession) : '',
    interests: parseStringArray(row.interests_json),
    languages: parseStringArray(row.languages_json),
    lookingFor: row.looking_for ? String(row.looking_for) : '',
    emergencyContactName: row.emergency_contact_name ? String(row.emergency_contact_name) : '',
    emergencyContactPhone: row.emergency_contact_phone ? String(row.emergency_contact_phone) : '',
    legalName: row.legal_name ? String(row.legal_name) : '',
    pronouns: row.pronouns ? String(row.pronouns) : '',
    dob: row.dob ? String(row.dob) : '',
    state: row.state ? String(row.state) : '',
    country: row.country ? String(row.country) : 'India',
    restrictedBooking: Boolean(row.restricted_booking),
    emailVerified:
      row.email_verified === undefined ? undefined : Boolean(row.email_verified),
    phoneVerified:
      row.phone_verified === undefined ? undefined : Boolean(row.phone_verified),
    isAnonymous: isAnonymousRecord(row),
  };
}

function toAdminUserRecord(row: Record<string, unknown>): AdminUserRecord {
  const phone = row.phone ? String(row.phone) : '';
  const photos = parseStringArray(row.photos_json);
  const avatar = row.avatar ? String(row.avatar) : photos[0] || '';
  const kycRaw = String(row.kyc_status || 'Pending') as KycStatus;
  return {
    id: String(row.id),
    role: (row.role as UserRole) || 'customer',
    displayName: String(row.display_name || 'Yaarova Member'),
    email: sanitizePublicEmail(row.email),
    phone,
    city: (String(row.city || 'Jaipur') as CityHub),
    kycStatus: kycRaw,
    livenessCompleted: Boolean(row.liveness_completed),
    planKey: String(row.active_plan_key || 'customer-free'),
    enquiriesRemaining: Number(row.enquiries_remaining ?? 2),
    enquiriesTotal: Number(row.enquiries_total ?? 2),
    whatsappOptIn:
      row.whatsapp_opt_in === undefined || row.whatsapp_opt_in === null
        ? true
        : Boolean(row.whatsapp_opt_in),
    whatsappNumber: row.whatsapp_number ? String(row.whatsapp_number) : phone,
    isAnonymous: isAnonymousRecord(row),
    isDeleted: Boolean(row.is_deleted),
    restrictedBooking: Boolean(row.restricted_booking),
    moderationNote: row.moderation_note ? String(row.moderation_note) : '',
    emailVerified:
      row.email_verified === undefined ? undefined : Boolean(row.email_verified),
    phoneVerified:
      row.phone_verified === undefined ? undefined : Boolean(row.phone_verified),
    gender: (row.gender ? String(row.gender) : '') as UserGender,
    age: row.age !== null && row.age !== undefined && Number(row.age) >= 18 ? Number(row.age) : undefined,
    avatar,
    photos,
    address: row.address ? String(row.address) : '',
    neighborhood: row.neighborhood ? String(row.neighborhood) : '',
    pincode: row.pincode ? String(row.pincode) : '',
    bio: row.bio ? String(row.bio) : '',
    profession: row.profession ? String(row.profession) : '',
    interests: parseStringArray(row.interests_json),
    languages: parseStringArray(row.languages_json),
    lookingFor: row.looking_for ? String(row.looking_for) : '',
    emergencyContactName: row.emergency_contact_name ? String(row.emergency_contact_name) : '',
    emergencyContactPhone: row.emergency_contact_phone ? String(row.emergency_contact_phone) : '',
    legalName: row.legal_name ? String(row.legal_name) : '',
    pronouns: row.pronouns ? String(row.pronouns) : '',
    dob: row.dob ? String(row.dob) : '',
    state: row.state ? String(row.state) : '',
    country: row.country ? String(row.country) : 'India',
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

const SEEDED_COMPANION_BY_ID = new Map(INITIAL_COMPANIONS.map((c) => [c.id, c]));
const SEEDED_BOOKING_AVATAR_BY_ID = new Map(
  INITIAL_BOOKINGS.map((b) => [b.id, b.companionAvatar])
);

function isLegacyGoogleImageUrl(url: unknown): boolean {
  return typeof url === 'string' && url.includes('lh3.googleusercontent.com');
}

function resolveCleanMediaUrl(rawUrl: unknown, fallbackUrl: string, forceSeeded = false): string {
  const s = typeof rawUrl === 'string' ? rawUrl.trim() : '';
  if (!s || forceSeeded || isLegacyGoogleImageUrl(s)) {
    return fallbackUrl;
  }
  return s;
}

function sanitizePublicSpots(rawSpots: unknown, seedComp?: Companion): typeof JAIPUR_VENUES {
  const spots = parseJsonField(rawSpots, seedComp?.publicSpots || JAIPUR_VENUES);
  if (!Array.isArray(spots) || spots.length === 0) return seedComp?.publicSpots || JAIPUR_VENUES;
  return spots.map((spot, idx) => {
    const fallbackImg =
      seedComp?.publicSpots?.[idx]?.image || JAIPUR_VENUES[idx]?.image || JAIPUR_VENUES[0].image;
    return {
      ...spot,
      image: resolveCleanMediaUrl(spot?.image, fallbackImg),
    };
  });
}

function hydrateCompanion(
  row: Record<string, unknown>,
  reviewRows: Record<string, unknown>[],
  usePostgresColumns: boolean
): Companion {
  const id = String(row.id);
  const seedComp = SEEDED_COMPANION_BY_ID.get(id);
  const isDemoRow = Boolean(row.is_demo);
  const cleanAvatar = resolveCleanMediaUrl(
    row.avatar,
    seedComp?.avatar || JAIPUR_VENUES[0].image,
    Boolean(isDemoRow && seedComp)
  );
  return {
    id,
    slug: String(row.slug),
    ownerUserId: row.owner_user_id ? String(row.owner_user_id) : undefined,
    status: row.status as Companion['status'],
    isDemo: isDemoRow,
    isSponsored: Boolean(row.is_sponsored),
    acceptingBookings: Boolean(row.accepting_bookings),
    name: String(row.name),
    age: Number(row.age),
    tagline: String(row.tagline),
    city: row.city as Companion['city'],
    neighborhood: String(row.neighborhood),
    neighborhoodKey: String(row.neighborhood_key),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    hourlyRate: Number(usePostgresColumns ? row.hourly_rate_inr : row.hourly_rate),
    minHours: Number(row.min_hours),
    vettingTier: Number(row.vetting_tier) as Companion['vettingTier'],
    verificationLabel: String(row.verification_label),
    languages: usePostgresColumns
      ? parseJsonField<string[]>(row.languages, ['English', 'Hindi'])
      : parseJsonField<string[]>(row.languages_json, ['English', 'Hindi']),
    bio: String(row.bio),
    extendedBio: String(row.extended_bio),
    interests: parseJsonField<string[]>(row.interests_json, []),
    activities: parseJsonField<string[]>(row.activities_json, []),
    activityCategories: parseJsonField<string[]>(row.activity_categories_json, []),
    preferredVenues: parseJsonField<string[]>(row.preferred_venues_json, []),
    avatar: cleanAvatar,
    avatarAlt:
      isDemoRow && seedComp
        ? seedComp.avatarAlt
        : String(row.avatar_alt || `Portrait of ${String(row.name)}`),
    availableToday: Boolean(row.available_today),
    weekendOnly: Boolean(row.weekend_only),
    memberSince: String(row.member_since || 'Nov 2026'),
    completionRate: String(row.completion_rate || '100%'),
    avgResponse: String(row.avg_response || '~15 Minutes'),
    publicSpots: sanitizePublicSpots(row.public_spots_json, seedComp),
    permittedActivities: parseJsonField(row.permitted_activities_json, []),
    reviews: reviewRows.map((r) => ({
      id: String(r.id),
      author: String(r.author_name || 'Verified Member'),
      initials: String(r.initials || 'VM'),
      rating: Number(r.rating),
      date: String(r.created_at).slice(0, 10),
      comment: String(r.comment),
      activity: String(r.activity_title || 'Platonic Meetup'),
      duration: String(r.duration_label || '2 Hours'),
    })),
    availabilityMatrix: parseJsonField(row.availability_matrix_json, []),
  };
}

function hydrateBooking(row: Record<string, unknown>, usePostgresColumns: boolean): BookingRecord {
  const id = String(row.id);
  const companionId = String(row.companion_id);
  const seededAvatar =
    SEEDED_BOOKING_AVATAR_BY_ID.get(id) ||
    SEEDED_COMPANION_BY_ID.get(companionId)?.avatar ||
    JAIPUR_VENUES[0].image;
  return {
    id,
    customerId: String(row.customer_id),
    companionId,
    companionName: String(row.companion_name || 'Verified Companion'),
    companionRole: String(row.companion_role || 'Social Companion'),
    companionAvatar: resolveCleanMediaUrl(row.companion_avatar, seededAvatar),
    companionRating: Number(row.companion_rating ?? 5.0),
    companionWalks: Number(row.companion_walks ?? 0),
    activityTitle: String(row.activity_title),
    venueName: String(row.venue_name),
    venueArea: String(row.venue_area || ''),
    dateLabel: String(row.date_label),
    timeRange: String(row.time_range),
    durationHours: Number(row.duration_hours),
    escrowAmount: Number(usePostgresColumns ? row.escrow_amount_inr : row.escrow_amount),
    paymentMethod: String(row.payment_method),
    paymentStatus: row.payment_status as BookingRecord['paymentStatus'],
    status: row.status as BookingStatus,
    remainingMinutes: row.remaining_minutes ? Number(row.remaining_minutes) : undefined,
    coordinates: row.coordinates ? String(row.coordinates) : undefined,
    reviewed: Boolean(row.reviewed),
  };
}

function hydratePaymentOrder(row: Record<string, unknown>): PaymentOrderRecord {
  return {
    orderId: String(row.order_id),
    provider: String(row.provider || 'razorpay_sandbox'),
    bookingId: row.booking_id ? String(row.booking_id) : undefined,
    userId: String(row.user_id),
    productType: (row.product_type as PaymentOrderRecord['productType']) || 'physical_meetup',
    planKey: row.plan_key ? String(row.plan_key) : undefined,
    amountInr: Number(row.amount_inr ?? 0),
    currency: String(row.currency || 'INR'),
    status: String(row.status || 'created'),
    providerOrderId: row.provider_order_id ? String(row.provider_order_id) : undefined,
    providerPaymentId: row.provider_payment_id ? String(row.provider_payment_id) : undefined,
    upiRef: row.upi_ref ? String(row.upi_ref) : undefined,
    receiptUrl: row.receipt_url ? String(row.receipt_url) : undefined,
    adminNote: row.admin_note ? String(row.admin_note) : undefined,
    verifiedBy: row.verified_by ? String(row.verified_by) : undefined,
    verifiedAt: row.verified_at ? String(row.verified_at) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function hydrateRefundRecord(row: Record<string, unknown>): RefundRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    bookingId: row.booking_id ? String(row.booking_id) : undefined,
    userId: String(row.user_id),
    amountInr: Number(row.amount_inr ?? 0),
    reason: String(row.reason || ''),
    status: (row.status as RefundRecord['status']) || 'processed',
    providerRefundId: row.provider_refund_id ? String(row.provider_refund_id) : undefined,
    processedBy: row.processed_by ? String(row.processed_by) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function hydrateReportRecord(row: Record<string, unknown>): UserReportRecord {
  return {
    id: String(row.id),
    reporterUserId: String(row.reporter_user_id),
    targetUserId: row.target_user_id ? String(row.target_user_id) : undefined,
    targetCompanionId: row.target_companion_id ? String(row.target_companion_id) : undefined,
    targetMessageId: row.target_message_id ? String(row.target_message_id) : undefined,
    targetType: (row.target_type as UserReportRecord['targetType']) || 'user',
    reason: String(row.reason || ''),
    details: String(row.details || ''),
    evidenceUrl: row.evidence_url ? String(row.evidence_url) : undefined,
    status: (row.status as UserReportRecord['status']) || 'open',
    resolutionNote: row.resolution_note ? String(row.resolution_note) : undefined,
    reviewedBy: row.reviewed_by ? String(row.reviewed_by) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

let seededOnce = false;

function getDemoUsersSeedRows(now: string) {
  return [
    {
      id: 'usr-aarav-demo',
      role: 'customer',
      display_name: 'Aarav S.',
      email: 'aarav.s@example.in',
      phone: '+919800000412',
      password_hash: '',
      city: 'Jaipur',
      kyc_status: 'Pending',
      liveness_completed: false,
      active_plan_key: 'customer-plus',
      enquiries_remaining: 4,
      enquiries_total: 10,
      created_at: now,
    },
    {
      id: 'usr-aanya-demo',
      role: 'companion',
      display_name: 'Aanya S.',
      email: 'aanya.s@example.in',
      phone: '+919800000811',
      password_hash: '',
      city: 'Jaipur',
      kyc_status: 'Pending',
      liveness_completed: false,
      active_plan_key: 'companion-pro',
      enquiries_remaining: 200,
      enquiries_total: 200,
      created_at: now,
    },
  ];
}

export async function ensureStoreSeeded(): Promise<void> {
  if (seededOnce) return;
  let sb = getSupabaseAdmin();
  if (!sb) {
    if (!isSqliteAvailable()) {
      seededOnce = true;
      return;
    }
    seedDatabaseIfEmpty();
    seededOnce = true;
    return;
  }

  try {
    const now = new Date().toISOString();

    // Always ensure demo users exist regardless of companions table state
    let { data: demoExists, error: userErr } = await sb
      .from('users')
      .select('id')
      .eq('id', 'usr-aarav-demo')
      .maybeSingle();

    if (userErr && isSupabaseAuthKeyError(userErr)) {
      const probe = await probeAndSelectWorkingSupabaseAdmin();
      if (probe.client) {
        sb = probe.client;
        const retryRes = await sb
          .from('users')
          .select('id')
          .eq('id', 'usr-aarav-demo')
          .maybeSingle();
        demoExists = retryRes.data;
        userErr = retryRes.error;
      }
    }

    if (userErr) {
      console.warn('[Yaarova Store] Supabase users check notice:', userErr.message);
      return;
    }

    if (!demoExists) {
      const { error: userSeedErr } = await sb
        .from('users')
        .upsert(getDemoUsersSeedRows(now), { onConflict: 'id' });
      if (userSeedErr) {
        console.warn('[Yaarova Store] Demo user seed notice:', userSeedErr.message);
      }
    }

    const { data: existingCompRows, error } = await sb
      .from('companions')
      .select('id, is_demo, avatar');
    if (error) {
      console.warn('[Yaarova Store] Supabase companions seed check skipped:', error.message);
      return;
    }

    const existingMap = new Map(
      (existingCompRows || []).map((r: { id: string; is_demo?: boolean; avatar?: string }) => [r.id, r])
    );
    const missingSeeds = INITIAL_COMPANIONS.filter((c) => !existingMap.has(c.id));

    // Automatically heal legacy/mismatched demo companion avatars & spots in Supabase
    for (const c of INITIAL_COMPANIONS) {
      const existing = existingMap.get(c.id);
      if (
        existing &&
        existing.is_demo !== false &&
        (isLegacyGoogleImageUrl(existing.avatar) || existing.avatar !== c.avatar)
      ) {
        await sb
          .from('companions')
          .update({
            avatar: c.avatar,
            avatar_alt: c.avatarAlt,
            public_spots_json: c.publicSpots,
          })
          .eq('id', c.id);
      }
    }

    if (missingSeeds.length > 0) {
      for (const c of missingSeeds) {
        const coreRow = {
          id: c.id,
          slug: c.slug,
          owner_user_id: c.id === 'aanya-s' ? 'usr-aanya-demo' : null,
          status: 'approved',
          is_demo: true,
          is_sponsored: c.id === 'pooja-r',
          accepting_bookings: true,
          name: c.name,
          age: c.age,
          tagline: c.tagline,
          city: c.city,
          neighborhood: c.neighborhood,
          neighborhood_key: c.neighborhoodKey,
          rating: c.rating,
          review_count: c.reviewCount,
          hourly_rate_inr: c.hourlyRate,
          min_hours: c.minHours,
          vetting_tier: c.vettingTier,
          verification_label: c.verificationLabel,
          languages: c.languages,
          bio: c.bio,
          extended_bio: c.extendedBio,
          created_at: now,
        };

        const fullRow = {
          ...coreRow,
          interests_json: c.interests,
          activities_json: c.activities,
          activity_categories_json: c.activityCategories,
          preferred_venues_json: c.preferredVenues,
          avatar: c.avatar,
          avatar_alt: c.avatarAlt,
          available_today: c.availableToday,
          weekend_only: c.weekendOnly,
          member_since: c.memberSince,
          completion_rate: c.completionRate,
          avg_response: c.avgResponse,
          public_spots_json: c.publicSpots,
          permitted_activities_json: c.permittedActivities,
          availability_matrix_json: c.availabilityMatrix,
        };

        const { error: compErr } = await sb.from('companions').upsert(fullRow, { onConflict: 'id' });
        if (compErr && isMissingTableOrColumnError(compErr)) {
          await sb.from('companions').upsert(coreRow, { onConflict: 'id' });
        }
      }
    }

    if (existingMap.size === 0) {

      await sb.from('saved_profiles').upsert(
        { user_id: 'usr-aarav-demo', companion_id: 'aanya-s', created_at: now },
        { onConflict: 'user_id,companion_id' }
      );

      for (const b of INITIAL_BOOKINGS) {
        const baseFee = Math.max(0, b.escrowAmount - 177);
        const coreBooking = {
          id: b.id,
          customer_id: 'usr-aarav-demo',
          companion_id: b.companionId,
          activity_title: b.activityTitle,
          venue_name: b.venueName,
          date_label: b.dateLabel,
          time_range: b.timeRange,
          duration_hours: Math.round(b.durationHours),
          base_fee_inr: baseFee,
          platform_fee_inr: 150,
          gst_fee_inr: 27,
          escrow_amount_inr: b.escrowAmount,
          payment_method: 'UPI (Sandbox)',
          payment_status: b.status === 'past' ? 'settled' : 'authorized_test',
          status: b.status,
          reviewed: b.reviewed ?? false,
          idempotency_key: `seed-${b.id}`,
          created_at: now,
        };
        const fullBooking = {
          ...coreBooking,
          companion_name: b.companionName,
          companion_role: b.companionRole,
          companion_avatar: b.companionAvatar,
          companion_rating: b.companionRating,
          companion_walks: b.companionWalks,
          venue_area: b.venueArea,
          remaining_minutes: b.remainingMinutes ?? null,
          coordinates: b.coordinates ?? null,
        };
        const { error: bkErr } = await sb.from('bookings').upsert(fullBooking, { onConflict: 'id' });
        if (bkErr && isMissingTableOrColumnError(bkErr)) {
          await sb.from('bookings').upsert(coreBooking, { onConflict: 'id' });
        }
      }

      for (const m of INITIAL_CHAT_MESSAGES) {
        await sb.from('messages').upsert(
          {
            id: m.id,
            booking_id: 'STH-JP-8842',
            sender_user_id: m.sender === 'user' ? 'usr-aarav-demo' : null,
            sender: m.sender,
            text: m.text,
            time_label: m.time,
            status: m.status ?? null,
            landmark_image: m.landmarkImage ?? null,
            landmark_label: m.landmarkLabel ?? null,
            system_title: m.systemTitle ?? null,
            created_at: now,
          },
          { onConflict: 'id' }
        );
      }

      const r = INITIAL_INCOMING_REQUEST;
      await sb.from('incoming_requests').upsert(
        {
          id: r.id,
          client_name: r.clientName,
          client_avatar: r.clientAvatar,
          verification_note: r.verificationNote,
          escrow_amount: r.escrowAmount,
          activity_title: r.activityTitle,
          date_time_label: r.dateTimeLabel,
          duration_label: r.durationLabel,
          venue_name: r.venueName,
          client_note: r.clientNote,
          status: r.status,
        },
        { onConflict: 'id' }
      );
    } else {
      // Heal legacy Google image URLs in seeded bookings, messages & incoming requests
      for (const b of INITIAL_BOOKINGS) {
        await sb
          .from('bookings')
          .update({ companion_avatar: b.companionAvatar })
          .eq('id', b.id)
          .ilike('companion_avatar', '%lh3.googleusercontent.com%');
      }
      for (const m of INITIAL_CHAT_MESSAGES) {
        if (m.landmarkImage) {
          await sb
            .from('messages')
            .update({ landmark_image: m.landmarkImage })
            .eq('id', m.id)
            .ilike('landmark_image', '%lh3.googleusercontent.com%');
        }
      }
      await sb
        .from('incoming_requests')
        .update({ client_avatar: INITIAL_INCOMING_REQUEST.clientAvatar })
        .eq('id', INITIAL_INCOMING_REQUEST.id)
        .ilike('client_avatar', '%lh3.googleusercontent.com%');
    }

    seededOnce = true;
  } catch (err) {
    console.warn('[Yaarova Store] Supabase seed notice:', err);
  }
}

export const store = {
  async verifyAndSyncSupabaseJwt(
    token: string,
    overrides?: { displayName?: string; city?: string }
  ): Promise<AuthedUser | undefined> {
    const sb = getSupabaseAdmin();
    if (!sb) return undefined;

    // 1. Prefer fast local JWKS verification (ES256/RS256) when SUPABASE_JWKS_URL is available
    const jwksUrl = getSupabaseJwksUrl();
    const url = getSupabaseUrl();
    if (jwksUrl && token.includes('.') && token.split('.').length === 3) {
      const expectedIssuer = url ? `${url.replace(/\/+$/, '')}/auth/v1` : undefined;
      const verified = await verifySupabaseJwtViaJwks(token, jwksUrl, expectedIssuer);
      if (verified) {
        const syntheticAuthUser = {
          id: verified.sub,
          email: verified.email,
          phone: verified.phone,
          email_confirmed_at: verified.email ? new Date().toISOString() : undefined,
          phone_confirmed_at: verified.phone ? new Date().toISOString() : undefined,
          user_metadata: verified.userMetadata || {},
        } as unknown as SupabaseAuthUser;
        return this.syncSupabaseAuthUser(syntheticAuthUser, overrides);
      }
    }

    // 2. Fallback to Supabase Auth API (handles HS256 or revoked-token introspection)
    try {
      const { data: authData } = await sb.auth.getUser(token);
      if (authData?.user) {
        return this.syncSupabaseAuthUser(authData.user, overrides);
      }
    } catch {
      return undefined;
    }
    return undefined;
  },

  async getAuthenticatedUser(token: string): Promise<AuthedUser | undefined> {
    const sb = getSupabaseAdmin();
    const tokenHash = hashToken(token);

    if (revokedFallbackTokenHashes.has(tokenHash)) {
      return undefined;
    }

    if (sb) {
      // 1. Check custom Yaarova session token in DB
      const { data: sess, error: sessErr } = await sb
        .from('sessions')
        .select('user_id, role, expires_at')
        .eq('token_hash', tokenHash)
        .maybeSingle();

      if (sess) {
        if (new Date(String(sess.expires_at)).getTime() < Date.now()) {
          await sb.from('sessions').delete().eq('token_hash', tokenHash);
          return undefined;
        }
        const { data: u } = await sb
          .from('users')
          .select('*')
          .eq('id', sess.user_id)
          .eq('is_deleted', false)
          .maybeSingle();
        return u ? toAuthedUser({ ...u, role: sess.role || u.role }) : undefined;
      }

      // 2. Fallback: HMAC-signed stateless token (used safely when migration 0002 sessions table is pending)
      if (token.startsWith('s1.')) {
        const claims = verifySignedSessionToken(token, getSessionSecret());
        if (claims) {
          if (!sessErr) {
            // sessions table exists, so a missing row means logged out / expired unless table just didn't have it
            const { data: u } = await sb
              .from('users')
              .select('*')
              .eq('id', claims.uid)
              .eq('is_deleted', false)
              .maybeSingle();
            if (!u) return undefined;
          } else {
            // sessions table does not exist yet (pre-0002)
            const { data: u } = await sb
              .from('users')
              .select('*')
              .eq('id', claims.uid)
              .eq('is_deleted', false)
              .maybeSingle();
            if (u) return toAuthedUser({ ...u, role: claims.role });
            return {
              id: claims.uid,
              role: claims.role,
              displayName: claims.name,
              email: claims.email,
              phone: '',
              city: claims.city || 'Jaipur',
              kycStatus: 'KYC Verified',
              livenessCompleted: claims.role === 'admin' || claims.role === 'companion',
              planKey: claims.role === 'companion' ? 'companion-pro' : 'customer-plus',
              enquiriesRemaining: claims.role === 'admin' ? 100 : 4,
              enquiriesTotal: claims.role === 'admin' ? 100 : 10,
            };
          }
        }
      }

      // 3. Fallback: verify direct Supabase Auth JWT (via JWKS or Auth API)
      if (!token.startsWith('s1.') && token.includes('.') && token.split('.').length === 3) {
        return this.verifyAndSyncSupabaseJwt(token);
      }
      return undefined;
    }

    if (!isSqliteAvailable()) {
      if (token.startsWith('s1.')) {
        const claims = verifySignedSessionToken(token, getSessionSecret());
        if (claims) {
          return {
            id: claims.uid,
            role: claims.role,
            displayName: claims.name,
            email: claims.email,
            phone: '',
            city: claims.city || 'Jaipur',
            kycStatus: 'KYC Verified',
            livenessCompleted: claims.role === 'admin' || claims.role === 'companion',
            planKey: claims.role === 'companion' ? 'companion-pro' : 'customer-plus',
            enquiriesRemaining: claims.role === 'admin' ? 100 : 4,
            enquiriesTotal: claims.role === 'admin' ? 100 : 10,
          };
        }
      }
      return undefined;
    }

    const row = db
      .prepare(
        `SELECT u.*, s.role AS session_role, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND u.is_deleted = 0`
      )
      .get(tokenHash) as Record<string, unknown> | undefined;

    if (!row) return undefined;
    if (new Date(String(row.expires_at)).getTime() < Date.now()) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
      return undefined;
    }
    return toAuthedUser({ ...row, role: row.session_role || row.role });
  },

  async syncSupabaseAuthUser(
    authUser: SupabaseAuthUser,
    overrides?: { displayName?: string; city?: string }
  ): Promise<AuthedUser> {
    const sb = getSupabaseAdmin();
    if (!sb) {
      throw new Error('Supabase server credentials are not configured.');
    }

    const { data: existingByAuth, error: authLookupErr } = await sb
      .from('users')
      .select('*')
      .eq('auth_user_id', authUser.id)
      .maybeSingle();

    if (existingByAuth) {
      return toAuthedUser(existingByAuth);
    }

    const supports0002UserCols = !isMissingTableOrColumnError(authLookupErr);
    const email = authUser.email ? authUser.email.toLowerCase() : null;
    const phone = authUser.phone ? normalizePhone(authUser.phone) : null;

    if (email) {
      const { data: byEmail } = await sb
        .from('users')
        .select('*')
        .eq('email', email)
        .maybeSingle();
      if (byEmail) {
        if (supports0002UserCols) {
          const { data: updated } = await sb
            .from('users')
            .update({ auth_user_id: authUser.id, email_verified: Boolean(authUser.email_confirmed_at) })
            .eq('id', byEmail.id)
            .select('*')
            .single();
          return toAuthedUser(updated || byEmail);
        }
        return toAuthedUser(byEmail);
      }
    }

    if (phone) {
      const { data: byPhone } = await sb
        .from('users')
        .select('*')
        .eq('phone', phone)
        .maybeSingle();
      if (byPhone) {
        if (supports0002UserCols) {
          const { data: updated } = await sb
            .from('users')
            .update({ auth_user_id: authUser.id, phone_verified: Boolean(authUser.phone_confirmed_at) })
            .eq('id', byPhone.id)
            .select('*')
            .single();
          return toAuthedUser(updated || byPhone);
        }
        return toAuthedUser(byPhone);
      }
    }

    const meta = authUser.user_metadata || {};
    const displayName =
      overrides?.displayName ||
      String(meta.display_name || meta.full_name || (email ? email.split('@')[0] : '') || 'Yaarova Member');
    const city = overrides?.city || String(meta.city || 'Jaipur');
    const id = `usr-${authUser.id.replace(/-/g, '')}`;
    const coreInsert = {
      id,
      role: 'customer',
      display_name: displayName,
      email: email || `${id}@phone.sathi.local`,
      phone: phone || '',
      password_hash: '',
      city,
      kyc_status: 'Pending',
      liveness_completed: false,
      active_plan_key: 'customer-free',
      enquiries_remaining: 2,
      enquiries_total: 2,
      created_at: new Date().toISOString(),
    };

    const payload: Record<string, unknown> = supports0002UserCols
      ? {
          ...coreInsert,
          auth_user_id: authUser.id,
          email,
          phone,
          phone_verified: Boolean(authUser.phone_confirmed_at),
          email_verified: Boolean(authUser.email_confirmed_at),
        }
      : coreInsert;

    const { data: created, error } = await sb
      .from('users')
      .insert(payload)
      .select('*')
      .single();

    if (error) {
      if (isMissingTableOrColumnError(error)) {
        const { data: fallbackCreated, error: fbErr } = await sb
          .from('users')
          .upsert(coreInsert, { onConflict: 'id' })
          .select('*')
          .single();
        if (!fbErr && fallbackCreated) return toAuthedUser(fallbackCreated);
      }
      throw new Error(error.message);
    }
    return toAuthedUser(created);
  },

  async createSession(tokenHash: string, userId: string, role: UserRole, expiresAt: string) {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('sessions').insert({
        token_hash: tokenHash,
        user_id: userId,
        role,
        expires_at: expiresAt,
        created_at: now,
      });
      if (error) {
        if (isMissingTableOrColumnError(error) || error.code === '23503') {
          // Graceful pre-0002 or preview fallback: stateless HMAC signature remains enforced on s1.* token
          console.warn('[Yaarova Store] Using signed stateless session fallback:', error.message);
          return;
        }
        throw new Error(
          `Supabase sessions error (${error.message}). Run supabase/migrations/0002_production_full_schema_and_auth.sql in Supabase SQL Editor.`
        );
      }
      return;
    }
    if (!isSqliteAvailable()) {
      // Signed stateless token fallback when readonly-fallback is active
      return;
    }
    db.prepare(
      'INSERT INTO sessions (token_hash, user_id, role, expires_at, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(tokenHash, userId, role, expiresAt, now);
  },

  async deleteSession(token: string) {
    const tokenHash = hashToken(token);
    revokedFallbackTokenHashes.add(tokenHash);
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('sessions').delete().eq('token_hash', tokenHash);
      return;
    }
    if (!isSqliteAvailable()) return;
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
  },

  async buildSessionPayload(user: AuthedUser, token?: string) {
    const richFields = {
      whatsappOptIn: user.whatsappOptIn ?? true,
      whatsappNumber: user.whatsappNumber ?? user.phone,
      gender: user.gender || '',
      age: user.age,
      avatar: user.avatar || '',
      photos: user.photos || [],
      address: user.address || '',
      neighborhood: user.neighborhood || '',
      pincode: user.pincode || '',
      bio: user.bio || '',
      profession: user.profession || '',
      interests: user.interests || [],
      languages: user.languages || [],
      lookingFor: user.lookingFor || '',
      emergencyContactName: user.emergencyContactName || '',
      emergencyContactPhone: user.emergencyContactPhone || '',
      legalName: user.legalName || '',
      pronouns: user.pronouns || '',
      dob: user.dob || '',
      state: user.state || '',
      country: user.country || 'India',
      restrictedBooking: Boolean(user.restrictedBooking),
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      isAnonymous: Boolean(user.isAnonymous),
      token,
    };

    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data: plan }, { data: savedRows }] = await Promise.all([
        sb.from('subscription_plans').select('name').eq('key', user.planKey).maybeSingle(),
        sb.from('saved_profiles').select('companion_id').eq('user_id', user.id),
      ]);
      return {
        id: user.id,
        signedIn: true,
        role: user.role,
        name: user.displayName,
        phone: user.phone,
        email: user.email,
        city: user.city,
        kycStatus: user.kycStatus,
        planName: plan?.name || 'Yaarova Plus',
        enquiriesRemaining: user.enquiriesRemaining,
        enquiriesTotal: user.enquiriesTotal,
        livenessCompleted: user.livenessCompleted,
        savedCompanionIds: (savedRows || []).map((s) => String(s.companion_id)),
        ...richFields,
      };
    }

    if (!isSqliteAvailable()) {
      return {
        id: user.id,
        signedIn: true,
        role: user.role,
        name: user.displayName,
        phone: user.phone,
        email: user.email,
        city: user.city,
        kycStatus: user.kycStatus,
        planName: 'Yaarova Plus',
        enquiriesRemaining: user.enquiriesRemaining,
        enquiriesTotal: user.enquiriesTotal,
        livenessCompleted: user.livenessCompleted,
        savedCompanionIds: [],
        ...richFields,
      };
    }

    const plan = db
      .prepare('SELECT name FROM subscription_plans WHERE key = ?')
      .get(user.planKey) as { name: string } | undefined;
    const savedRows = db
      .prepare('SELECT companion_id FROM saved_profiles WHERE user_id = ?')
      .all(user.id) as { companion_id: string }[];

    return {
      id: user.id,
      signedIn: true,
      role: user.role,
      name: user.displayName,
      phone: user.phone,
      email: user.email,
      city: user.city,
      kycStatus: user.kycStatus,
      planName: plan?.name || 'Yaarova Plus',
      enquiriesRemaining: user.enquiriesRemaining,
      enquiriesTotal: user.enquiriesTotal,
      livenessCompleted: user.livenessCompleted,
      savedCompanionIds: savedRows.map((s) => s.companion_id),
      ...richFields,
    };
  },

  async getAdminStatus() {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE);
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data, error: credErr }, { count: adminCount, error: usersErr }] = await Promise.all([
        sb.from('admin_credentials').select('id').eq('id', 1).maybeSingle(),
        sb.from('users').select('id', { count: 'exact', head: true }).eq('role', 'admin').eq('is_deleted', false),
      ]);
      if (credErr) {
        throw new Error(`Supabase admin_credentials error: ${credErr.message}`);
      }
      if (usersErr) {
        throw new Error(`Supabase admin user check error: ${usersErr.message}`);
      }
      const dbClaimed = Boolean(data) || (adminCount ?? 0) > 0;
      return {
        adminConfigured: envConfigured || dbClaimed,
        source: envConfigured ? ('env' as const) : dbClaimed ? ('claimed' as const) : ('unclaimed' as const),
        storageReady: true,
      };
    }
    if (!isSqliteAvailable()) {
      throw new Error('STORAGE_UNAVAILABLE');
    }
    const credExists = Boolean(db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get());
    const adminRowCount = (
      db.prepare(`SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_deleted = 0`).get() as {
        count: number;
      }
    ).count;
    const dbClaimed = credExists || adminRowCount > 0;
    return {
      adminConfigured: envConfigured || dbClaimed,
      source: envConfigured ? ('env' as const) : dbClaimed ? ('claimed' as const) : ('unclaimed' as const),
      storageReady: true,
    };
  },

  async claimAdmin(email: string, passHash: string): Promise<AuthedUser> {
    const cleanEmail = email.trim().toLowerCase();
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();

    if (sb) {
      const [{ data: existing, error: lookupError }, { count: existingAdminUsers }] = await Promise.all([
        sb.from('admin_credentials').select('id').eq('id', 1).maybeSingle(),
        sb.from('users').select('id', { count: 'exact', head: true }).eq('role', 'admin').eq('is_deleted', false),
      ]);
      if (lookupError) {
        throw new Error(
          `Supabase table error (${lookupError.message}). Run supabase/migrations/0002_production_full_schema_and_auth.sql in Supabase SQL Editor.`
        );
      }
      if (existing || (existingAdminUsers ?? 0) > 0) throw new Error('ADMIN_ALREADY_CLAIMED');

      const { error: credErr } = await sb.from('admin_credentials').insert({
        id: 1,
        email: cleanEmail,
        password_hash: passHash,
        claimed_at: now,
      });
      if (credErr) throw new Error(credErr.message);

      const { data: existingUser } = await sb
        .from('users')
        .select('*')
        .eq('email', cleanEmail)
        .maybeSingle();

      let adminUserRow: Record<string, unknown> | null = null;
      if (existingUser) {
        const { data: updated, error: updateErr } = await sb
          .from('users')
          .update({
            role: 'admin',
            password_hash: passHash,
            liveness_completed: true,
            enquiries_remaining: 100,
            enquiries_total: 100,
          })
          .eq('id', existingUser.id)
          .select('*')
          .single();
        if (updateErr) throw new Error(updateErr.message);
        adminUserRow = updated;
      } else {
        const { data: upserted, error: upsertErr } = await sb
          .from('users')
          .upsert(
            {
              id: 'usr-admin-primary',
              role: 'admin',
              display_name: 'Trust Administrator',
              email: cleanEmail,
              phone: '',
              password_hash: passHash,
              city: 'Bengaluru',
              kyc_status: 'KYC Verified',
              liveness_completed: true,
              active_plan_key: 'customer-patron',
              enquiries_remaining: 100,
              enquiries_total: 100,
              created_at: now,
            },
            { onConflict: 'id' }
          )
          .select('*')
          .single();
        if (upsertErr) throw new Error(upsertErr.message);
        adminUserRow = upserted;
      }

      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: cleanEmail,
        action: 'ADMIN_CLAIMED',
        target_type: 'admin_credentials',
        target_id: '1',
        reason: 'Initial workspace admin bootstrap claim',
        created_at: now,
      });

      return toAuthedUser(adminUserRow!);
    }

    if (!isSqliteAvailable()) {
      throw new Error('STORAGE_UNAVAILABLE');
    }

    const existing = db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
    const existingAdminUser = db
      .prepare(`SELECT id FROM users WHERE role = 'admin' AND is_deleted = 0 LIMIT 1`)
      .get();
    if (existing || existingAdminUser) throw new Error('ADMIN_ALREADY_CLAIMED');

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(
        'INSERT INTO admin_credentials (id, email, password_hash, claimed_at) VALUES (1, ?, ?, ?)'
      ).run(cleanEmail, passHash, now);

      const existingByEmail = db
        .prepare('SELECT * FROM users WHERE LOWER(email) = ?')
        .get(cleanEmail) as Record<string, unknown> | undefined;

      let adminId = 'usr-admin-primary';
      if (existingByEmail) {
        adminId = String(existingByEmail.id);
        db.prepare(
          `UPDATE users SET role = 'admin', password_hash = ?, liveness_completed = 1, enquiries_remaining = 100, enquiries_total = 100 WHERE id = ?`
        ).run(passHash, adminId);
      } else {
        db.prepare(
          `INSERT OR REPLACE INTO users (
            id, role, display_name, email, phone, password_hash, city,
            kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total, created_at
          ) VALUES ('usr-admin-primary', 'admin', 'Trust Administrator', ?, '+91 080 4122-7788', ?, 'Bengaluru', 'KYC Verified', 1, 'customer-patron', 100, 100, ?)`
        ).run(cleanEmail, passHash, now);
      }

      db.prepare(
        `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
         VALUES (?, ?, 'ADMIN_CLAIMED', 'admin_credentials', '1', 'Initial workspace admin bootstrap claim', ?)`
      ).run(`aud-${Date.now()}`, cleanEmail, now);

      db.exec('COMMIT');
      const finalRow = db.prepare('SELECT * FROM users WHERE id = ?').get(adminId) as Record<string, unknown>;
      return toAuthedUser(finalRow);
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  },

  async verifyAndLoadAdmin(passcode: string, email?: string): Promise<AuthedUser | null> {
    const envPass = process.env.ADMIN_PASSCODE;
    const sb = getSupabaseAdmin();
    const cleanEmail = email?.trim().toLowerCase() || '';

    if (!sb && !isSqliteAvailable()) {
      throw new Error('STORAGE_UNAVAILABLE');
    }

    let claimed: { email: string; password_hash: string } | undefined;

    if (sb) {
      const { data } = await sb
        .from('admin_credentials')
        .select('email, password_hash')
        .eq('id', 1)
        .maybeSingle();
      if (data) claimed = { email: String(data.email), password_hash: String(data.password_hash) };
    } else {
      claimed = db
        .prepare('SELECT email, password_hash FROM admin_credentials WHERE id = 1')
        .get() as { email: string; password_hash: string } | undefined;
    }

    let valid = false;
    const adminEmail = cleanEmail || claimed?.email || 'admin@yaarova.com';

    if (envPass) {
      const a = Buffer.from(passcode);
      const b = Buffer.from(envPass);
      valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    } else if (claimed) {
      const emailOk = !cleanEmail || cleanEmail === claimed.email.toLowerCase();
      valid = emailOk && verifyPassword(passcode, claimed.password_hash);
    }

    // Check promoted admin/moderator with local password hash OR Supabase Auth password
    if (!valid && cleanEmail) {
      const userRow = await this.findUserRowByIdentifier(cleanEmail);
      if (
        userRow &&
        (userRow.role === 'admin' || userRow.role === 'moderator') &&
        userRow.password_hash &&
        verifyPassword(passcode, String(userRow.password_hash))
      ) {
        return toAuthedUser(userRow);
      }

      const sbAnon = getSupabaseAnon();
      if (sb && sbAnon) {
        const { data: authData } = await sbAnon.auth.signInWithPassword({
          email: cleanEmail,
          password: passcode,
        });
        if (authData?.user) {
          const synced = await this.syncSupabaseAuthUser(authData.user);
          if (synced.role === 'admin' || synced.role === 'moderator') {
            return synced;
          }
        }
      }
    }

    if (!valid) return null;

    const now = new Date().toISOString();
    if (sb) {
      const existingByEmail = await this.findUserRowByIdentifier(adminEmail);
      if (existingByEmail) {
        if (existingByEmail.role !== 'admin') {
          const { data: promoted } = await sb
            .from('users')
            .update({ role: 'admin' })
            .eq('id', existingByEmail.id)
            .select('*')
            .single();
          if (promoted) return toAuthedUser(promoted);
        }
        return toAuthedUser(existingByEmail);
      }

      const { data: existingPrimary } = await sb
        .from('users')
        .select('*')
        .eq('id', 'usr-admin-primary')
        .maybeSingle();
      if (existingPrimary) {
        if (cleanEmail && String(existingPrimary.email || '').toLowerCase() !== cleanEmail) {
          const { data: updatedPrimary } = await sb
            .from('users')
            .update({ email: cleanEmail, role: 'admin' })
            .eq('id', 'usr-admin-primary')
            .select('*')
            .single();
          if (updatedPrimary) return toAuthedUser(updatedPrimary);
        }
        return toAuthedUser(existingPrimary);
      }

      const { data: insertedAdmin, error: insErr } = await sb
        .from('users')
        .insert({
          id: 'usr-admin-primary',
          role: 'admin',
          display_name: 'Trust Administrator',
          email: adminEmail,
          phone: '',
          password_hash: claimed?.password_hash || hashPassword(passcode),
          city: 'Bengaluru',
          kyc_status: 'KYC Verified',
          liveness_completed: true,
          active_plan_key: 'customer-patron',
          enquiries_remaining: 100,
          enquiries_total: 100,
          created_at: now,
        })
        .select('*')
        .single();
      if (insErr) {
        // Fallback safely if users insert was blocked in pre-migration or partial Supabase state (only after passcode matched)
        return {
          id: 'usr-admin-primary',
          role: 'admin',
          displayName: 'Trust Administrator',
          email: adminEmail,
          phone: '',
          city: 'Bengaluru',
          kycStatus: 'KYC Verified',
          livenessCompleted: true,
          planKey: 'customer-patron',
          enquiriesRemaining: 100,
          enquiriesTotal: 100,
        };
      }
      return toAuthedUser(insertedAdmin);
    }

    const existingByEmail = db
      .prepare('SELECT * FROM users WHERE LOWER(email) = ?')
      .get(adminEmail) as Record<string, unknown> | undefined;
    if (existingByEmail) {
      if (existingByEmail.role !== 'admin') {
        db.prepare(`UPDATE users SET role = 'admin' WHERE id = ?`).run(String(existingByEmail.id));
        existingByEmail.role = 'admin';
      }
      return toAuthedUser(existingByEmail);
    }

    db.prepare(
      `INSERT OR IGNORE INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total, created_at
      ) VALUES ('usr-admin-primary', 'admin', 'Trust Administrator', ?, '+91 080 4122-7788', ?, 'Bengaluru', 'KYC Verified', 1, 'customer-patron', 100, 100, ?)`
    ).run(adminEmail, claimed?.password_hash || hashPassword(passcode), now);

    const row = db
      .prepare(`SELECT * FROM users WHERE id = 'usr-admin-primary'`)
      .get() as Record<string, unknown>;
    return toAuthedUser(row);
  },

  async getDemoUser(preset: 'customer' | 'companion'): Promise<AuthedUser | null> {
    const targetId = preset === 'companion' ? 'usr-aanya-demo' : 'usr-aarav-demo';
    const fallbackDemo = toAuthedUser(
      getDemoUsersSeedRows(new Date().toISOString()).find((r) => r.id === targetId)!
    );

    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('users')
        .select('*')
        .eq('id', targetId)
        .eq('is_deleted', false)
        .maybeSingle();
      if (data) return toAuthedUser(data);

      // Auto-seed demo user on demand if missing
      const seedRow = getDemoUsersSeedRows(new Date().toISOString()).find((r) => r.id === targetId)!;
      const { data: inserted } = await sb
        .from('users')
        .upsert(seedRow, { onConflict: 'id' })
        .select('*')
        .maybeSingle();
      return inserted ? toAuthedUser(inserted) : fallbackDemo;
    }

    if (!isSqliteAvailable()) return fallbackDemo;
    const row = db
      .prepare('SELECT * FROM users WHERE id = ? AND is_deleted = 0')
      .get(targetId) as Record<string, unknown> | undefined;
    return row ? toAuthedUser(row) : fallbackDemo;
  },

  async findUserRowByIdentifier(identifier: string): Promise<Record<string, unknown> | undefined> {
    const trimmed = identifier.trim();
    const lowerEmail = trimmed.toLowerCase();
    const normalizedPhone = normalizePhone(trimmed);
    const digitsOnly = trimmed.replace(/\D/g, '');
    const last10 = digitsOnly.length >= 10 ? `+91${digitsOnly.slice(-10)}` : '';
    const phoneCandidates = Array.from(
      new Set([normalizedPhone, trimmed, digitsOnly, last10].filter(Boolean))
    );
    const sb = getSupabaseAdmin();

    if (sb) {
      if (trimmed.includes('@')) {
        const { data } = await sb
          .from('users')
          .select('*')
          .ilike('email', lowerEmail)
          .eq('is_deleted', false)
          .limit(1)
          .maybeSingle();
        return data || undefined;
      }
      if (trimmed.startsWith('usr-')) {
        const { data } = await sb
          .from('users')
          .select('*')
          .eq('id', trimmed)
          .eq('is_deleted', false)
          .maybeSingle();
        return data || undefined;
      }
      if (phoneCandidates.length === 0) return undefined;
      const { data } = await sb
        .from('users')
        .select('*')
        .in('phone', phoneCandidates)
        .eq('is_deleted', false)
        .limit(1)
        .maybeSingle();
      return data || undefined;
    }

    if (!isSqliteAvailable()) return undefined;

    const rows = db
      .prepare('SELECT * FROM users WHERE is_deleted = 0')
      .all() as Record<string, unknown>[];
    return rows.find((r) => {
      const rId = String(r.id || '');
      const rEmail = String(r.email || '').toLowerCase();
      const rawPhone = String(r.phone || '');
      const rPhone = normalizePhone(rawPhone);
      return (
        rId === trimmed ||
        (rEmail && rEmail === lowerEmail) ||
        (rPhone && normalizedPhone && rPhone === normalizedPhone) ||
        (rPhone && last10 && rPhone === last10) ||
        (rawPhone && phoneCandidates.includes(rawPhone))
      );
    });
  },

  async registerLocalUser(params: {
    name: string;
    email?: string;
    phone?: string;
    password: string;
    city: string;
    gender?: UserGender;
    age?: number;
    avatar?: string;
    address?: string;
    neighborhood?: string;
    pincode?: string;
    bio?: string;
    whatsappOptIn?: boolean;
    whatsappNumber?: string;
  }): Promise<{ user?: AuthedUser; conflict?: string }> {
    const cleanEmail = params.email?.trim().toLowerCase() || '';
    const cleanPhone = params.phone ? normalizePhone(params.phone) : '';
    const waNumber = params.whatsappNumber
      ? normalizePhone(params.whatsappNumber)
      : cleanPhone;
    const waOptIn = params.whatsappOptIn ?? Boolean(waNumber);
    const cleanAvatar = params.avatar?.trim() || '';
    const initialPhotos = cleanAvatar ? [cleanAvatar] : [];
    const passHash = hashPassword(params.password);
    const now = new Date().toISOString();
    const userId = `usr-${crypto.randomBytes(6).toString('hex')}`;
    const sb = getSupabaseAdmin();

    if (!sb && !isSqliteAvailable()) {
      throw new Error('STORAGE_UNAVAILABLE');
    }

    if (sb) {
      if (cleanEmail) {
        const { data: ex } = await sb
          .from('users')
          .select('id')
          .ilike('email', cleanEmail)
          .eq('is_deleted', false)
          .maybeSingle();
        if (ex) return { conflict: 'An account with this email already exists.' };
      }
      if (cleanPhone) {
        const { data: ex } = await sb
          .from('users')
          .select('id')
          .eq('phone', cleanPhone)
          .eq('is_deleted', false)
          .maybeSingle();
        if (ex) return { conflict: 'An account with this mobile number already exists.' };
      }

      const basePayload = {
        id: userId,
        role: 'customer',
        display_name: params.name,
        email: cleanEmail || null,
        phone: cleanPhone || null,
        password_hash: passHash,
        city: params.city,
        kyc_status: 'Pending',
        liveness_completed: false,
        active_plan_key: 'customer-free',
        enquiries_remaining: 2,
        enquiries_total: 2,
        created_at: now,
      };

      const attemptWith0005 = await sb
        .from('users')
        .insert({
          ...basePayload,
          whatsapp_opt_in: waOptIn,
          whatsapp_number: waNumber,
          age_confirmed: true,
          platonic_consent: true,
          gender: params.gender || '',
          age: params.age ?? null,
          avatar: cleanAvatar,
          photos_json: initialPhotos,
          address: params.address?.trim() || '',
          neighborhood: params.neighborhood?.trim() || '',
          pincode: params.pincode?.trim() || '',
          bio: params.bio?.trim() || '',
        })
        .select('*')
        .single();

      if (!attemptWith0005.error) {
        return { user: toAuthedUser(attemptWith0005.data) };
      }
      if (isMissingTableOrColumnError(attemptWith0005.error)) {
        const attempt0003 = await sb
          .from('users')
          .insert({
            ...basePayload,
            whatsapp_opt_in: waOptIn,
            whatsapp_number: waNumber,
            age_confirmed: true,
            platonic_consent: true,
          })
          .select('*')
          .single();
        if (!attempt0003.error) return { user: toAuthedUser(attempt0003.data) };
        const fallbackAttempt = await sb.from('users').insert(basePayload).select('*').single();
        if (fallbackAttempt.error) throw new Error(fallbackAttempt.error.message);
        return { user: toAuthedUser(fallbackAttempt.data) };
      }
      throw new Error(attemptWith0005.error.message);
    }

    if (cleanEmail) {
      const ex = db
        .prepare('SELECT id FROM users WHERE LOWER(email) = ? AND is_deleted = 0')
        .get(cleanEmail);
      if (ex) return { conflict: 'An account with this email already exists.' };
    }
    if (cleanPhone) {
      const existingUsers = db
        .prepare('SELECT id, phone FROM users WHERE is_deleted = 0')
        .all() as { id: string; phone: string }[];
      if (existingUsers.some((u) => normalizePhone(u.phone) === cleanPhone)) {
        return { conflict: 'An account with this mobile number already exists.' };
      }
    }

    const sqliteEmail =
      cleanEmail || `phone-${cleanPhone.replace(/\D/g, '')}-${userId.slice(-4)}@phone.sathi.local`;
    db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total,
        whatsapp_opt_in, whatsapp_number, gender, age, avatar, photos_json,
        address, neighborhood, pincode, bio, created_at
      ) VALUES (?, 'customer', ?, ?, ?, ?, ?, 'Pending', 0, 'customer-free', 2, 2, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      params.name,
      sqliteEmail,
      cleanPhone,
      passHash,
      params.city,
      waOptIn ? 1 : 0,
      waNumber,
      params.gender || '',
      params.age ?? null,
      cleanAvatar,
      JSON.stringify(initialPhotos),
      params.address?.trim() || '',
      params.neighborhood?.trim() || '',
      params.pincode?.trim() || '',
      params.bio?.trim() || '',
      now
    );

    const inserted = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
    return { user: toAuthedUser(inserted) };
  },

  async registerAnonymousVisitor(params: {
    name?: string;
    city: string;
    gender?: UserGender;
    age?: number;
  }): Promise<{ user: AuthedUser }> {
    const tag = crypto.randomBytes(2).toString('hex').toUpperCase();
    const cleanName = params.name?.trim() || `Yaarova Visitor #${tag}`;
    const userId = `usr-anon-${crypto.randomBytes(6).toString('hex')}`;
    const passHash = hashPassword(crypto.randomBytes(18).toString('hex'));
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();

    if (!sb && !isSqliteAvailable()) {
      throw new Error('STORAGE_UNAVAILABLE');
    }

    if (sb) {
      const basePayload = {
        id: userId,
        role: 'customer',
        display_name: cleanName,
        email: null,
        phone: null,
        password_hash: passHash,
        city: params.city,
        kyc_status: 'Pending',
        liveness_completed: false,
        active_plan_key: 'customer-free',
        enquiries_remaining: 2,
        enquiries_total: 2,
        created_at: now,
      };
      const attemptWith0005 = await sb
        .from('users')
        .insert({
          ...basePayload,
          whatsapp_opt_in: false,
          whatsapp_number: '',
          age_confirmed: true,
          platonic_consent: true,
          gender: params.gender || '',
          age: params.age ?? null,
        })
        .select('*')
        .single();

      if (!attemptWith0005.error) {
        return { user: toAuthedUser(attemptWith0005.data) };
      }
      if (isMissingTableOrColumnError(attemptWith0005.error)) {
        const fallbackAttempt = await sb.from('users').insert(basePayload).select('*').single();
        if (fallbackAttempt.error) throw new Error(fallbackAttempt.error.message);
        return { user: toAuthedUser(fallbackAttempt.data) };
      }
      throw new Error(attemptWith0005.error.message);
    }

    const sqliteEmail = `visitor-${userId}@anon.sathi.local`;
    db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total,
        whatsapp_opt_in, whatsapp_number, gender, age, created_at
      ) VALUES (?, 'customer', ?, ?, '', ?, ?, 'Pending', 0, 'customer-free', 2, 2, 0, '', ?, ?, ?)
    `).run(userId, cleanName, sqliteEmail, passHash, params.city, params.gender || '', params.age ?? null, now);

    const inserted = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
    return { user: toAuthedUser(inserted) };
  },

  async updateOwnProfile(
    userId: string,
    payload: {
      displayName: string;
      city: CityHub;
      gender: UserGender;
      age?: number | null;
      avatar: string;
      photos: string[];
      address: string;
      neighborhood: string;
      pincode: string;
      bio: string;
      profession: string;
      interests: string[];
      languages: string[];
      lookingFor: string;
      emergencyContactName: string;
      emergencyContactPhone: string;
      legalName?: string;
      pronouns?: string;
      dob?: string;
      state?: string;
      country?: string;
      whatsappOptIn: boolean;
      whatsappNumber: string;
    }
  ): Promise<AuthedUser | null> {
    const cleanWa = payload.whatsappNumber.trim() ? normalizePhone(payload.whatsappNumber) : '';
    const cleanPhotos = payload.photos.filter(Boolean).slice(0, 6);
    const primaryAvatar = payload.avatar.trim() || cleanPhotos[0] || '';
    const normalizedPhotos =
      primaryAvatar && !cleanPhotos.includes(primaryAvatar)
        ? [primaryAvatar, ...cleanPhotos].slice(0, 6)
        : cleanPhotos;

    const sb = getSupabaseAdmin();
    if (sb) {
      const fullUpdate = {
        display_name: payload.displayName.trim(),
        city: payload.city,
        gender: payload.gender,
        age: payload.age ?? null,
        avatar: primaryAvatar,
        photos_json: normalizedPhotos,
        address: payload.address.trim(),
        neighborhood: payload.neighborhood.trim(),
        pincode: payload.pincode.trim(),
        bio: payload.bio.trim(),
        profession: payload.profession.trim(),
        interests_json: payload.interests,
        languages_json: payload.languages,
        looking_for: payload.lookingFor.trim(),
        emergency_contact_name: payload.emergencyContactName.trim(),
        emergency_contact_phone: payload.emergencyContactPhone.trim(),
        legal_name: payload.legalName?.trim() || '',
        pronouns: payload.pronouns?.trim() || '',
        dob: payload.dob?.trim() || null,
        state: payload.state?.trim() || '',
        country: payload.country?.trim() || 'India',
        whatsapp_opt_in: payload.whatsappOptIn,
        whatsapp_number: cleanWa,
      };
      const attempt = await sb
        .from('users')
        .update(fullUpdate)
        .eq('id', userId)
        .select('*')
        .maybeSingle();
      if (attempt.error) {
        if (isMissingTableOrColumnError(attempt.error)) {
          throw new Error(
            `Run supabase/migrations/0005 and 0006 in Supabase SQL Editor (${attempt.error.message}).`
          );
        }
        throw new Error(attempt.error.message);
      }
      return attempt.data ? toAuthedUser(attempt.data) : null;
    }

    const exists = db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
    if (!exists) return null;

    db.prepare(`
      UPDATE users SET
        display_name = ?, city = ?, gender = ?, age = ?, avatar = ?, photos_json = ?,
        address = ?, neighborhood = ?, pincode = ?, bio = ?, profession = ?,
        interests_json = ?, languages_json = ?, looking_for = ?,
        emergency_contact_name = ?, emergency_contact_phone = ?,
        legal_name = ?, pronouns = ?, dob = ?, state = ?, country = ?,
        whatsapp_opt_in = ?, whatsapp_number = ?
      WHERE id = ?
    `).run(
      payload.displayName.trim(),
      payload.city,
      payload.gender,
      payload.age ?? null,
      primaryAvatar,
      JSON.stringify(normalizedPhotos),
      payload.address.trim(),
      payload.neighborhood.trim(),
      payload.pincode.trim(),
      payload.bio.trim(),
      payload.profession.trim(),
      JSON.stringify(payload.interests),
      JSON.stringify(payload.languages),
      payload.lookingFor.trim(),
      payload.emergencyContactName.trim(),
      payload.emergencyContactPhone.trim(),
      payload.legalName?.trim() || '',
      payload.pronouns?.trim() || '',
      payload.dob?.trim() || '',
      payload.state?.trim() || '',
      payload.country?.trim() || 'India',
      payload.whatsappOptIn ? 1 : 0,
      cleanWa,
      userId
    );
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
    return toAuthedUser(updated);
  },

  async updateOwnCredentials(
    userId: string,
    payload: {
      email?: string;
      phone?: string;
      currentPassword?: string;
      newPassword?: string;
    }
  ): Promise<{ user?: AuthedUser; error?: string; conflict?: string }> {
    const sb = getSupabaseAdmin();
    let existing: Record<string, unknown> | undefined;

    if (sb) {
      const { data } = await sb.from('users').select('*').eq('id', userId).maybeSingle();
      existing = data || undefined;
    } else if (isSqliteAvailable()) {
      existing = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as
        | Record<string, unknown>
        | undefined;
    }

    if (!existing) return { error: 'Account not found.' };

    const isAnon = isAnonymousRecord(existing);
    if (payload.newPassword && !isAnon && existing.password_hash) {
      if (
        !payload.currentPassword ||
        !verifyPassword(payload.currentPassword, String(existing.password_hash))
      ) {
        return { error: 'Current password is incorrect.' };
      }
    }

    const cleanEmail = payload.email !== undefined ? payload.email.trim().toLowerCase() : undefined;
    const cleanPhone =
      payload.phone !== undefined
        ? payload.phone.trim()
          ? normalizePhone(payload.phone)
          : ''
        : undefined;

    if (sb) {
      if (cleanEmail) {
        const { data: conflict } = await sb
          .from('users')
          .select('id')
          .ilike('email', cleanEmail)
          .neq('id', userId)
          .maybeSingle();
        if (conflict) return { conflict: 'Another account already uses this email.' };
      }
      if (cleanPhone) {
        const { data: conflict } = await sb
          .from('users')
          .select('id')
          .eq('phone', cleanPhone)
          .neq('id', userId)
          .maybeSingle();
        if (conflict) return { conflict: 'Another account already uses this mobile number.' };
      }

      const patch: Record<string, unknown> = {};
      if (cleanEmail !== undefined) patch.email = cleanEmail || null;
      if (cleanPhone !== undefined) {
        patch.phone = cleanPhone || null;
        if (cleanPhone && !existing.whatsapp_number) {
          patch.whatsapp_number = cleanPhone;
        }
      }
      if (payload.newPassword && payload.newPassword.length >= 6) {
        patch.password_hash = hashPassword(payload.newPassword);
      }

      if (Object.keys(patch).length > 0) {
        const { data: updated, error } = await sb
          .from('users')
          .update(patch)
          .eq('id', userId)
          .select('*')
          .single();
        if (error) return { error: error.message };
        return { user: toAuthedUser(updated) };
      }
      return { user: toAuthedUser(existing) };
    }

    const sets: string[] = [];
    const vals: string[] = [];
    if (cleanEmail !== undefined) {
      if (cleanEmail) {
        const conflict = db
          .prepare('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?')
          .get(cleanEmail, userId);
        if (conflict) return { conflict: 'Another account already uses this email.' };
        sets.push('email = ?');
        vals.push(cleanEmail);
      } else {
        sets.push('email = ?');
        vals.push(`visitor-${userId}@anon.sathi.local`);
      }
    }
    if (cleanPhone !== undefined) {
      if (cleanPhone) {
        const others = db
          .prepare('SELECT id, phone FROM users WHERE id != ?')
          .all(userId) as { id: string; phone: string }[];
        if (others.some((u) => u.phone && normalizePhone(u.phone) === cleanPhone)) {
          return { conflict: 'Another account already uses this mobile number.' };
        }
      }
      sets.push('phone = ?');
      vals.push(cleanPhone);
      if (cleanPhone && !existing.whatsapp_number) {
        sets.push('whatsapp_number = ?');
        vals.push(cleanPhone);
      }
    }
    if (payload.newPassword && payload.newPassword.length >= 6) {
      sets.push('password_hash = ?');
      vals.push(hashPassword(payload.newPassword));
    }

    if (sets.length > 0) {
      db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...vals, userId);
    }
    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
    return { user: toAuthedUser(updated) };
  },

  async exportUserData(userId: string) {
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data: account }, { data: bookings }] = await Promise.all([
        sb
          .from('users')
          .select('id, role, display_name, email, phone, city, kyc_status, created_at')
          .eq('id', userId)
          .maybeSingle(),
        sb
          .from('bookings')
          .select('id, companion_name, activity_title, venue_name, date_label, status, escrow_amount_inr')
          .eq('customer_id', userId),
      ]);
      return { account, bookings: bookings || [] };
    }

    const account = db
      .prepare('SELECT id, role, display_name, email, phone, city, kyc_status, created_at FROM users WHERE id = ?')
      .get(userId);
    const bookings = db
      .prepare('SELECT id, companion_name, activity_title, venue_name, date_label, status, escrow_amount FROM bookings WHERE customer_id = ?')
      .all(userId);
    return { account, bookings };
  },

  async countApprovedCompanions(): Promise<number> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { count } = await sb
        .from('companions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'approved');
      return count ?? INITIAL_COMPANIONS.length;
    }
    if (!isSqliteAvailable()) return INITIAL_COMPANIONS.length;
    return (
      db.prepare(`SELECT COUNT(*) AS count FROM companions WHERE status = 'approved'`).get() as {
        count: number;
      }
    ).count;
  },

  async getApprovedCompanionSlugs(): Promise<{ slug: string; created_at: string }[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('companions')
        .select('slug, created_at')
        .eq('status', 'approved');
      return (data || []) as { slug: string; created_at: string }[];
    }
    if (!isSqliteAvailable()) {
      const now = new Date().toISOString();
      return INITIAL_COMPANIONS.map((c) => ({ slug: c.slug, created_at: now }));
    }
    return db
      .prepare(`SELECT slug, created_at FROM companions WHERE status = 'approved'`)
      .all() as { slug: string; created_at: string }[];
  },

  async listApprovedCompanions(): Promise<Companion[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ data: compRows }, { data: revRows }] = await Promise.all([
        sb
          .from('companions')
          .select('*')
          .eq('status', 'approved')
          .order('vetting_tier', { ascending: false })
          .order('rating', { ascending: false }),
        sb
          .from('reviews')
          .select('*')
          .eq('boundary_flagged', false)
          .order('created_at', { ascending: false }),
      ]);
      const revMap = new Map<string, Record<string, unknown>[]>();
      for (const r of revRows || []) {
        const cid = String(r.companion_id);
        if (!revMap.has(cid)) revMap.set(cid, []);
        revMap.get(cid)!.push(r);
      }
      if (!compRows || compRows.length === 0) return INITIAL_COMPANIONS;
      return compRows.map((row) =>
        hydrateCompanion(row, revMap.get(String(row.id)) || [], true)
      );
    }

    if (!isSqliteAvailable()) return INITIAL_COMPANIONS;

    const rows = db
      .prepare(`SELECT * FROM companions WHERE status = 'approved' ORDER BY vetting_tier DESC, rating DESC`)
      .all() as Record<string, unknown>[];
    return rows.map((row) => {
      const revRows = db
        .prepare(
          `SELECT id, author_name, initials, rating, comment, activity_title, duration_label, created_at
           FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC`
        )
        .all(String(row.id)) as Record<string, unknown>[];
      return hydrateCompanion(row, revRows, false);
    });
  },

  async getApprovedCompanionBySlugOrId(slugOrId: string): Promise<Companion | null> {
    const cleanTarget = slugOrId.trim();
    if (!cleanTarget) return null;
    const sb = getSupabaseAdmin();
    if (sb) {
      let { data: row } = await sb
        .from('companions')
        .select('*')
        .eq('status', 'approved')
        .eq('slug', cleanTarget)
        .maybeSingle();
      if (!row) {
        const byId = await sb
          .from('companions')
          .select('*')
          .eq('status', 'approved')
          .eq('id', cleanTarget)
          .maybeSingle();
        row = byId.data;
      }
      if (!row) {
        return INITIAL_COMPANIONS.find((c) => c.slug === cleanTarget || c.id === cleanTarget) || null;
      }
      const { data: revRows } = await sb
        .from('reviews')
        .select('*')
        .eq('companion_id', row.id)
        .eq('boundary_flagged', false)
        .order('created_at', { ascending: false });
      return hydrateCompanion(row, revRows || [], true);
    }

    if (!isSqliteAvailable()) {
      return INITIAL_COMPANIONS.find((c) => c.slug === slugOrId || c.id === slugOrId) || null;
    }

    const row = db
      .prepare(`SELECT * FROM companions WHERE (slug = ? OR id = ?) AND status = 'approved'`)
      .get(slugOrId, slugOrId) as Record<string, unknown> | undefined;
    if (!row) return null;
    const revRows = db
      .prepare(
        `SELECT id, author_name, initials, rating, comment, activity_title, duration_label, created_at
         FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC`
      )
      .all(String(row.id)) as Record<string, unknown>[];
    return hydrateCompanion(row, revRows, false);
  },

  async createCompanionApplication(
    ownerUserId: string,
    d: {
      name: string;
      age: number;
      tagline: string;
      city: string;
      neighborhood: string;
      hourlyRate: number;
      bio: string;
      activities: string[];
      languages: string[];
      availableToday: boolean;
    },
    baseSlug: string
  ): Promise<Companion> {
    const id = `comp-${crypto.randomBytes(5).toString('hex')}`;
    const now = new Date().toISOString();
    const citySpots = getPublicVenuesForCity(d.city as CityHub);
    const preferredVenues = citySpots.map((s) => s.name);
    const defaultAvatar = citySpots[0]?.image || JAIPUR_VENUES[0].image;
    const neighborhoodKey =
      d.neighborhood
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'central-hub';
    const permittedActivities = [
      {
        id: 'act-1',
        title: `${d.activities[0]} Meetup`,
        category: d.activities[0],
        icon: 'coffee',
        badge: 'Verified Public',
        description: d.bio,
        duration: '2 – 3 Hours',
        pace: 'Public Venues Only',
      },
    ];
    const availabilityMatrix = [
      {
        slotLabel: 'Morning (09:30 AM – 12:30 PM)',
        days: [
          { day: 'Fri', dateLabel: 'Dec 05', status: 'available', startTime: '09:30 AM' },
          { day: 'Sat', dateLabel: 'Dec 06', status: 'available', startTime: '09:30 AM' },
          { day: 'Sun', dateLabel: 'Dec 07', status: 'available', startTime: '09:30 AM' },
        ],
      },
    ];

    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: slugExists } = await sb
        .from('companions')
        .select('id')
        .eq('slug', baseSlug)
        .maybeSingle();
      const slug = slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;

      const { data: created, error } = await sb
        .from('companions')
        .insert({
          id,
          slug,
          owner_user_id: ownerUserId,
          status: 'pending_review',
          is_demo: false,
          is_sponsored: false,
          accepting_bookings: true,
          name: d.name,
          age: d.age,
          tagline: d.tagline,
          city: d.city,
          neighborhood: `${d.neighborhood}, ${d.city}`,
          neighborhood_key: neighborhoodKey,
          rating: 5.0,
          review_count: 0,
          hourly_rate_inr: d.hourlyRate,
          min_hours: 2,
          vetting_tier: 2,
          verification_label: 'DigiLocker Pending Review',
          languages: d.languages,
          bio: d.bio,
          extended_bio: d.bio,
          interests_json: d.activities.map((a) => `✨ ${a}`),
          activities_json: d.activities,
          activity_categories_json: d.activities,
          preferred_venues_json: preferredVenues,
          avatar: defaultAvatar,
          avatar_alt: `Verified applicant portrait for ${d.name}`,
          available_today: d.availableToday,
          weekend_only: false,
          member_since: 'Nov 2026',
          completion_rate: 'New Applicant',
          avg_response: '~20 Minutes',
          public_spots_json: citySpots,
          permitted_activities_json: permittedActivities,
          availability_matrix_json: availabilityMatrix,
          created_at: now,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return hydrateCompanion(created, [], true);
    }

    const slugExists = db.prepare('SELECT id FROM companions WHERE slug = ?').get(baseSlug);
    const slug = slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;

    db.prepare(`
      INSERT INTO companions (
        id, slug, owner_user_id, status, is_demo, is_sponsored, accepting_bookings,
        name, age, tagline, city, neighborhood, neighborhood_key, rating, review_count,
        hourly_rate, min_hours, vetting_tier, verification_label, languages_json,
        bio, extended_bio, interests_json, activities_json, activity_categories_json,
        preferred_venues_json, avatar, avatar_alt, available_today, weekend_only,
        member_since, completion_rate, avg_response, public_spots_json,
        permitted_activities_json, availability_matrix_json, created_at
      ) VALUES (?, ?, ?, 'pending_review', 0, 0, 1, ?, ?, ?, ?, ?, ?, 5.0, 0, ?, 2, 2, 'DigiLocker Pending Review', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'Nov 2026', 'New Applicant', '~20 Minutes', ?, ?, ?, ?)
    `).run(
      id,
      slug,
      ownerUserId,
      d.name,
      d.age,
      d.tagline,
      d.city,
      `${d.neighborhood}, ${d.city}`,
      neighborhoodKey,
      d.hourlyRate,
      JSON.stringify(d.languages),
      d.bio,
      d.bio,
      JSON.stringify(d.activities.map((a) => `✨ ${a}`)),
      JSON.stringify(d.activities),
      JSON.stringify(d.activities),
      JSON.stringify(preferredVenues),
      defaultAvatar,
      `Verified applicant portrait for ${d.name}`,
      d.availableToday ? 1 : 0,
      JSON.stringify(citySpots),
      JSON.stringify(permittedActivities),
      JSON.stringify(availabilityMatrix),
      now
    );

    const createdRow = db.prepare('SELECT * FROM companions WHERE id = ?').get(id) as Record<
      string,
      unknown
    >;
    return hydrateCompanion(createdRow, [], false);
  },

  async toggleSavedCompanion(userId: string, compId: string): Promise<string[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: exists } = await sb
        .from('saved_profiles')
        .select('companion_id')
        .eq('user_id', userId)
        .eq('companion_id', compId)
        .maybeSingle();
      if (exists) {
        await sb
          .from('saved_profiles')
          .delete()
          .eq('user_id', userId)
          .eq('companion_id', compId);
      } else {
        await sb.from('saved_profiles').insert({
          user_id: userId,
          companion_id: compId,
          created_at: new Date().toISOString(),
        });
      }
      const { data: allSaved } = await sb
        .from('saved_profiles')
        .select('companion_id')
        .eq('user_id', userId);
      return (allSaved || []).map((r) => String(r.companion_id));
    }

    const exists = db
      .prepare('SELECT companion_id FROM saved_profiles WHERE user_id = ? AND companion_id = ?')
      .get(userId, compId);
    if (exists) {
      db.prepare('DELETE FROM saved_profiles WHERE user_id = ? AND companion_id = ?').run(userId, compId);
    } else {
      db.prepare(
        'INSERT INTO saved_profiles (user_id, companion_id, created_at) VALUES (?, ?, ?)'
      ).run(userId, compId, new Date().toISOString());
    }
    const allSaved = db
      .prepare('SELECT companion_id FROM saved_profiles WHERE user_id = ?')
      .all(userId) as { companion_id: string }[];
    return allSaved.map((r) => r.companion_id);
  },

  async getOwnedCompanionIds(userId: string): Promise<string[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('companions')
        .select('id')
        .eq('owner_user_id', userId);
      return (data || []).map((r) => String(r.id)).filter(Boolean);
    }
    if (!isSqliteAvailable()) return [];
    const rows = db
      .prepare('SELECT id FROM companions WHERE owner_user_id = ?')
      .all(userId) as { id: string }[];
    return rows.map((r) => String(r.id)).filter(Boolean);
  },

  async listBookingsForUser(user: AuthedUser): Promise<BookingRecord[]> {
    const ownedCompIds = await this.getOwnedCompanionIds(user.id);
    const compMatchIds = Array.from(new Set([user.id, ...ownedCompIds])).filter((id) =>
      /^[A-Za-z0-9_-]+$/.test(id)
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      const query = sb.from('bookings').select('*').order('created_at', { ascending: false });
      const { data: rows } =
        user.role === 'admin' || user.role === 'moderator'
          ? await query
          : compMatchIds.length > 0
            ? await query.or(
                `customer_id.eq.${user.id},companion_id.in.(${compMatchIds.join(',')})`
              )
            : await query.eq('customer_id', user.id);
      return (rows || []).map((r) => hydrateBooking(r, true));
    }

    const rows =
      user.role === 'admin' || user.role === 'moderator'
        ? (db.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all() as Record<string, unknown>[])
        : (db
            .prepare(
              `SELECT * FROM bookings WHERE customer_id = ? OR companion_id IN (${compMatchIds
                .map(() => '?')
                .join(',')}) ORDER BY rowid DESC`
            )
            .all(user.id, ...compMatchIds) as Record<string, unknown>[]);
    return rows.map((r) => hydrateBooking(r, false));
  },

  async getBookingByIdempotencyKey(key: string): Promise<{ id: string } | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('bookings')
        .select('id')
        .eq('idempotency_key', key)
        .maybeSingle();
      return data ? { id: String(data.id) } : null;
    }
    const row = db
      .prepare('SELECT id FROM bookings WHERE idempotency_key = ?')
      .get(key) as { id: string } | undefined;
    return row || null;
  },

  async getApprovedCompanionRow(companionId: string): Promise<{
    id: string;
    ownerUserId?: string;
    name: string;
    tagline: string;
    avatar: string;
    city: string;
    neighborhood: string;
    rating: number;
    reviewCount: number;
    hourlyRate: number;
  } | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('companions')
        .select('id, owner_user_id, name, tagline, avatar, city, neighborhood, rating, review_count, hourly_rate_inr')
        .eq('id', companionId)
        .eq('status', 'approved')
        .maybeSingle();
      if (!data) return null;
      return {
        id: String(data.id),
        ownerUserId: data.owner_user_id ? String(data.owner_user_id) : undefined,
        name: String(data.name),
        tagline: String(data.tagline),
        avatar: String(data.avatar),
        city: String(data.city),
        neighborhood: String(data.neighborhood),
        rating: Number(data.rating),
        reviewCount: Number(data.review_count),
        hourlyRate: Number(data.hourly_rate_inr),
      };
    }

    const row = db
      .prepare(`SELECT * FROM companions WHERE id = ? AND status = 'approved'`)
      .get(companionId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      id: String(row.id),
      ownerUserId: row.owner_user_id ? String(row.owner_user_id) : undefined,
      name: String(row.name),
      tagline: String(row.tagline),
      avatar: String(row.avatar),
      city: String(row.city),
      neighborhood: String(row.neighborhood),
      rating: Number(row.rating),
      reviewCount: Number(row.review_count),
      hourlyRate: Number(row.hourly_rate),
    };
  },

  async createBooking(params: {
    bookingId: string;
    customerId: string;
    companion: {
      id: string;
      name: string;
      tagline: string;
      avatar: string;
      neighborhood: string;
      rating: number;
      reviewCount: number;
    };
    activityTitle: string;
    venueName: string;
    dateLabel: string;
    startTime: string;
    durationHours: number;
    quote: { baseFee: number; platformFee: number; gstFee: number; totalEscrow: number };
    paymentMethod: string;
    paymentStatus: BookingRecord['paymentStatus'];
    disclosure: string;
    idempotencyKey?: string;
  }): Promise<{ overlap?: boolean; booking?: BookingRecord }> {
    const now = new Date().toISOString();
    const timeRange = `${params.startTime} (+${params.durationHours} hrs)`;
    const sb = getSupabaseAdmin();

    if (sb) {
      const { data: activeRows } = await sb
        .from('bookings')
        .select('companion_id, date_label, time_range, status')
        .eq('companion_id', params.companion.id);

      const overlap = hasBookingOverlap(
        (activeRows || []).map((b) => ({
          companionId: String(b.companion_id),
          dateLabel: String(b.date_label),
          timeRange: String(b.time_range),
          status: b.status as BookingStatus,
        })),
        {
          companionId: params.companion.id,
          dateLabel: params.dateLabel,
          startTime: params.startTime,
        }
      );

      if (overlap) return { overlap: true };

      const { error } = await sb.from('bookings').insert({
        id: params.bookingId,
        customer_id: params.customerId,
        companion_id: params.companion.id,
        companion_name: params.companion.name,
        companion_role: params.companion.tagline,
        companion_avatar: params.companion.avatar,
        companion_rating: params.companion.rating,
        companion_walks: params.companion.reviewCount,
        activity_title: params.activityTitle,
        venue_name: params.venueName,
        venue_area: params.companion.neighborhood,
        date_label: params.dateLabel,
        time_range: timeRange,
        duration_hours: Math.round(params.durationHours),
        base_fee_inr: params.quote.baseFee,
        platform_fee_inr: params.quote.platformFee,
        gst_fee_inr: params.quote.gstFee,
        escrow_amount_inr: params.quote.totalEscrow,
        payment_method: params.paymentMethod,
        payment_status: params.paymentStatus,
        status: 'upcoming',
        remaining_minutes: null,
        coordinates: null,
        reviewed: false,
        idempotency_key: params.idempotencyKey || `${params.bookingId}-${Date.now()}`,
        created_at: now,
      });
      if (error) throw new Error(error.message);

      await sb.from('booking_events').insert({
        id: `bev-${Date.now()}`,
        booking_id: params.bookingId,
        actor_user_id: params.customerId,
        event_type: 'BOOKING_CREATED',
        note: params.disclosure,
        created_at: now,
      });

      const { data: u } = await sb
        .from('users')
        .select('enquiries_remaining')
        .eq('id', params.customerId)
        .maybeSingle();
      if (u) {
        await sb
          .from('users')
          .update({ enquiries_remaining: Math.max(0, Number(u.enquiries_remaining) - 1) })
          .eq('id', params.customerId);
      }

      return {
        booking: {
          id: params.bookingId,
          customerId: params.customerId,
          companionId: params.companion.id,
          companionName: params.companion.name,
          companionRole: params.companion.tagline,
          companionAvatar: params.companion.avatar,
          companionRating: params.companion.rating,
          companionWalks: params.companion.reviewCount,
          activityTitle: params.activityTitle,
          venueName: params.venueName,
          venueArea: params.companion.neighborhood,
          dateLabel: params.dateLabel,
          timeRange,
          durationHours: params.durationHours,
          escrowAmount: params.quote.totalEscrow,
          paymentMethod: params.paymentMethod,
          paymentStatus: params.paymentStatus,
          status: 'upcoming',
          reviewed: false,
        },
      };
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      const activeForCompanion = db
        .prepare('SELECT companion_id, date_label, time_range, status FROM bookings WHERE companion_id = ?')
        .all(params.companion.id) as {
        companion_id: string;
        date_label: string;
        time_range: string;
        status: BookingStatus;
      }[];

      const overlap = hasBookingOverlap(
        activeForCompanion.map((b) => ({
          companionId: b.companion_id,
          dateLabel: b.date_label,
          timeRange: b.time_range,
          status: b.status,
        })),
        {
          companionId: params.companion.id,
          dateLabel: params.dateLabel,
          startTime: params.startTime,
        }
      );

      if (overlap) {
        db.exec('ROLLBACK');
        return { overlap: true };
      }

      db.prepare(`
        INSERT INTO bookings (
          id, customer_id, companion_id, companion_name, companion_role, companion_avatar,
          companion_rating, companion_walks, activity_title, venue_name, venue_area,
          date_label, time_range, duration_hours, base_fee, platform_fee, gst_fee,
          escrow_amount, payment_method, payment_status, status, remaining_minutes,
          coordinates, reviewed, idempotency_key, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming', NULL, NULL, 0, ?, ?)
      `).run(
        params.bookingId,
        params.customerId,
        params.companion.id,
        params.companion.name,
        params.companion.tagline,
        params.companion.avatar,
        params.companion.rating,
        params.companion.reviewCount,
        params.activityTitle,
        params.venueName,
        params.companion.neighborhood,
        params.dateLabel,
        timeRange,
        params.durationHours,
        params.quote.baseFee,
        params.quote.platformFee,
        params.quote.gstFee,
        params.quote.totalEscrow,
        params.paymentMethod,
        params.paymentStatus || 'authorized_test',
        params.idempotencyKey || `${params.bookingId}-${Date.now()}`,
        now
      );

      db.prepare(
        `INSERT INTO booking_events (id, booking_id, actor_user_id, event_type, note, created_at)
         VALUES (?, ?, ?, 'BOOKING_CREATED', ?, ?)`
      ).run(`bev-${Date.now()}`, params.bookingId, params.customerId, params.disclosure, now);

      db.prepare(
        `UPDATE users SET enquiries_remaining = MAX(0, enquiries_remaining - 1) WHERE id = ?`
      ).run(params.customerId);

      db.exec('COMMIT');
      return {
        booking: {
          id: params.bookingId,
          customerId: params.customerId,
          companionId: params.companion.id,
          companionName: params.companion.name,
          companionRole: params.companion.tagline,
          companionAvatar: params.companion.avatar,
          companionRating: params.companion.rating,
          companionWalks: params.companion.reviewCount,
          activityTitle: params.activityTitle,
          venueName: params.venueName,
          venueArea: params.companion.neighborhood,
          dateLabel: params.dateLabel,
          timeRange,
          durationHours: params.durationHours,
          escrowAmount: params.quote.totalEscrow,
          paymentMethod: params.paymentMethod,
          paymentStatus: params.paymentStatus,
          status: 'upcoming',
          reviewed: false,
        },
      };
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  },

  async getBookingRow(bookingId: string): Promise<Record<string, unknown> | undefined> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb.from('bookings').select('*').eq('id', bookingId).maybeSingle();
      return data || undefined;
    }
    return db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) as
      | Record<string, unknown>
      | undefined;
  },

  async updateBookingTransition(
    bookingId: string,
    current: BookingStatus,
    nextStatus: BookingStatus,
    paymentNext: string,
    remainingMinutes: number | null,
    actorId: string
  ) {
    const now = new Date().toISOString();
    const cancelPatch = nextStatus === 'cancelled' ? { cancelled_at: now } : {};
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error: upErr } = await sb
        .from('bookings')
        .update({
          status: nextStatus,
          payment_status: paymentNext,
          remaining_minutes: remainingMinutes,
          ...cancelPatch,
        })
        .eq('id', bookingId);
      if (upErr && isMissingTableOrColumnError(upErr)) {
        await sb
          .from('bookings')
          .update({
            status: nextStatus,
            payment_status: paymentNext,
            remaining_minutes: remainingMinutes,
          })
          .eq('id', bookingId);
      }
      await sb.from('booking_events').insert({
        id: `bev-${Date.now()}`,
        booking_id: bookingId,
        actor_user_id: actorId,
        event_type: `STATUS_${nextStatus.toUpperCase()}`,
        note: `Transitioned from ${current} to ${nextStatus}`,
        created_at: now,
      });
      return;
    }

    db.prepare(
      'UPDATE bookings SET status = ?, payment_status = ?, remaining_minutes = ?, cancelled_at = COALESCE(cancelled_at, ?) WHERE id = ?'
    ).run(
      nextStatus,
      paymentNext,
      remainingMinutes,
      nextStatus === 'cancelled' ? now : null,
      bookingId
    );
    db.prepare(
      `INSERT INTO booking_events (id, booking_id, actor_user_id, event_type, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      `bev-${Date.now()}`,
      bookingId,
      actorId,
      `STATUS_${nextStatus.toUpperCase()}`,
      `Transitioned from ${current} to ${nextStatus}`,
      now
    );
  },

  async listMessages(): Promise<ChatMessage[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('messages')
        .select('*')
        .order('created_at', { ascending: true });
      return (data || []).map((m) => ({
        id: String(m.id),
        bookingId: String(m.booking_id),
        sender: m.sender as ChatMessage['sender'],
        text: String(m.text),
        time: String(m.time_label),
        status: m.status ? (String(m.status) as ChatMessage['status']) : undefined,
        landmarkImage: m.landmark_image
          ? resolveCleanMediaUrl(m.landmark_image, STEPWELL_LANDMARK_URL)
          : undefined,
        landmarkLabel: m.landmark_label ? String(m.landmark_label) : undefined,
        systemTitle: m.system_title ? String(m.system_title) : undefined,
      }));
    }

    const rows = db.prepare('SELECT * FROM messages ORDER BY rowid ASC').all() as Record<
      string,
      unknown
    >[];
    return rows.map((m) => ({
      id: String(m.id),
      bookingId: String(m.booking_id),
      sender: m.sender as ChatMessage['sender'],
      text: String(m.text),
      time: String(m.time_label),
      status: m.status ? (String(m.status) as ChatMessage['status']) : undefined,
      landmarkImage: m.landmark_image
        ? resolveCleanMediaUrl(m.landmark_image, STEPWELL_LANDMARK_URL)
        : undefined,
      landmarkLabel: m.landmark_label ? String(m.landmark_label) : undefined,
      systemTitle: m.system_title ? String(m.system_title) : undefined,
    }));
  },

  async createMessage(bookingId: string, userId: string, text: string): Promise<ChatMessage> {
    const id = `msg-${Date.now()}`;
    const timeLabel = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();

    if (sb) {
      await sb.from('messages').insert({
        id,
        booking_id: bookingId,
        sender_user_id: userId,
        sender: 'user',
        text: text.trim(),
        time_label: timeLabel,
        status: 'sent',
        created_at: now,
      });
    } else {
      db.prepare(`
        INSERT INTO messages (id, booking_id, sender_user_id, sender, text, time_label, status, created_at)
        VALUES (?, ?, ?, 'user', ?, ?, 'sent', ?)
      `).run(id, bookingId, userId, text.trim(), timeLabel, now);
    }

    return {
      id,
      bookingId,
      sender: 'user',
      text: text.trim(),
      time: timeLabel,
      status: 'sent',
    };
  },

  async createReview(params: {
    bookingId: string;
    companionId: string;
    authorUserId: string;
    authorName: string;
    initials: string;
    rating: number;
    tags: string[];
    comment: string;
    activityTitle: string;
    durationLabel: string;
    boundaryFlagged: boolean;
  }): Promise<string> {
    const reviewId = `rev-${Date.now()}`;
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();

    if (sb) {
      const { error } = await sb.from('reviews').insert({
        id: reviewId,
        booking_id: params.bookingId,
        companion_id: params.companionId,
        author_user_id: params.authorUserId,
        author_name: params.authorName,
        initials: params.initials,
        rating: params.rating,
        tags: params.tags,
        comment: params.comment,
        activity_title: params.activityTitle,
        duration_label: params.durationLabel,
        boundary_flagged: params.boundaryFlagged,
        created_at: now,
      });
      if (error) throw new Error('ALREADY_REVIEWED');

      await sb.from('bookings').update({ reviewed: true }).eq('id', params.bookingId);
      const { data: comp } = await sb
        .from('companions')
        .select('review_count')
        .eq('id', params.companionId)
        .maybeSingle();
      if (comp) {
        await sb
          .from('companions')
          .update({ review_count: Number(comp.review_count) + 1 })
          .eq('id', params.companionId);
      }

      if (params.boundaryFlagged) {
        await sb.from('support_tickets').insert({
          id: `#ST-${Math.floor(91000 + Math.random() * 8000)}`,
          user_id: params.authorUserId,
          category: 'Boundary Violation Report',
          booking_ref: params.bookingId,
          description: `Confidential boundary report attached to completed review: ${params.comment}`,
          status: 'in_review',
          created_at: now,
        });
      }
      return reviewId;
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(`
        INSERT INTO reviews (
          id, booking_id, companion_id, author_user_id, author_name, initials,
          rating, tags_json, comment, activity_title, duration_label, boundary_flagged, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        reviewId,
        params.bookingId,
        params.companionId,
        params.authorUserId,
        params.authorName,
        params.initials,
        params.rating,
        JSON.stringify(params.tags),
        params.comment,
        params.activityTitle,
        params.durationLabel,
        params.boundaryFlagged ? 1 : 0,
        now
      );
      db.prepare('UPDATE bookings SET reviewed = 1 WHERE id = ?').run(params.bookingId);
      db.prepare('UPDATE companions SET review_count = review_count + 1 WHERE id = ?').run(
        params.companionId
      );
      if (params.boundaryFlagged) {
        db.prepare(`
          INSERT INTO support_tickets (id, user_id, category, booking_ref, description, status, created_at)
          VALUES (?, ?, 'Boundary Violation Report', ?, ?, 'in_review', ?)
        `).run(
          `#ST-${Math.floor(91000 + Math.random() * 8000)}`,
          params.authorUserId,
          params.bookingId,
          `Confidential boundary report attached to completed review: ${params.comment}`,
          now
        );
      }
      db.exec('COMMIT');
      return reviewId;
    } catch {
      db.exec('ROLLBACK');
      throw new Error('ALREADY_REVIEWED');
    }
  },

  async completeLiveness(userId: string) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb
        .from('users')
        .update({ liveness_completed: true, kyc_status: 'Under Review' })
        .eq('id', userId);
      return;
    }
    if (!isSqliteAvailable()) return;
    db.prepare(`UPDATE users SET liveness_completed = 1, kyc_status = 'Under Review' WHERE id = ?`).run(
      userId
    );
  },

  async getIncomingRequest(): Promise<IncomingCompanionRequest | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: row } = await sb.from('incoming_requests').select('*').limit(1).maybeSingle();
      if (!row) return null;
      return {
        id: String(row.id),
        clientName: String(row.client_name),
        clientAvatar: resolveCleanMediaUrl(
          row.client_avatar,
          INITIAL_INCOMING_REQUEST.clientAvatar
        ),
        verificationNote: String(row.verification_note),
        escrowAmount: Number(row.escrow_amount),
        activityTitle: String(row.activity_title),
        dateTimeLabel: String(row.date_time_label),
        durationLabel: String(row.duration_label),
        venueName: String(row.venue_name),
        clientNote: String(row.client_note),
        status: row.status as IncomingCompanionRequest['status'],
      };
    }

    const row = db.prepare('SELECT * FROM incoming_requests LIMIT 1').get() as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    return {
      id: String(row.id),
      clientName: String(row.client_name),
      clientAvatar: resolveCleanMediaUrl(
        row.client_avatar,
        INITIAL_INCOMING_REQUEST.clientAvatar
      ),
      verificationNote: String(row.verification_note),
      escrowAmount: Number(row.escrow_amount),
      activityTitle: String(row.activity_title),
      dateTimeLabel: String(row.date_time_label),
      durationLabel: String(row.duration_label),
      venueName: String(row.venue_name),
      clientNote: String(row.client_note),
      status: row.status as IncomingCompanionRequest['status'],
    };
  },

  async decideIncomingRequest(id: string, status: IncomingCompanionRequest['status']) {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('incoming_requests').update({ status }).eq('id', id);
      return;
    }
    db.prepare('UPDATE incoming_requests SET status = ? WHERE id = ?').run(status, id);
  },

  async listActivePlans(): Promise<SubscriptionPlan[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('subscription_plans')
        .select('*')
        .eq('active', true)
        .order('sort_order', { ascending: true })
        .order('monthly_price_inr', { ascending: true });
      if (!data || data.length === 0) return INITIAL_SUBSCRIPTION_PLANS;
      return data.map((p) => ({
        key: String(p.key),
        name: String(p.name),
        audience: p.audience as SubscriptionPlan['audience'],
        monthlyPriceInr: Number(p.monthly_price_inr),
        annualPriceInr: Number(p.annual_price_inr),
        badge: String(p.badge),
        highlighted: Boolean(p.highlighted),
        enquiriesLimit: Number(p.enquiries_limit),
        features: parseJsonField<string[]>(p.features_json, []),
        active: Boolean(p.active),
        description: p.description ? String(p.description) : undefined,
        commissionNote: p.commission_note ? String(p.commission_note) : undefined,
        sortOrder: Number(p.sort_order ?? 100),
      }));
    }

    if (!isSqliteAvailable()) return INITIAL_SUBSCRIPTION_PLANS;

    const rows = db
      .prepare('SELECT * FROM subscription_plans WHERE active = 1 ORDER BY COALESCE(sort_order, 100) ASC, monthly_price_inr ASC')
      .all() as Record<string, unknown>[];
    return rows.map((p) => ({
      key: String(p.key),
      name: String(p.name),
      audience: p.audience as SubscriptionPlan['audience'],
      monthlyPriceInr: Number(p.monthly_price_inr),
      annualPriceInr: Number(p.annual_price_inr),
      badge: String(p.badge),
      highlighted: Boolean(p.highlighted),
      enquiriesLimit: Number(p.enquiries_limit),
      features: parseJsonField<string[]>(p.features_json, []),
      active: Boolean(p.active),
      description: p.description ? String(p.description) : undefined,
      commissionNote: p.commission_note ? String(p.commission_note) : undefined,
      sortOrder: Number(p.sort_order ?? 100),
    }));
  },

  async switchUserPlan(
    userId: string,
    planKey: string
  ): Promise<{ planName: string; enquiriesRemaining: number; enquiriesTotal: number } | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: plan } = await sb
        .from('subscription_plans')
        .select('*')
        .eq('key', planKey)
        .eq('active', true)
        .maybeSingle();
      if (!plan) return null;
      const limit = Number(plan.enquiries_limit);
      await sb
        .from('users')
        .update({ active_plan_key: plan.key, enquiries_remaining: limit, enquiries_total: limit })
        .eq('id', userId);
      return { planName: String(plan.name), enquiriesRemaining: limit, enquiriesTotal: limit };
    }

    const plan = db
      .prepare('SELECT * FROM subscription_plans WHERE key = ? AND active = 1')
      .get(planKey) as Record<string, unknown> | undefined;
    if (!plan) return null;
    const limit = Number(plan.enquiries_limit);
    db.prepare(
      'UPDATE users SET active_plan_key = ?, enquiries_remaining = ?, enquiries_total = ? WHERE id = ?'
    ).run(String(plan.key), limit, limit, userId);
    return { planName: String(plan.name), enquiriesRemaining: limit, enquiriesTotal: limit };
  },

  async recordPaymentEvent(
    eventId: string,
    provider: string,
    eventType: string,
    summary: string
  ): Promise<boolean> {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('payment_provider_events').insert({
        event_id: eventId,
        provider,
        event_type: eventType,
        payload_summary: summary,
        processed_at: now,
      });
      return !error;
    }
    try {
      db.prepare(`
        INSERT INTO payment_provider_events (event_id, provider, event_type, payload_summary, processed_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(eventId, provider, eventType, summary, now);
      return true;
    } catch {
      return false;
    }
  },

  async createSupportTicket(params: {
    userId?: string;
    category: string;
    bookingRef?: string;
    description: string;
  }): Promise<SupportTicketRecord> {
    const ticketId = `#ST-${Math.floor(90400 + Math.random() * 900)}`;
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();

    if (sb) {
      await sb.from('support_tickets').insert({
        id: ticketId,
        user_id: params.userId || null,
        category: params.category,
        booking_ref: params.bookingRef || null,
        description: params.description,
        status: 'open',
        created_at: now,
      });
    } else {
      db.prepare(`
        INSERT INTO support_tickets (id, user_id, category, booking_ref, description, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'open', ?)
      `).run(ticketId, params.userId || null, params.category, params.bookingRef || null, params.description, now);
    }

    return {
      id: ticketId,
      category: params.category,
      bookingRef: params.bookingRef,
      description: params.description,
      status: 'open',
      createdAt: now,
    };
  },

  async listAllUsersAdmin(): Promise<AdminUserRecord[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map((row) => toAdminUserRecord(row));
    }
    if (!isSqliteAvailable()) return [];
    const rows = db
      .prepare('SELECT * FROM users ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    return rows.map((row) => toAdminUserRecord(row));
  },

  async createAdminUser(
    params: {
      displayName: string;
      email?: string;
      phone?: string;
      password?: string;
      role: UserRole;
      city: CityHub;
      gender?: UserGender;
      age?: number | null;
      avatar?: string;
      photos?: string[];
      address?: string;
      neighborhood?: string;
      pincode?: string;
      bio?: string;
      profession?: string;
      interests?: string[];
      languages?: string[];
      lookingFor?: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
      legalName?: string;
      pronouns?: string;
      dob?: string;
      state?: string;
      country?: string;
      kycStatus: KycStatus;
      livenessCompleted: boolean;
      planKey: string;
      enquiriesRemaining: number;
      enquiriesTotal: number;
      whatsappOptIn: boolean;
      whatsappNumber?: string;
      isAnonymous?: boolean;
    },
    actorName: string
  ): Promise<{ user?: AdminUserRecord; conflict?: string }> {
    const cleanEmail = params.email?.trim().toLowerCase() || '';
    const cleanPhone = params.phone ? normalizePhone(params.phone) : '';
    const waNumber = params.whatsappNumber
      ? normalizePhone(params.whatsappNumber)
      : cleanPhone;
    const cleanPhotos = (params.photos || []).filter(Boolean).slice(0, 6);
    const primaryAvatar = params.avatar?.trim() || cleanPhotos[0] || '';
    const normalizedPhotos =
      primaryAvatar && !cleanPhotos.includes(primaryAvatar)
        ? [primaryAvatar, ...cleanPhotos].slice(0, 6)
        : cleanPhotos;
    const rawPassword =
      params.password && params.password.length >= 6
        ? params.password
        : crypto.randomBytes(12).toString('hex');
    const passHash = hashPassword(rawPassword);
    const now = new Date().toISOString();
    const userId = params.isAnonymous
      ? `usr-anon-${crypto.randomBytes(6).toString('hex')}`
      : `usr-${crypto.randomBytes(6).toString('hex')}`;
    const sb = getSupabaseAdmin();

    if (sb) {
      if (cleanEmail) {
        const { data: ex } = await sb
          .from('users')
          .select('id')
          .ilike('email', cleanEmail)
          .maybeSingle();
        if (ex) return { conflict: 'A user with this email already exists.' };
      }
      if (cleanPhone) {
        const { data: ex } = await sb
          .from('users')
          .select('id')
          .eq('phone', cleanPhone)
          .maybeSingle();
        if (ex) return { conflict: 'A user with this phone number already exists.' };
      }

      const basePayload = {
        id: userId,
        role: params.role,
        display_name: params.displayName,
        email: cleanEmail || null,
        phone: cleanPhone || null,
        password_hash: passHash,
        city: params.city,
        kyc_status: params.kycStatus,
        liveness_completed: params.livenessCompleted,
        active_plan_key: params.planKey,
        enquiries_remaining: params.enquiriesRemaining,
        enquiries_total: params.enquiriesTotal,
        created_at: now,
      };

      let insertedRow: Record<string, unknown> | null = null;
      const attemptWith0005 = await sb
        .from('users')
        .insert({
          ...basePayload,
          whatsapp_opt_in: params.whatsappOptIn,
          whatsapp_number: waNumber,
          age_confirmed: true,
          platonic_consent: true,
          gender: params.gender || '',
          age: params.age ?? null,
          avatar: primaryAvatar,
          photos_json: normalizedPhotos,
          address: params.address?.trim() || '',
          neighborhood: params.neighborhood?.trim() || '',
          pincode: params.pincode?.trim() || '',
          bio: params.bio?.trim() || '',
          profession: params.profession?.trim() || '',
          interests_json: params.interests || [],
          languages_json: params.languages || [],
          looking_for: params.lookingFor?.trim() || '',
          emergency_contact_name: params.emergencyContactName?.trim() || '',
          emergency_contact_phone: params.emergencyContactPhone?.trim() || '',
        })
        .select('*')
        .single();

      if (!attemptWith0005.error) {
        insertedRow = attemptWith0005.data;
      } else if (isMissingTableOrColumnError(attemptWith0005.error)) {
        const fallbackAttempt = await sb
          .from('users')
          .insert({
            ...basePayload,
            whatsapp_opt_in: params.whatsappOptIn,
            whatsapp_number: waNumber,
          })
          .select('*')
          .single();
        if (fallbackAttempt.error) {
          const coreAttempt = await sb.from('users').insert(basePayload).select('*').single();
          if (coreAttempt.error) throw new Error(coreAttempt.error.message);
          insertedRow = coreAttempt.data;
        } else {
          insertedRow = fallbackAttempt.data;
        }
      } else {
        throw new Error(attemptWith0005.error.message);
      }

      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: 'USER_CREATED',
        target_type: 'user',
        target_id: userId,
        reason: `Created ${params.role} (${params.displayName})`,
        created_at: now,
      });

      return { user: toAdminUserRecord(insertedRow!) };
    }

    if (cleanEmail) {
      const ex = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail);
      if (ex) return { conflict: 'A user with this email already exists.' };
    }
    if (cleanPhone) {
      const existingUsers = db
        .prepare('SELECT id, phone FROM users')
        .all() as { id: string; phone: string }[];
      if (existingUsers.some((u) => u.phone && normalizePhone(u.phone) === cleanPhone)) {
        return { conflict: 'A user with this phone number already exists.' };
      }
    }

    const sqliteEmail =
      cleanEmail ||
      (params.isAnonymous
        ? `visitor-${userId}@anon.sathi.local`
        : `phone-${cleanPhone.replace(/\D/g, '')}-${userId.slice(-4)}@phone.sathi.local`);

    db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total,
        whatsapp_opt_in, whatsapp_number, gender, age, avatar, photos_json,
        address, neighborhood, pincode, bio, profession, interests_json, languages_json,
        looking_for, emergency_contact_name, emergency_contact_phone, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      params.role,
      params.displayName,
      sqliteEmail,
      cleanPhone,
      passHash,
      params.city,
      params.kycStatus,
      params.livenessCompleted ? 1 : 0,
      params.planKey,
      params.enquiriesRemaining,
      params.enquiriesTotal,
      params.whatsappOptIn ? 1 : 0,
      waNumber,
      params.gender || '',
      params.age ?? null,
      primaryAvatar,
      JSON.stringify(normalizedPhotos),
      params.address?.trim() || '',
      params.neighborhood?.trim() || '',
      params.pincode?.trim() || '',
      params.bio?.trim() || '',
      params.profession?.trim() || '',
      JSON.stringify(params.interests || []),
      JSON.stringify(params.languages || []),
      params.lookingFor?.trim() || '',
      params.emergencyContactName?.trim() || '',
      params.emergencyContactPhone?.trim() || '',
      now
    );

    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, 'USER_CREATED', 'user', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, userId, `Created ${params.role} (${params.displayName})`, now);

    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as Record<string, unknown>;
    return { user: toAdminUserRecord(row) };
  },

  async updateAdminUser(
    id: string,
    patch: {
      displayName?: string;
      email?: string;
      phone?: string;
      role?: UserRole;
      city?: CityHub;
      gender?: UserGender;
      age?: number | null;
      avatar?: string;
      photos?: string[];
      address?: string;
      neighborhood?: string;
      pincode?: string;
      bio?: string;
      profession?: string;
      interests?: string[];
      languages?: string[];
      lookingFor?: string;
      emergencyContactName?: string;
      emergencyContactPhone?: string;
      legalName?: string;
      pronouns?: string;
      dob?: string;
      state?: string;
      country?: string;
      restrictedBooking?: boolean;
      moderationNote?: string;
      kycStatus?: KycStatus;
      livenessCompleted?: boolean;
      planKey?: string;
      enquiriesRemaining?: number;
      enquiriesTotal?: number;
      whatsappOptIn?: boolean;
      whatsappNumber?: string;
      isDeleted?: boolean;
      newPassword?: string;
    },
    actorName: string
  ): Promise<{ user?: AdminUserRecord; notFound?: boolean; conflict?: string }> {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();

    if (sb) {
      const { data: existing } = await sb.from('users').select('*').eq('id', id).maybeSingle();
      if (!existing) return { notFound: true };

      const updateFields: Record<string, unknown> = {};
      if (patch.displayName !== undefined) updateFields.display_name = patch.displayName.trim();
      if (patch.email !== undefined) {
        const cleanEmail = patch.email.trim().toLowerCase();
        if (cleanEmail) {
          const { data: conflict } = await sb
            .from('users')
            .select('id')
            .ilike('email', cleanEmail)
            .neq('id', id)
            .maybeSingle();
          if (conflict) return { conflict: 'Another user already uses that email address.' };
        }
        updateFields.email = cleanEmail || null;
      }
      if (patch.phone !== undefined) {
        const cleanPhone = patch.phone.trim() ? normalizePhone(patch.phone) : '';
        if (cleanPhone) {
          const { data: conflict } = await sb
            .from('users')
            .select('id')
            .eq('phone', cleanPhone)
            .neq('id', id)
            .maybeSingle();
          if (conflict) return { conflict: 'Another user already uses that phone number.' };
        }
        updateFields.phone = cleanPhone || null;
      }
      if (patch.role !== undefined) updateFields.role = patch.role;
      if (patch.city !== undefined) updateFields.city = patch.city;
      if (patch.gender !== undefined) updateFields.gender = patch.gender;
      if (patch.age !== undefined) updateFields.age = patch.age;
      if (patch.avatar !== undefined) updateFields.avatar = patch.avatar.trim();
      if (patch.photos !== undefined) updateFields.photos_json = patch.photos.filter(Boolean).slice(0, 6);
      if (patch.address !== undefined) updateFields.address = patch.address.trim();
      if (patch.neighborhood !== undefined) updateFields.neighborhood = patch.neighborhood.trim();
      if (patch.pincode !== undefined) updateFields.pincode = patch.pincode.trim();
      if (patch.bio !== undefined) updateFields.bio = patch.bio.trim();
      if (patch.profession !== undefined) updateFields.profession = patch.profession.trim();
      if (patch.interests !== undefined) updateFields.interests_json = patch.interests;
      if (patch.languages !== undefined) updateFields.languages_json = patch.languages;
      if (patch.lookingFor !== undefined) updateFields.looking_for = patch.lookingFor.trim();
      if (patch.emergencyContactName !== undefined) {
        updateFields.emergency_contact_name = patch.emergencyContactName.trim();
      }
      if (patch.emergencyContactPhone !== undefined) {
        updateFields.emergency_contact_phone = patch.emergencyContactPhone.trim();
      }
      if (patch.legalName !== undefined) updateFields.legal_name = patch.legalName.trim();
      if (patch.pronouns !== undefined) updateFields.pronouns = patch.pronouns.trim();
      if (patch.dob !== undefined) updateFields.dob = patch.dob.trim() || null;
      if (patch.state !== undefined) updateFields.state = patch.state.trim();
      if (patch.country !== undefined) updateFields.country = patch.country.trim();
      if (patch.restrictedBooking !== undefined) updateFields.restricted_booking = patch.restrictedBooking;
      if (patch.moderationNote !== undefined) updateFields.moderation_note = patch.moderationNote.trim();
      if (patch.kycStatus !== undefined) updateFields.kyc_status = patch.kycStatus;
      if (patch.livenessCompleted !== undefined) updateFields.liveness_completed = patch.livenessCompleted;
      if (patch.planKey !== undefined) updateFields.active_plan_key = patch.planKey;
      if (patch.enquiriesRemaining !== undefined) updateFields.enquiries_remaining = patch.enquiriesRemaining;
      if (patch.enquiriesTotal !== undefined) updateFields.enquiries_total = patch.enquiriesTotal;
      if (patch.whatsappOptIn !== undefined) updateFields.whatsapp_opt_in = patch.whatsappOptIn;
      if (patch.whatsappNumber !== undefined) {
        updateFields.whatsapp_number = patch.whatsappNumber.trim()
          ? normalizePhone(patch.whatsappNumber)
          : '';
      }
      if (patch.isDeleted !== undefined) updateFields.is_deleted = patch.isDeleted;
      if (patch.newPassword && patch.newPassword.length >= 6) {
        updateFields.password_hash = hashPassword(patch.newPassword);
      }

      if (Object.keys(updateFields).length > 0) {
        const { data: updated, error } = await sb
          .from('users')
          .update(updateFields)
          .eq('id', id)
          .select('*')
          .single();
        if (error) throw new Error(error.message);

        if (patch.isDeleted === true) {
          await sb.from('sessions').delete().eq('user_id', id);
        }

        await sb.from('admin_audit_logs').insert({
          id: `aud-${Date.now()}`,
          actor_name: actorName,
          action: patch.isDeleted === true ? 'USER_SUSPENDED' : 'USER_UPDATED',
          target_type: 'user',
          target_id: id,
          reason: `Updated fields: ${Object.keys(patch).join(', ')}`,
          created_at: now,
        });
        return { user: toAdminUserRecord(updated) };
      }

      return { user: toAdminUserRecord(existing) };
    }

    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined;
    if (!existing) return { notFound: true };

    const sets: string[] = [];
    const values: (string | number | null)[] = [];

    if (patch.displayName !== undefined) {
      sets.push('display_name = ?');
      values.push(patch.displayName.trim());
    }
    if (patch.email !== undefined) {
      const cleanEmail = patch.email.trim().toLowerCase();
      if (cleanEmail) {
        const conflict = db
          .prepare('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?')
          .get(cleanEmail, id);
        if (conflict) return { conflict: 'Another user already uses that email address.' };
        sets.push('email = ?');
        values.push(cleanEmail);
      } else {
        sets.push('email = ?');
        values.push(`visitor-${id}@anon.sathi.local`);
      }
    }
    if (patch.phone !== undefined) {
      const cleanPhone = patch.phone.trim() ? normalizePhone(patch.phone) : '';
      if (cleanPhone) {
        const rows = db
          .prepare('SELECT id, phone FROM users WHERE id != ?')
          .all(id) as { id: string; phone: string }[];
        if (rows.some((u) => u.phone && normalizePhone(u.phone) === cleanPhone)) {
          return { conflict: 'Another user already uses that phone number.' };
        }
      }
      sets.push('phone = ?');
      values.push(cleanPhone);
    }
    if (patch.role !== undefined) {
      sets.push('role = ?');
      values.push(patch.role);
    }
    if (patch.city !== undefined) {
      sets.push('city = ?');
      values.push(patch.city);
    }
    if (patch.gender !== undefined) {
      sets.push('gender = ?');
      values.push(patch.gender);
    }
    if (patch.age !== undefined) {
      sets.push('age = ?');
      values.push(patch.age);
    }
    if (patch.avatar !== undefined) {
      sets.push('avatar = ?');
      values.push(patch.avatar.trim());
    }
    if (patch.photos !== undefined) {
      sets.push('photos_json = ?');
      values.push(JSON.stringify(patch.photos.filter(Boolean).slice(0, 6)));
    }
    if (patch.address !== undefined) {
      sets.push('address = ?');
      values.push(patch.address.trim());
    }
    if (patch.neighborhood !== undefined) {
      sets.push('neighborhood = ?');
      values.push(patch.neighborhood.trim());
    }
    if (patch.pincode !== undefined) {
      sets.push('pincode = ?');
      values.push(patch.pincode.trim());
    }
    if (patch.bio !== undefined) {
      sets.push('bio = ?');
      values.push(patch.bio.trim());
    }
    if (patch.profession !== undefined) {
      sets.push('profession = ?');
      values.push(patch.profession.trim());
    }
    if (patch.interests !== undefined) {
      sets.push('interests_json = ?');
      values.push(JSON.stringify(patch.interests));
    }
    if (patch.languages !== undefined) {
      sets.push('languages_json = ?');
      values.push(JSON.stringify(patch.languages));
    }
    if (patch.lookingFor !== undefined) {
      sets.push('looking_for = ?');
      values.push(patch.lookingFor.trim());
    }
    if (patch.emergencyContactName !== undefined) {
      sets.push('emergency_contact_name = ?');
      values.push(patch.emergencyContactName.trim());
    }
    if (patch.emergencyContactPhone !== undefined) {
      sets.push('emergency_contact_phone = ?');
      values.push(patch.emergencyContactPhone.trim());
    }
    if (patch.kycStatus !== undefined) {
      sets.push('kyc_status = ?');
      values.push(patch.kycStatus);
    }
    if (patch.livenessCompleted !== undefined) {
      sets.push('liveness_completed = ?');
      values.push(patch.livenessCompleted ? 1 : 0);
    }
    if (patch.planKey !== undefined) {
      sets.push('active_plan_key = ?');
      values.push(patch.planKey);
    }
    if (patch.enquiriesRemaining !== undefined) {
      sets.push('enquiries_remaining = ?');
      values.push(patch.enquiriesRemaining);
    }
    if (patch.enquiriesTotal !== undefined) {
      sets.push('enquiries_total = ?');
      values.push(patch.enquiriesTotal);
    }
    if (patch.whatsappOptIn !== undefined) {
      sets.push('whatsapp_opt_in = ?');
      values.push(patch.whatsappOptIn ? 1 : 0);
    }
    if (patch.whatsappNumber !== undefined) {
      sets.push('whatsapp_number = ?');
      values.push(patch.whatsappNumber.trim() ? normalizePhone(patch.whatsappNumber) : '');
    }
    if (patch.isDeleted !== undefined) {
      sets.push('is_deleted = ?');
      values.push(patch.isDeleted ? 1 : 0);
    }
    if (patch.newPassword && patch.newPassword.length >= 6) {
      sets.push('password_hash = ?');
      values.push(hashPassword(patch.newPassword));
    }

    if (sets.length > 0) {
      db.prepare(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`).run(...values, id);
      if (patch.isDeleted === true) {
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
      }
      db.prepare(
        `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
         VALUES (?, ?, ?, 'user', ?, ?, ?)`
      ).run(
        `aud-${Date.now()}`,
        actorName,
        patch.isDeleted === true ? 'USER_SUSPENDED' : 'USER_UPDATED',
        id,
        `Updated fields: ${Object.keys(patch).join(', ')}`,
        now
      );
    }

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as Record<string, unknown>;
    return { user: toAdminUserRecord(updated) };
  },

  async deleteAdminUser(id: string, hardDelete: boolean, actorName: string): Promise<boolean> {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing } = await sb.from('users').select('id').eq('id', id).maybeSingle();
      if (!existing) return false;
      await sb.from('sessions').delete().eq('user_id', id);
      if (hardDelete) {
        await sb.from('users').delete().eq('id', id);
      } else {
        await sb.from('users').update({ is_deleted: true }).eq('id', id);
      }
      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: hardDelete ? 'USER_DELETED_PERMANENT' : 'USER_SUSPENDED',
        target_type: 'user',
        target_id: id,
        reason: hardDelete ? 'Permanently deleted by Admin' : 'Suspended by Admin',
        created_at: now,
      });
      return true;
    }

    const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
    if (!existing) return false;
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
    if (hardDelete) {
      db.prepare('DELETE FROM users WHERE id = ?').run(id);
    } else {
      db.prepare('UPDATE users SET is_deleted = 1 WHERE id = ?').run(id);
    }
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'user', ?, ?, ?)`
    ).run(
      `aud-${Date.now()}`,
      actorName,
      hardDelete ? 'USER_DELETED_PERMANENT' : 'USER_SUSPENDED',
      id,
      hardDelete ? 'Permanently deleted by Admin' : 'Suspended by Admin',
      now
    );
    return true;
  },

  async getAdminOverview() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const [
        { data: compRows },
        { data: revRows },
        { data: bookingRows },
        { data: ticketRows },
        { data: auditRows },
        { data: userRows },
        ordersRes,
        refundsRes,
        reportsRes,
      ] = await Promise.all([
        sb.from('companions').select('*').order('created_at', { ascending: false }),
        sb.from('reviews').select('*').eq('boundary_flagged', false),
        sb.from('bookings').select('*').order('created_at', { ascending: false }),
        sb.from('support_tickets').select('*').order('created_at', { ascending: false }),
        sb.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
        sb.from('users').select('*').order('created_at', { ascending: false }),
        sb.from('payment_orders').select('*').order('created_at', { ascending: false }).limit(100),
        sb.from('refund_records').select('*').order('created_at', { ascending: false }).limit(100),
        sb.from('user_reports').select('*').order('created_at', { ascending: false }).limit(100),
      ]);

      const revMap = new Map<string, Record<string, unknown>[]>();
      for (const r of revRows || []) {
        const cid = String(r.companion_id);
        if (!revMap.has(cid)) revMap.set(cid, []);
        revMap.get(cid)!.push(r);
      }

      const allCompanions = (compRows || []).map((c) =>
        hydrateCompanion(c, revMap.get(String(c.id)) || [], true)
      );
      const users = (userRows || []).map((u) => toAdminUserRecord(u));
      const allBookings = bookingRows || [];
      const orders = (!ordersRes.error && ordersRes.data ? ordersRes.data : []) as Record<string, unknown>[];
      const refunds = (!refundsRes.error && refundsRes.data ? refundsRes.data : []) as Record<string, unknown>[];
      const reports = (!reportsRes.error && reportsRes.data ? reportsRes.data : []) as Record<string, unknown>[];

      const capturedRevenueInr = orders
        .filter((o) => o.status === 'captured' || o.status === 'settled')
        .reduce((acc, o) => acc + Number(o.amount_inr || 0), 0);

      return {
        metrics: {
          totalUsers: users.filter((u) => !u.isDeleted).length,
          totalCustomers: users.filter((u) => !u.isDeleted && u.role === 'customer').length,
          suspendedUsers: users.filter((u) => u.isDeleted).length,
          approvedCompanions: allCompanions.filter((c) => c.status === 'approved').length,
          pendingCompanions: allCompanions.filter((c) => c.status === 'pending_review').length,
          totalBookings: allBookings.length,
          activeBookings: allBookings.filter((b) => b.status === 'live' || b.status === 'upcoming').length,
          completedBookings: allBookings.filter((b) => b.status === 'past').length,
          cancelledBookings: allBookings.filter((b) => b.status === 'cancelled').length,
          pendingPayments: orders.filter(
            (o) => o.status === 'pending' || o.status === 'pending_verification' || o.status === 'created'
          ).length,
          capturedRevenueInr,
          totalRefunds: refunds.length,
          openTickets: (ticketRows || []).filter((t) => t.status !== 'resolved').length,
          openReports: reports.filter((r) => r.status === 'open' || r.status === 'under_review').length,
        },
        users,
        companions: allCompanions,
        bookings: allBookings,
        paymentOrders: orders.map(hydratePaymentOrder),
        refunds: refunds.map(hydrateRefundRecord),
        reports: reports.map(hydrateReportRecord),
        tickets: (ticketRows || []).map((t) => ({
          id: String(t.id),
          category: String(t.category),
          bookingRef: t.booking_ref ? String(t.booking_ref) : undefined,
          description: String(t.description),
          status: t.status as SupportTicketRecord['status'],
          createdAt: String(t.created_at),
        })),
        auditLogs: (auditRows || []).map((a) => ({
          id: String(a.id),
          actorName: String(a.actor_name),
          action: String(a.action),
          targetType: String(a.target_type),
          targetId: String(a.target_id),
          reason: String(a.reason),
          createdAt: String(a.created_at),
        })),
      };
    }

    const allCompanions = (
      db.prepare('SELECT * FROM companions ORDER BY created_at DESC').all() as Record<string, unknown>[]
    ).map((row) => {
      const revRows = db
        .prepare(
          `SELECT id, author_name, initials, rating, comment, activity_title, duration_label, created_at
           FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC`
        )
        .all(String(row.id)) as Record<string, unknown>[];
      return hydrateCompanion(row, revRows, false);
    });
    const allBookings = db
      .prepare('SELECT * FROM bookings ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    const tickets = db
      .prepare('SELECT * FROM support_tickets ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    const auditLogs = db
      .prepare('SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT 50')
      .all() as Record<string, unknown>[];
    const userRows = db
      .prepare('SELECT * FROM users ORDER BY created_at DESC')
      .all() as Record<string, unknown>[];
    const users = userRows.map((u) => toAdminUserRecord(u));
    const orders = db
      .prepare('SELECT * FROM payment_orders ORDER BY created_at DESC LIMIT 100')
      .all() as Record<string, unknown>[];
    const refunds = db
      .prepare('SELECT * FROM refund_records ORDER BY created_at DESC LIMIT 100')
      .all() as Record<string, unknown>[];
    const reports = db
      .prepare('SELECT * FROM user_reports ORDER BY created_at DESC LIMIT 100')
      .all() as Record<string, unknown>[];
    const capturedRevenueInr = orders
      .filter((o) => o.status === 'captured' || o.status === 'settled')
      .reduce((acc, o) => acc + Number(o.amount_inr || 0), 0);

    return {
      metrics: {
        totalUsers: users.filter((u) => !u.isDeleted).length,
        totalCustomers: users.filter((u) => !u.isDeleted && u.role === 'customer').length,
        suspendedUsers: users.filter((u) => u.isDeleted).length,
        approvedCompanions: allCompanions.filter((c) => c.status === 'approved').length,
        pendingCompanions: allCompanions.filter((c) => c.status === 'pending_review').length,
        totalBookings: allBookings.length,
        activeBookings: allBookings.filter((b) => b.status === 'live' || b.status === 'upcoming').length,
        completedBookings: allBookings.filter((b) => b.status === 'past').length,
        cancelledBookings: allBookings.filter((b) => b.status === 'cancelled').length,
        pendingPayments: orders.filter(
          (o) => o.status === 'pending' || o.status === 'pending_verification' || o.status === 'created'
        ).length,
        capturedRevenueInr,
        totalRefunds: refunds.length,
        openTickets: tickets.filter((t) => t.status !== 'resolved').length,
        openReports: reports.filter((r) => r.status === 'open' || r.status === 'under_review').length,
      },
      users,
      companions: allCompanions,
      bookings: allBookings,
      paymentOrders: orders.map(hydratePaymentOrder),
      refunds: refunds.map(hydrateRefundRecord),
      reports: reports.map(hydrateReportRecord),
      tickets: tickets.map((t) => ({
        id: String(t.id),
        category: String(t.category),
        bookingRef: t.booking_ref ? String(t.booking_ref) : undefined,
        description: String(t.description),
        status: t.status as SupportTicketRecord['status'],
        createdAt: String(t.created_at),
      })),
      auditLogs: auditLogs.map((a) => ({
        id: String(a.id),
        actorName: String(a.actor_name),
        action: String(a.action),
        targetType: String(a.target_type),
        targetId: String(a.target_id),
        reason: String(a.reason),
        createdAt: String(a.created_at),
      })),
    };
  },

  async moderateCompanion(
    id: string,
    status: 'approved' | 'changes_requested' | 'suspended',
    reason: string,
    actorName: string
  ): Promise<{ ok: boolean; ownerUserId?: string; name?: string }> {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: exists } = await sb
        .from('companions')
        .select('id, owner_user_id, name')
        .eq('id', id)
        .maybeSingle();
      if (!exists) return { ok: false };
      await sb.from('companions').update({ status }).eq('id', id);
      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: `MODERATION_${status.toUpperCase()}`,
        target_type: 'companion',
        target_id: id,
        reason,
        created_at: now,
      });
      return {
        ok: true,
        ownerUserId: exists.owner_user_id ? String(exists.owner_user_id) : undefined,
        name: exists.name ? String(exists.name) : undefined,
      };
    }

    const exists = db
      .prepare('SELECT id, owner_user_id, name FROM companions WHERE id = ?')
      .get(id) as { id: string; owner_user_id?: string | null; name?: string } | undefined;
    if (!exists) return { ok: false };
    db.prepare('UPDATE companions SET status = ? WHERE id = ?').run(status, id);
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'companion', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, `MODERATION_${status.toUpperCase()}`, id, reason, now);
    return {
      ok: true,
      ownerUserId: exists.owner_user_id ? String(exists.owner_user_id) : undefined,
      name: exists.name ? String(exists.name) : undefined,
    };
  },

  async resolveTicket(id: string, actorName: string) {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('support_tickets').update({ status: 'resolved' }).eq('id', id);
      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: 'TICKET_RESOLVED',
        target_type: 'support_ticket',
        target_id: id,
        reason: 'Resolved by moderation desk',
        created_at: now,
      });
      return;
    }

    db.prepare(`UPDATE support_tickets SET status = 'resolved' WHERE id = ?`).run(id);
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, 'TICKET_RESOLVED', 'support_ticket', ?, 'Resolved by moderation desk', ?)`
    ).run(`aud-${Date.now()}`, actorName, id, now);
  },

  async getMyCompanionProfile(userId: string): Promise<Companion | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: row } = await sb
        .from('companions')
        .select('*')
        .eq('owner_user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!row) return null;
      const { data: revs } = await sb
        .from('reviews')
        .select('*')
        .eq('companion_id', String(row.id))
        .eq('boundary_flagged', false);
      return hydrateCompanion(row, revs || [], true);
    }

    const row = db
      .prepare('SELECT * FROM companions WHERE owner_user_id = ? ORDER BY created_at DESC LIMIT 1')
      .get(userId) as Record<string, unknown> | undefined;
    if (!row) return null;
    const revs = db
      .prepare('SELECT * FROM reviews WHERE companion_id = ? AND boundary_flagged = 0 ORDER BY rowid DESC')
      .all(String(row.id)) as Record<string, unknown>[];
    return hydrateCompanion(row, revs, false);
  },

  async updateMyCompanionProfile(
    userId: string,
    patch: {
      acceptingBookings?: boolean;
      availableToday?: boolean;
      weekendOnly?: boolean;
      hourlyRate?: number;
      tagline?: string;
      bio?: string;
      extendedBio?: string;
      city?: Companion['city'];
    }
  ): Promise<Companion | null> {
    const existing = await this.getMyCompanionProfile(userId);
    if (!existing) return null;

    const sb = getSupabaseAdmin();
    if (sb) {
      const updates: Record<string, unknown> = {};
      if (patch.acceptingBookings !== undefined) updates.accepting_bookings = patch.acceptingBookings;
      if (patch.availableToday !== undefined) updates.available_today = patch.availableToday;
      if (patch.weekendOnly !== undefined) updates.weekend_only = patch.weekendOnly;
      if (patch.hourlyRate !== undefined) updates.hourly_rate_inr = patch.hourlyRate;
      if (patch.tagline !== undefined) updates.tagline = patch.tagline;
      if (patch.bio !== undefined) updates.bio = patch.bio;
      if (patch.extendedBio !== undefined) updates.extended_bio = patch.extendedBio;
      if (patch.city !== undefined) updates.city = patch.city;
      if (Object.keys(updates).length > 0) {
        await sb.from('companions').update(updates).eq('id', existing.id);
      }
      return this.getMyCompanionProfile(userId);
    }

    const cols: string[] = [];
    const vals: unknown[] = [];
    if (patch.acceptingBookings !== undefined) {
      cols.push('accepting_bookings = ?');
      vals.push(patch.acceptingBookings ? 1 : 0);
    }
    if (patch.availableToday !== undefined) {
      cols.push('available_today = ?');
      vals.push(patch.availableToday ? 1 : 0);
    }
    if (patch.weekendOnly !== undefined) {
      cols.push('weekend_only = ?');
      vals.push(patch.weekendOnly ? 1 : 0);
    }
    if (patch.hourlyRate !== undefined) {
      cols.push('hourly_rate = ?');
      vals.push(patch.hourlyRate);
    }
    if (patch.tagline !== undefined) {
      cols.push('tagline = ?');
      vals.push(patch.tagline);
    }
    if (patch.bio !== undefined) {
      cols.push('bio = ?');
      vals.push(patch.bio);
    }
    if (patch.extendedBio !== undefined) {
      cols.push('extended_bio = ?');
      vals.push(patch.extendedBio);
    }
    if (patch.city !== undefined) {
      cols.push('city = ?');
      vals.push(patch.city);
    }
    if (cols.length > 0) {
      db.prepare(`UPDATE companions SET ${cols.join(', ')} WHERE id = ?`).run(...vals, existing.id);
    }
    return this.getMyCompanionProfile(userId);
  },

  // ---------------- AUTHORITATIVE PAYMENTS, WEBHOOKS & REFUNDS ----------------
  async recordPaymentOrder(params: {
    orderId: string;
    provider: string;
    bookingId?: string;
    userId: string;
    productType: 'physical_meetup' | 'digital_subscription';
    planKey?: string;
    amountInr: number;
    status: string;
    providerOrderId?: string;
    upiRef?: string;
    receiptUrl?: string;
  }): Promise<PaymentOrderRecord> {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('payment_orders').insert({
        order_id: params.orderId,
        provider: params.provider,
        booking_id: params.bookingId || null,
        user_id: params.userId,
        product_type: params.productType,
        plan_key: params.planKey || '',
        amount_inr: params.amountInr,
        currency: 'INR',
        status: params.status,
        provider_order_id: params.providerOrderId || '',
        upi_ref: params.upiRef || '',
        receipt_url: params.receiptUrl || '',
        created_at: now,
        updated_at: now,
      });
      if (error && !isMissingTableOrColumnError(error)) {
        throw new Error(error.message);
      }
    } else if (isSqliteAvailable()) {
      db.prepare(`
        INSERT OR REPLACE INTO payment_orders (
          order_id, provider, booking_id, user_id, product_type, plan_key, amount_inr, currency,
          status, provider_order_id, upi_ref, receipt_url, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, ?, ?, ?)
      `).run(
        params.orderId,
        params.provider,
        params.bookingId || null,
        params.userId,
        params.productType,
        params.planKey || '',
        params.amountInr,
        params.status,
        params.providerOrderId || '',
        params.upiRef || '',
        params.receiptUrl || '',
        now,
        now
      );
    }
    return {
      orderId: params.orderId,
      provider: params.provider,
      bookingId: params.bookingId,
      userId: params.userId,
      productType: params.productType,
      planKey: params.planKey,
      amountInr: params.amountInr,
      currency: 'INR',
      status: params.status,
      providerOrderId: params.providerOrderId,
      upiRef: params.upiRef,
      receiptUrl: params.receiptUrl,
      createdAt: now,
    };
  },

  async getPaymentOrder(orderIdOrProviderOrderId: string): Promise<PaymentOrderRecord | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('payment_orders')
        .select('*')
        .or(`order_id.eq.${orderIdOrProviderOrderId},provider_order_id.eq.${orderIdOrProviderOrderId}`)
        .limit(1)
        .maybeSingle();
      return data ? hydratePaymentOrder(data) : null;
    }
    if (!isSqliteAvailable()) return null;
    const row = db
      .prepare('SELECT * FROM payment_orders WHERE order_id = ? OR provider_order_id = ? LIMIT 1')
      .get(orderIdOrProviderOrderId, orderIdOrProviderOrderId) as Record<string, unknown> | undefined;
    return row ? hydratePaymentOrder(row) : null;
  },

  async markPaymentOrderVerified(params: {
    orderId: string;
    providerPaymentId: string;
    actorId: string;
    note?: string;
  }): Promise<PaymentOrderRecord | null> {
    const existing = await this.getPaymentOrder(params.orderId);
    if (!existing) return null;
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();

    if (sb) {
      const { data, error } = await sb
        .from('payment_orders')
        .update({
          status: 'captured',
          provider_payment_id: params.providerPaymentId,
          verified_by: params.actorId,
          verified_at: now,
          admin_note: params.note || 'Gateway signature verified',
          updated_at: now,
        })
        .eq('order_id', existing.orderId)
        .select('*')
        .single();
      if (error) throw new Error(error.message);

      if (existing.bookingId) {
        await sb
          .from('bookings')
          .update({ payment_status: 'settled' })
          .eq('id', existing.bookingId);
      }
      if (existing.productType === 'digital_subscription' && existing.planKey) {
        await this.switchUserPlan(existing.userId, existing.planKey);
      }
      return hydratePaymentOrder(data);
    }

    db.prepare(`
      UPDATE payment_orders
      SET status = 'captured', provider_payment_id = ?, verified_by = ?, verified_at = ?, admin_note = ?, updated_at = ?
      WHERE order_id = ?
    `).run(
      params.providerPaymentId,
      params.actorId,
      now,
      params.note || 'Gateway signature verified',
      now,
      existing.orderId
    );
    if (existing.bookingId) {
      db.prepare(`UPDATE bookings SET payment_status = 'settled' WHERE id = ?`).run(existing.bookingId);
    }
    if (existing.productType === 'digital_subscription' && existing.planKey) {
      await this.switchUserPlan(existing.userId, existing.planKey);
    }
    return this.getPaymentOrder(existing.orderId);
  },

  async decideManualPaymentOrderAdmin(
    orderId: string,
    decision: 'captured' | 'failed' | 'cancelled',
    note: string,
    actorName: string
  ): Promise<PaymentOrderRecord | null> {
    const existing = await this.getPaymentOrder(orderId);
    if (!existing) return null;
    const now = new Date().toISOString();
    const bookingPaymentNext = decision === 'captured' ? 'settled' : decision;
    const sb = getSupabaseAdmin();

    if (sb) {
      const { data, error } = await sb
        .from('payment_orders')
        .update({
          status: decision,
          verified_by: actorName,
          verified_at: now,
          admin_note: note,
          updated_at: now,
        })
        .eq('order_id', existing.orderId)
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      if (existing.bookingId) {
        await sb
          .from('bookings')
          .update({ payment_status: bookingPaymentNext })
          .eq('id', existing.bookingId);
      }
      if (decision === 'captured' && existing.productType === 'digital_subscription' && existing.planKey) {
        await this.switchUserPlan(existing.userId, existing.planKey);
      }
      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: `PAYMENT_${decision.toUpperCase()}`,
        target_type: 'payment_order',
        target_id: existing.orderId,
        reason: note,
        created_at: now,
      });
      return hydratePaymentOrder(data);
    }

    db.prepare(`
      UPDATE payment_orders SET status = ?, verified_by = ?, verified_at = ?, admin_note = ?, updated_at = ? WHERE order_id = ?
    `).run(decision, actorName, now, note, now, existing.orderId);
    if (existing.bookingId) {
      db.prepare('UPDATE bookings SET payment_status = ? WHERE id = ?').run(bookingPaymentNext, existing.bookingId);
    }
    if (decision === 'captured' && existing.productType === 'digital_subscription' && existing.planKey) {
      await this.switchUserPlan(existing.userId, existing.planKey);
    }
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'payment_order', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, `PAYMENT_${decision.toUpperCase()}`, existing.orderId, note, now);
    return this.getPaymentOrder(existing.orderId);
  },

  async createRefundAdmin(params: {
    orderId: string;
    amountInr: number;
    reason: string;
    providerRefundId: string;
    actorName: string;
    isPartial: boolean;
  }): Promise<RefundRecord | null> {
    const existing = await this.getPaymentOrder(params.orderId);
    if (!existing) return null;
    const refundId = `rfnd-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();
    const orderStatusNext = params.isPartial ? 'partially_refunded' : 'refunded';
    const sb = getSupabaseAdmin();

    if (sb) {
      await sb.from('refund_records').insert({
        id: refundId,
        order_id: existing.orderId,
        booking_id: existing.bookingId || null,
        user_id: existing.userId,
        amount_inr: params.amountInr,
        reason: params.reason,
        status: 'processed',
        provider_refund_id: params.providerRefundId,
        processed_by: params.actorName,
        created_at: now,
      });
      await sb
        .from('payment_orders')
        .update({ status: orderStatusNext, admin_note: params.reason, updated_at: now })
        .eq('order_id', existing.orderId);
      if (existing.bookingId && !params.isPartial) {
        await sb.from('bookings').update({ payment_status: 'refunded' }).eq('id', existing.bookingId);
      }
      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: params.actorName,
        action: 'REFUND_PROCESSED',
        target_type: 'payment_order',
        target_id: existing.orderId,
        reason: `₹${params.amountInr} — ${params.reason}`,
        created_at: now,
      });
    } else if (isSqliteAvailable()) {
      db.prepare(`
        INSERT INTO refund_records (id, order_id, booking_id, user_id, amount_inr, reason, status, provider_refund_id, processed_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 'processed', ?, ?, ?)
      `).run(
        refundId,
        existing.orderId,
        existing.bookingId || null,
        existing.userId,
        params.amountInr,
        params.reason,
        params.providerRefundId,
        params.actorName,
        now
      );
      db.prepare(`UPDATE payment_orders SET status = ?, admin_note = ?, updated_at = ? WHERE order_id = ?`).run(
        orderStatusNext,
        params.reason,
        now,
        existing.orderId
      );
      if (existing.bookingId && !params.isPartial) {
        db.prepare(`UPDATE bookings SET payment_status = 'refunded' WHERE id = ?`).run(existing.bookingId);
      }
      db.prepare(
        `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
         VALUES (?, ?, 'REFUND_PROCESSED', 'payment_order', ?, ?, ?)`
      ).run(`aud-${Date.now()}`, params.actorName, existing.orderId, `₹${params.amountInr} — ${params.reason}`, now);
    }

    return {
      id: refundId,
      orderId: existing.orderId,
      bookingId: existing.bookingId,
      userId: existing.userId,
      amountInr: params.amountInr,
      reason: params.reason,
      status: 'processed',
      providerRefundId: params.providerRefundId,
      processedBy: params.actorName,
      createdAt: now,
    };
  },

  async rescheduleBooking(
    bookingId: string,
    dateLabel: string,
    startTime: string
  ): Promise<{ ok: boolean; overlap?: boolean; timeRange?: string }> {
    const bookingRow = await this.getBookingRow(bookingId);
    if (!bookingRow) return { ok: false };
    const companionId = String(bookingRow.companion_id);
    const oldRange = String(bookingRow.time_range || '');
    const startHour = Number(startTime.split(':')[0] || 10);
    const duration = Number(bookingRow.duration_hours || 2);
    const newRange = `${startTime} – ${String((startHour + duration) % 24).padStart(2, '0')}:00 IST`;
    const sb = getSupabaseAdmin();

    if (sb) {
      const { data: rows } = await sb
        .from('bookings')
        .select('id, companion_id, date_label, time_range, status')
        .eq('companion_id', companionId)
        .neq('id', bookingId);
      const overlap = hasBookingOverlap(
        (rows || []).map((b) => ({
          companionId: String(b.companion_id),
          dateLabel: String(b.date_label),
          timeRange: String(b.time_range),
          status: b.status as BookingStatus,
        })),
        { companionId, dateLabel, startTime }
      );
      if (overlap) return { ok: false, overlap: true };
      await sb
        .from('bookings')
        .update({ date_label: dateLabel, time_range: newRange, rescheduled_from: oldRange })
        .eq('id', bookingId);
      return { ok: true, timeRange: newRange };
    }

    const rows = db
      .prepare('SELECT id, companion_id, date_label, time_range, status FROM bookings WHERE companion_id = ? AND id != ?')
      .all(companionId, bookingId) as Record<string, unknown>[];
    const overlap = hasBookingOverlap(
      rows.map((b) => ({
        companionId: String(b.companion_id),
        dateLabel: String(b.date_label),
        timeRange: String(b.time_range),
        status: b.status as BookingStatus,
      })),
      { companionId, dateLabel, startTime }
    );
    if (overlap) return { ok: false, overlap: true };
    db.prepare('UPDATE bookings SET date_label = ?, time_range = ?, rescheduled_from = ? WHERE id = ?').run(
      dateLabel,
      newRange,
      oldRange,
      bookingId
    );
    return { ok: true, timeRange: newRange };
  },

  // ---------------- SAFETY: USER BLOCKING, REPORTING & ACCOUNT DELETION ----------------
  async isBlockedBetweenUsers(userA: string, userB: string): Promise<boolean> {
    if (!userA || !userB) return false;
    const sb = getSupabaseAdmin();
    if (sb) {
      const [{ count: c1 }, { count: c2 }] = await Promise.all([
        sb
          .from('user_blocks')
          .select('id', { count: 'exact', head: true })
          .eq('blocker_user_id', userA)
          .eq('blocked_user_id', userB),
        sb
          .from('user_blocks')
          .select('id', { count: 'exact', head: true })
          .eq('blocker_user_id', userB)
          .eq('blocked_user_id', userA),
      ]);
      return ((c1 ?? 0) + (c2 ?? 0)) > 0;
    }
    if (!isSqliteAvailable()) return false;
    const row = db
      .prepare(
        `SELECT id FROM user_blocks
         WHERE (blocker_user_id = ? AND blocked_user_id = ?) OR (blocker_user_id = ? AND blocked_user_id = ?) LIMIT 1`
      )
      .get(userA, userB, userB, userA);
    return Boolean(row);
  },

  async blockUser(blockerId: string, blockedId: string, reason = ''): Promise<void> {
    const now = new Date().toISOString();
    const id = `blk-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb
        .from('user_blocks')
        .upsert(
          { id, blocker_user_id: blockerId, blocked_user_id: blockedId, reason, created_at: now },
          { onConflict: 'blocker_user_id,blocked_user_id' }
        );
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR IGNORE INTO user_blocks (id, blocker_user_id, blocked_user_id, reason, created_at) VALUES (?, ?, ?, ?, ?)`
      ).run(id, blockerId, blockedId, reason, now);
    }
  },

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb
        .from('user_blocks')
        .delete()
        .eq('blocker_user_id', blockerId)
        .eq('blocked_user_id', blockedId);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare('DELETE FROM user_blocks WHERE blocker_user_id = ? AND blocked_user_id = ?').run(
        blockerId,
        blockedId
      );
    }
  },

  async listBlockedUsers(blockerId: string): Promise<string[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('user_blocks')
        .select('blocked_user_id')
        .eq('blocker_user_id', blockerId);
      return (data || []).map((r) => String(r.blocked_user_id));
    }
    if (!isSqliteAvailable()) return [];
    const rows = db
      .prepare('SELECT blocked_user_id FROM user_blocks WHERE blocker_user_id = ?')
      .all(blockerId) as { blocked_user_id: string }[];
    return rows.map((r) => r.blocked_user_id);
  },

  async createUserReport(params: {
    reporterUserId: string;
    targetType: 'user' | 'companion' | 'message' | 'booking';
    targetUserId?: string;
    targetCompanionId?: string;
    targetMessageId?: string;
    reason: string;
    details: string;
    evidenceUrl?: string;
  }): Promise<UserReportRecord> {
    const id = `rep-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('user_reports').insert({
        id,
        reporter_user_id: params.reporterUserId,
        target_user_id: params.targetUserId || null,
        target_companion_id: params.targetCompanionId || null,
        target_message_id: params.targetMessageId || null,
        target_type: params.targetType,
        reason: params.reason,
        details: params.details,
        evidence_url: params.evidenceUrl || '',
        status: 'open',
        created_at: now,
        updated_at: now,
      });
    } else if (isSqliteAvailable()) {
      db.prepare(`
        INSERT INTO user_reports (
          id, reporter_user_id, target_user_id, target_companion_id, target_message_id,
          target_type, reason, details, evidence_url, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)
      `).run(
        id,
        params.reporterUserId,
        params.targetUserId || null,
        params.targetCompanionId || null,
        params.targetMessageId || null,
        params.targetType,
        params.reason,
        params.details,
        params.evidenceUrl || '',
        now,
        now
      );
    }

    return {
      id,
      reporterUserId: params.reporterUserId,
      targetUserId: params.targetUserId,
      targetCompanionId: params.targetCompanionId,
      targetMessageId: params.targetMessageId,
      targetType: params.targetType,
      reason: params.reason,
      details: params.details,
      evidenceUrl: params.evidenceUrl,
      status: 'open',
      createdAt: now,
    };
  },

  async decideReportAdmin(
    reportId: string,
    status: 'under_review' | 'resolved' | 'dismissed',
    resolutionNote: string,
    actorName: string,
    suspendTargetUser = false
  ): Promise<UserReportRecord | null> {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: rep } = await sb
        .from('user_reports')
        .update({ status, resolution_note: resolutionNote, reviewed_by: actorName, updated_at: now })
        .eq('id', reportId)
        .select('*')
        .maybeSingle();
      if (!rep) return null;
      if (suspendTargetUser && rep.target_user_id) {
        await this.deleteAdminUser(String(rep.target_user_id), false, actorName);
      }
      await sb.from('admin_audit_logs').insert({
        id: `aud-${Date.now()}`,
        actor_name: actorName,
        action: `REPORT_${status.toUpperCase()}`,
        target_type: 'user_report',
        target_id: reportId,
        reason: resolutionNote,
        created_at: now,
      });
      return hydrateReportRecord(rep);
    }

    const row = db.prepare('SELECT * FROM user_reports WHERE id = ?').get(reportId) as
      | Record<string, unknown>
      | undefined;
    if (!row) return null;
    db.prepare(
      `UPDATE user_reports SET status = ?, resolution_note = ?, reviewed_by = ?, updated_at = ? WHERE id = ?`
    ).run(status, resolutionNote, actorName, now, reportId);
    if (suspendTargetUser && row.target_user_id) {
      await this.deleteAdminUser(String(row.target_user_id), false, actorName);
    }
    db.prepare(
      `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
       VALUES (?, ?, ?, 'user_report', ?, ?, ?)`
    ).run(`aud-${Date.now()}`, actorName, `REPORT_${status.toUpperCase()}`, reportId, resolutionNote, now);
    const updated = db.prepare('SELECT * FROM user_reports WHERE id = ?').get(reportId) as Record<
      string,
      unknown
    >;
    return hydrateReportRecord(updated);
  },

  async deleteUserAccountSelf(userId: string): Promise<boolean> {
    const now = new Date().toISOString();
    const delId = `del-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const sb = getSupabaseAdmin();

    if (sb) {
      const { data: existing } = await sb.from('users').select('id, email, phone').eq('id', userId).maybeSingle();
      if (!existing) return false;
      await sb.from('sessions').delete().eq('user_id', userId);
      await sb.from('device_tokens').delete().eq('user_id', userId);
      await sb
        .from('users')
        .update({
          is_deleted: true,
          display_name: 'Deleted Member',
          email: null,
          phone: null,
          whatsapp_number: '',
          whatsapp_opt_in: false,
          avatar: '',
          photos_json: [],
          address: '',
          emergency_contact_name: '',
          emergency_contact_phone: '',
        })
        .eq('id', userId);
      await sb.from('account_deletion_requests').insert({
        id: delId,
        user_id: userId,
        identifier: String(existing.email || existing.phone || userId),
        reason: 'Self-service DPDP account deletion completed',
        status: 'completed',
        requested_at: now,
        processed_at: now,
      });
      return true;
    }

    const existing = db.prepare('SELECT id, email, phone FROM users WHERE id = ?').get(userId) as
      | { id: string; email?: string; phone?: string }
      | undefined;
    if (!existing) return false;
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    db.prepare('DELETE FROM device_tokens WHERE user_id = ?').run(userId);
    db.prepare(
      `UPDATE users SET is_deleted = 1, display_name = 'Deleted Member', email = ?, phone = '',
       whatsapp_number = '', whatsapp_opt_in = 0, avatar = '', photos_json = '[]', address = '',
       emergency_contact_name = '', emergency_contact_phone = '' WHERE id = ?`
    ).run(`deleted-${userId}@deleted.sathi.local`, userId);
    db.prepare(
      `INSERT INTO account_deletion_requests (id, user_id, identifier, reason, status, requested_at, processed_at)
       VALUES (?, ?, ?, 'Self-service DPDP account deletion completed', 'completed', ?, ?)`
    ).run(delId, userId, String(existing.email || existing.phone || userId), now, now);
    return true;
  },

  async createPublicDeletionRequest(identifier: string, reason: string): Promise<{ id: string }> {
    const id = `delreq-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();
    const matched = await this.findUserRowByIdentifier(identifier);
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('account_deletion_requests').insert({
        id,
        user_id: matched ? String(matched.id) : null,
        identifier: identifier.trim(),
        reason: reason.trim(),
        status: 'pending',
        requested_at: now,
      });
    } else if (isSqliteAvailable()) {
      db.prepare(
        `INSERT INTO account_deletion_requests (id, user_id, identifier, reason, status, requested_at)
         VALUES (?, ?, ?, ?, 'pending', ?)`
      ).run(id, matched ? String(matched.id) : null, identifier.trim(), reason.trim(), now);
    }
    return { id };
  },

  async registerDeviceToken(
    userId: string,
    token: string,
    platform: 'android' | 'ios' | 'web',
    deviceLabel = ''
  ): Promise<void> {
    const now = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('device_tokens').upsert(
        { token, user_id: userId, platform, device_label: deviceLabel, created_at: now, updated_at: now },
        { onConflict: 'token' }
      );
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO device_tokens (token, user_id, platform, device_label, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      ).run(token, userId, platform, deviceLabel, now, now);
    }
  },

  async unregisterDeviceToken(userId: string, token: string): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('device_tokens').delete().eq('user_id', userId).eq('token', token);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare('DELETE FROM device_tokens WHERE user_id = ? AND token = ?').run(userId, token);
    }
  },
};
