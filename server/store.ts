import crypto from 'node:crypto';
import { createClient, SupabaseClient, User as SupabaseAuthUser } from '@supabase/supabase-js';
import { INITIAL_SUBSCRIPTION_PLANS } from '../src/data/cmsContent';
import {
  INITIAL_BOOKINGS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_COMPANIONS,
  INITIAL_INCOMING_REQUEST,
  JAIPUR_VENUES,
} from '../src/data/sathiData';
import { hasBookingOverlap } from '../src/domain/marketplaceRules';
import {
  BookingRecord,
  BookingStatus,
  ChatMessage,
  Companion,
  IncomingCompanionRequest,
  SubscriptionPlan,
  SupportTicketRecord,
  UserRole,
} from '../src/types/sathi';
import {
  db,
  hashPassword,
  hashToken,
  isSqliteAvailable,
  normalizePhone,
  seedDatabaseIfEmpty,
  verifyPassword,
} from './db';

import {
  resolveJwksUrl,
  verifySupabaseJwtViaJwks,
} from './supabaseAuth';
import { verifySignedSessionToken } from './sessionToken';

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32).toString('hex');
const revokedFallbackTokenHashes = new Set<string>();

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || FALLBACK_SESSION_SECRET;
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
  kycStatus: string;
  livenessCompleted: boolean;
  planKey: string;
  enquiriesRemaining: number;
  enquiriesTotal: number;
  whatsappOptIn: boolean;
  whatsappNumber: string;
}

export function getSupabaseUrl(): string {
  return (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  ).trim();
}

export function getSupabaseSecretKey(): string {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
}

export function getSupabaseAnonKey(): string {
  return (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
}

export function getSupabaseJwksUrl(): string {
  return resolveJwksUrl(getSupabaseUrl(), process.env.SUPABASE_JWKS_URL);
}

export function isSupabaseBackendConfigured(): boolean {
  const secret = getSupabaseSecretKey();
  return Boolean(getSupabaseUrl() && secret && !secret.startsWith('sb_publishable_'));
}

export function getPublicSupabaseConfig() {
  return {
    supabaseUrl: getSupabaseUrl(),
    supabasePublishableKey: getSupabaseAnonKey(),
  };
}

export function getStorageMode(): 'supabase-postgres' | 'sqlite-local' | 'readonly-fallback' {
  if (isSupabaseBackendConfigured()) return 'supabase-postgres';
  if (isSqliteAvailable()) return 'sqlite-local';
  return 'readonly-fallback';
}

export function getEnvStatus() {
  return {
    database: getStorageMode(),
    supabaseUrlConfigured: Boolean(getSupabaseUrl()),
    secretKeyConfigured: Boolean(getSupabaseSecretKey()),
    publishableKeyConfigured: Boolean(getSupabaseAnonKey()),
    jwksUrlConfigured: Boolean(getSupabaseJwksUrl()),
    databaseUrlConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    adminPasscodeConfigured: Boolean(process.env.ADMIN_PASSCODE),
    sessionSecretConfigured: Boolean(process.env.SESSION_SECRET),
  };
}

export async function getRuntimeDiagnostics() {
  const base = getEnvStatus();
  const secretKeyLooksPublishable = getSupabaseSecretKey().startsWith('sb_publishable_');
  const sb = getSupabaseAdmin();
  if (!sb) {
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: isSqliteAvailable(),
      supabaseDiagnostic: secretKeyLooksPublishable
        ? 'SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY starts with sb_publishable_ — replace it with your secret key (sb_secret_... or service_role JWT).'
        : isSqliteAvailable()
          ? 'Using local SQLite storage'
          : 'Supabase server key not configured',
    };
  }

  try {
    const [usersCheck, adminCheck, sessionsCheck] = await Promise.all([
      sb.from('users').select('id').limit(1),
      sb.from('admin_credentials').select('id').limit(1),
      sb.from('sessions').select('token_hash').limit(1),
    ]);

    const supabaseReachable = !usersCheck.error;
    const schema0002Ready = supabaseReachable && !adminCheck.error && !sessionsCheck.error;
    let supabaseDiagnostic = 'ok';
    if (usersCheck.error) {
      supabaseDiagnostic = `${usersCheck.error.code || 'SUPABASE_ERROR'}: ${usersCheck.error.message}`;
    } else if (adminCheck.error || sessionsCheck.error) {
      const errObj = adminCheck.error || sessionsCheck.error;
      supabaseDiagnostic = `Migration 0002 / grant pending (${errObj?.code || 'CHECK'}: ${errObj?.message || 'run 0002 SQL migration'})`;
    }

    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable,
      schema0002Ready,
      supabaseDiagnostic,
    };
  } catch (err) {
    return {
      ...base,
      secretKeyLooksPublishable,
      supabaseReachable: false,
      schema0002Ready: false,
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

export function toAuthedUser(row: Record<string, unknown>): AuthedUser {
  const phone = row.phone ? String(row.phone) : '';
  return {
    id: String(row.id),
    role: row.role as UserRole,
    displayName: String(row.display_name || 'Sathi Member'),
    email: row.email ? String(row.email) : '',
    phone,
    city: String(row.city || 'Jaipur'),
    kycStatus: String(row.kyc_status || 'KYC Verified'),
    livenessCompleted: Boolean(row.liveness_completed),
    planKey: String(row.active_plan_key || 'customer-free'),
    enquiriesRemaining: Number(row.enquiries_remaining ?? 2),
    enquiriesTotal: Number(row.enquiries_total ?? 2),
    whatsappOptIn: row.whatsapp_opt_in !== 0 && row.whatsapp_opt_in !== false,
    whatsappNumber: String(row.whatsapp_number || phone || ''),
  };
}

function hydrateCompanion(
  row: Record<string, unknown>,
  reviewRows: Record<string, unknown>[],
  usePostgresColumns: boolean
): Companion {
  return {
    id: String(row.id),
    slug: String(row.slug),
    ownerUserId: row.owner_user_id ? String(row.owner_user_id) : undefined,
    status: row.status as Companion['status'],
    isDemo: Boolean(row.is_demo),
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
    avatar: String(row.avatar || JAIPUR_VENUES[0].image),
    avatarAlt: String(row.avatar_alt || `Portrait of ${String(row.name)}`),
    availableToday: Boolean(row.available_today),
    weekendOnly: Boolean(row.weekend_only),
    memberSince: String(row.member_since || 'Nov 2026'),
    completionRate: String(row.completion_rate || '100%'),
    avgResponse: String(row.avg_response || '~15 Minutes'),
    publicSpots: parseJsonField(row.public_spots_json, JAIPUR_VENUES),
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
  return {
    id: String(row.id),
    customerId: String(row.customer_id),
    companionId: String(row.companion_id),
    companionName: String(row.companion_name || 'Verified Companion'),
    companionRole: String(row.companion_role || 'Social Companion'),
    companionAvatar: String(row.companion_avatar || JAIPUR_VENUES[0].image),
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
      kyc_status: 'KYC Verified',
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
      kyc_status: 'KYC Verified',
      liveness_completed: true,
      active_plan_key: 'companion-pro',
      enquiries_remaining: 200,
      enquiries_total: 200,
      created_at: now,
    },
  ];
}

export async function ensureStoreSeeded(): Promise<void> {
  if (seededOnce) return;
  const sb = getSupabaseAdmin();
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
    const { data: demoExists, error: userErr } = await sb
      .from('users')
      .select('id')
      .eq('id', 'usr-aarav-demo')
      .maybeSingle();

    if (userErr) {
      console.warn('[Sathi Store] Supabase users check notice:', userErr.message);
      return;
    }

    if (!demoExists) {
      const { error: userSeedErr } = await sb
        .from('users')
        .upsert(getDemoUsersSeedRows(now), { onConflict: 'id' });
      if (userSeedErr) {
        console.warn('[Sathi Store] Demo user seed notice:', userSeedErr.message);
      }
    }

    const { count, error } = await sb
      .from('companions')
      .select('id', { count: 'exact', head: true });
    if (error) {
      console.warn('[Sathi Store] Supabase companions seed check skipped:', error.message);
      return;
    }

    if ((count ?? 0) === 0) {
      for (const c of INITIAL_COMPANIONS) {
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
    }

    const { count: planCount } = await sb
      .from('subscription_plans')
      .select('key', { count: 'exact', head: true });
    if ((planCount ?? 0) === 0) {
      for (const p of INITIAL_SUBSCRIPTION_PLANS) {
        await sb.from('subscription_plans').upsert(
          {
            key: p.key,
            name: p.name,
            audience: p.audience,
            monthly_price_inr: p.monthlyPriceInr,
            annual_price_inr: p.annualPriceInr,
            badge: p.badge,
            highlighted: p.highlighted,
            enquiries_limit: p.enquiriesLimit,
            features_json: p.features,
            active: p.active,
          },
          { onConflict: 'key' }
        );
      }
    }

    seededOnce = true;
  } catch (err) {
    console.warn('[Sathi Store] Supabase seed notice:', err);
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
      // 1. Check custom Sathi session token in DB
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
              whatsappOptIn: true,
              whatsappNumber: '',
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
            whatsappOptIn: true,
            whatsappNumber: '',
          };
        }
      }
      return undefined;
    }

    const row = db
      .prepare(
        `SELECT u.id, s.role, u.display_name, u.email, u.phone, u.city,
                u.kyc_status, u.liveness_completed, u.active_plan_key,
                u.enquiries_remaining, u.enquiries_total,
                u.whatsapp_opt_in, u.whatsapp_number, s.expires_at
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
    return toAuthedUser(row);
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
      String(meta.display_name || meta.full_name || (email ? email.split('@')[0] : '') || 'Sathi Member');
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
      kyc_status: 'KYC Verified',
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
          console.warn('[Sathi Store] Using signed stateless session fallback:', error.message);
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
        planName: plan?.name || 'Sathi Plus',
        enquiriesRemaining: user.enquiriesRemaining,
        enquiriesTotal: user.enquiriesTotal,
        livenessCompleted: user.livenessCompleted,
        savedCompanionIds: (savedRows || []).map((s) => String(s.companion_id)),
        whatsappOptIn: user.whatsappOptIn,
        whatsappNumber: user.whatsappNumber,
        token,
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
        planName: 'Sathi Plus',
        enquiriesRemaining: user.enquiriesRemaining,
        enquiriesTotal: user.enquiriesTotal,
        livenessCompleted: user.livenessCompleted,
        savedCompanionIds: [],
        whatsappOptIn: user.whatsappOptIn,
        whatsappNumber: user.whatsappNumber,
        token,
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
      planName: plan?.name || 'Sathi Plus',
      enquiriesRemaining: user.enquiriesRemaining,
      enquiriesTotal: user.enquiriesTotal,
      livenessCompleted: user.livenessCompleted,
      savedCompanionIds: savedRows.map((s) => s.companion_id),
      whatsappOptIn: user.whatsappOptIn,
      whatsappNumber: user.whatsappNumber,
      token,
    };
  },

  async getAdminStatus() {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE);
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('admin_credentials')
        .select('id')
        .eq('id', 1)
        .maybeSingle();
      const dbClaimed = !error && Boolean(data);
      return {
        adminConfigured: envConfigured || dbClaimed,
        source: envConfigured ? ('env' as const) : dbClaimed ? ('claimed' as const) : ('unclaimed' as const),
        storageReady: !error,
      };
    }
    if (!isSqliteAvailable()) {
      return {
        adminConfigured: envConfigured,
        source: envConfigured ? ('env' as const) : ('unclaimed' as const),
        storageReady: false,
      };
    }
    const dbClaimed = Boolean(db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get());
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
      const { data: existing, error: lookupError } = await sb
        .from('admin_credentials')
        .select('id')
        .eq('id', 1)
        .maybeSingle();
      if (lookupError) {
        throw new Error(
          `Supabase table error (${lookupError.message}). Run supabase/migrations/0002_production_full_schema_and_auth.sql in Supabase SQL Editor.`
        );
      }
      if (existing) throw new Error('ADMIN_ALREADY_CLAIMED');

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
              phone: '+918041227788',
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
    if (existing) throw new Error('ADMIN_ALREADY_CLAIMED');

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
    const adminEmail = cleanEmail || claimed?.email || 'admin@sathisarthi.com';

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
          phone: '+918041227788',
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
          phone: '+918041227788',
          city: 'Bengaluru',
          kycStatus: 'KYC Verified',
          livenessCompleted: true,
          planKey: 'customer-patron',
          enquiriesRemaining: 100,
          enquiriesTotal: 100,
          whatsappOptIn: true,
          whatsappNumber: '+918041227788',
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
    const sb = getSupabaseAdmin();

    if (sb) {
      if (trimmed.includes('@')) {
        const { data } = await sb
          .from('users')
          .select('*')
          .eq('email', lowerEmail)
          .eq('is_deleted', false)
          .maybeSingle();
        return data || undefined;
      }
      const { data } = await sb
        .from('users')
        .select('*')
        .or(`phone.eq.${normalizedPhone},phone.eq.${trimmed}`)
        .eq('is_deleted', false)
        .maybeSingle();
      return data || undefined;
    }

    if (!isSqliteAvailable()) return undefined;

    const rows = db
      .prepare('SELECT * FROM users WHERE is_deleted = 0')
      .all() as Record<string, unknown>[];
    return rows.find((r) => {
      const rEmail = String(r.email || '').toLowerCase();
      const rPhone = normalizePhone(String(r.phone || ''));
      return (
        (rEmail && rEmail === lowerEmail) ||
        (rPhone && normalizedPhone && rPhone === normalizedPhone) ||
        String(r.phone || '') === trimmed
      );
    });
  },

  async registerLocalUser(params: {
    name: string;
    email?: string;
    phone?: string;
    password: string;
    city: string;
  }): Promise<{ user?: AuthedUser; conflict?: string }> {
    const cleanEmail = params.email?.trim().toLowerCase() || '';
    const cleanPhone = params.phone ? normalizePhone(params.phone) : '';
    const passHash = hashPassword(params.password);
    const now = new Date().toISOString();
    const userId = `usr-${crypto.randomBytes(6).toString('hex')}`;
    const sb = getSupabaseAdmin();

    if (!sb && !isSqliteAvailable()) {
      throw new Error('STORAGE_UNAVAILABLE');
    }

    if (sb) {
      if (cleanEmail) {
        const { data: ex } = await sb.from('users').select('id').eq('email', cleanEmail).maybeSingle();
        if (ex) return { conflict: 'An account with this email already exists.' };
      }
      if (cleanPhone) {
        const { data: ex } = await sb.from('users').select('id').eq('phone', cleanPhone).maybeSingle();
        if (ex) return { conflict: 'An account with this mobile number already exists.' };
      }

      const { data: inserted, error } = await sb
        .from('users')
        .insert({
          id: userId,
          role: 'customer',
          display_name: params.name,
          email: cleanEmail || null,
          phone: cleanPhone || null,
          password_hash: passHash,
          city: params.city,
          kyc_status: 'KYC Verified',
          liveness_completed: false,
          active_plan_key: 'customer-free',
          enquiries_remaining: 2,
          enquiries_total: 2,
          created_at: now,
        })
        .select('*')
        .single();
      if (error) throw new Error(error.message);
      return { user: toAuthedUser(inserted) };
    }

    if (cleanEmail) {
      const ex = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
      if (ex) return { conflict: 'An account with this email already exists.' };
    }
    if (cleanPhone) {
      const existingUsers = db.prepare('SELECT id, phone FROM users').all() as { id: string; phone: string }[];
      if (existingUsers.some((u) => normalizePhone(u.phone) === cleanPhone)) {
        return { conflict: 'An account with this mobile number already exists.' };
      }
    }

    const sqliteEmail = cleanEmail || `phone-${cleanPhone.replace(/\D/g, '')}@phone.sathi.local`;
    db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total, created_at
      ) VALUES (?, 'customer', ?, ?, ?, ?, ?, 'KYC Verified', 0, 'customer-free', 2, 2, ?)
    `).run(userId, params.name, sqliteEmail, cleanPhone, passHash, params.city, now);

    return {
      user: {
        id: userId,
        role: 'customer',
        displayName: params.name,
        email: cleanEmail,
        phone: cleanPhone,
        city: params.city,
        kycStatus: 'KYC Verified',
        livenessCompleted: false,
        planKey: 'customer-free',
        enquiriesRemaining: 2,
        enquiriesTotal: 2,
        whatsappOptIn: true,
        whatsappNumber: cleanPhone,
      },
    };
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
      const [{ data: compRows, error: compErr }, { data: revRows }] = await Promise.all([
        sb
          .from('companions')
          .select('*')
          .eq('status', 'approved')
          .order('is_sponsored', { ascending: false })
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
      if (compErr) return INITIAL_COMPANIONS;
      return (compRows || []).map((row) =>
        hydrateCompanion(row, revMap.get(String(row.id)) || [], true)
      );
    }

    if (!isSqliteAvailable()) return INITIAL_COMPANIONS;

    const rows = db
      .prepare(`SELECT * FROM companions WHERE status = 'approved' ORDER BY is_sponsored DESC, vetting_tier DESC, rating DESC`)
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
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: row } = await sb
        .from('companions')
        .select('*')
        .eq('status', 'approved')
        .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
        .maybeSingle();
      if (!row) {
        return INITIAL_COMPANIONS.find((c) => c.slug === slugOrId || c.id === slugOrId) || null;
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
    const defaultAvatar = JAIPUR_VENUES[0].image;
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
          neighborhood_key: 'c-scheme',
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
          preferred_venues_json: ['Caffé Palladio', 'Jawahar Kala Kendra'],
          avatar: defaultAvatar,
          avatar_alt: `Verified applicant portrait for ${d.name}`,
          available_today: d.availableToday,
          weekend_only: false,
          member_since: 'Nov 2026',
          completion_rate: 'New Applicant',
          avg_response: '~20 Minutes',
          public_spots_json: JAIPUR_VENUES,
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
      ) VALUES (?, ?, ?, 'pending_review', 0, 0, 1, ?, ?, ?, ?, ?, 'c-scheme', 5.0, 0, ?, 2, 2, 'DigiLocker Pending Review', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'Nov 2026', 'New Applicant', '~20 Minutes', ?, ?, ?, ?)
    `).run(
      id,
      slug,
      ownerUserId,
      d.name,
      d.age,
      d.tagline,
      d.city,
      `${d.neighborhood}, ${d.city}`,
      d.hourlyRate,
      JSON.stringify(d.languages),
      d.bio,
      d.bio,
      JSON.stringify(d.activities.map((a) => `✨ ${a}`)),
      JSON.stringify(d.activities),
      JSON.stringify(d.activities),
      JSON.stringify(['Caffé Palladio', 'Jawahar Kala Kendra']),
      defaultAvatar,
      `Verified applicant portrait for ${d.name}`,
      d.availableToday ? 1 : 0,
      JSON.stringify(JAIPUR_VENUES),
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

  async listBookingsForUser(user: AuthedUser): Promise<BookingRecord[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const query = sb.from('bookings').select('*').order('created_at', { ascending: false });
      const { data: rows } =
        user.role === 'admin'
          ? await query
          : await query.or(`customer_id.eq.${user.id},companion_id.eq.${user.id}`);
      return (rows || []).map((r) => hydrateBooking(r, true));
    }

    const rows =
      user.role === 'admin'
        ? (db.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all() as Record<string, unknown>[])
        : (db
            .prepare('SELECT * FROM bookings WHERE customer_id = ? OR companion_id = ? ORDER BY rowid DESC')
            .all(user.id, user.id) as Record<string, unknown>[]);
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
    acceptingBookings: boolean;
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
        .select('id, owner_user_id, accepting_bookings, name, tagline, avatar, city, neighborhood, rating, review_count, hourly_rate_inr')
        .eq('id', companionId)
        .eq('status', 'approved')
        .maybeSingle();
      if (!data) return null;
      return {
        id: String(data.id),
        ownerUserId: data.owner_user_id ? String(data.owner_user_id) : undefined,
        acceptingBookings: data.accepting_bookings !== false,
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
      acceptingBookings: row.accepting_bookings !== 0 && row.accepting_bookings !== false,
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
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb
        .from('bookings')
        .update({
          status: nextStatus,
          payment_status: paymentNext,
          remaining_minutes: remainingMinutes,
        })
        .eq('id', bookingId);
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
      'UPDATE bookings SET status = ?, payment_status = ?, remaining_minutes = ? WHERE id = ?'
    ).run(nextStatus, paymentNext, remainingMinutes, bookingId);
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
        landmarkImage: m.landmark_image ? String(m.landmark_image) : undefined,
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
      landmarkImage: m.landmark_image ? String(m.landmark_image) : undefined,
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
        .update({ liveness_completed: true, kyc_status: 'KYC Verified' })
        .eq('id', userId);
      return;
    }
    db.prepare(`UPDATE users SET liveness_completed = 1, kyc_status = 'KYC Verified' WHERE id = ?`).run(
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
        clientAvatar: String(row.client_avatar),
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
      clientAvatar: String(row.client_avatar),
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
      const { data, error } = await sb
        .from('subscription_plans')
        .select('*')
        .eq('active', true)
        .order('monthly_price_inr', { ascending: true });
      if (error) return INITIAL_SUBSCRIPTION_PLANS;
      return (data || [])
        .map((p) => ({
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
          sortOrder: p.sort_order !== undefined ? Number(p.sort_order) : 10,
        }))
        .sort((a, b) => (a.sortOrder ?? 10) - (b.sortOrder ?? 10) || a.monthlyPriceInr - b.monthlyPriceInr);
    }

    if (!isSqliteAvailable()) return INITIAL_SUBSCRIPTION_PLANS;

    const rows = db
      .prepare('SELECT * FROM subscription_plans WHERE active = 1 ORDER BY sort_order ASC, monthly_price_inr ASC')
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
      sortOrder: p.sort_order !== undefined ? Number(p.sort_order) : 10,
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

  async getAdminOverview() {
    const sb = getSupabaseAdmin();
    if (sb) {
      const [
        { data: compRows },
        { data: revRows },
        { data: bookingRows },
        { data: ticketRows },
        { data: auditRows },
        { count: userCount },
      ] = await Promise.all([
        sb.from('companions').select('*').order('created_at', { ascending: false }),
        sb.from('reviews').select('*').eq('boundary_flagged', false),
        sb.from('bookings').select('*').order('created_at', { ascending: false }),
        sb.from('support_tickets').select('*').order('created_at', { ascending: false }),
        sb.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
        sb.from('users').select('id', { count: 'exact', head: true }),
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

      return {
        metrics: {
          totalUsers: userCount ?? 0,
          approvedCompanions: allCompanions.filter((c) => c.status === 'approved').length,
          pendingCompanions: allCompanions.filter((c) => c.status === 'pending_review').length,
          totalBookings: (bookingRows || []).length,
          openTickets: (ticketRows || []).filter((t) => t.status !== 'resolved').length,
        },
        companions: allCompanions,
        bookings: bookingRows || [],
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
    const totalUsers = (db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number })
      .count;

    return {
      metrics: {
        totalUsers,
        approvedCompanions: allCompanions.filter((c) => c.status === 'approved').length,
        pendingCompanions: allCompanions.filter((c) => c.status === 'pending_review').length,
        totalBookings: allBookings.length,
        openTickets: tickets.filter((t) => t.status !== 'resolved').length,
      },
      companions: allCompanions,
      bookings: allBookings,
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
        name: String(exists.name || ''),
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
};
