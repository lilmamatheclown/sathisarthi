import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { INITIAL_SUBSCRIPTION_PLANS } from '../src/data/cmsContent';
import {
  INITIAL_BOOKINGS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_COMPANIONS,
  INITIAL_INCOMING_REQUEST,
} from '../src/data/sathiData';
import {
  DEFAULT_NOTIFICATION_CONFIG,
  DEFAULT_PAYMENT_CONFIG,
} from '../src/utils/marketplaceConfig';

const require = createRequire(import.meta.url);

type SqliteStatement = {
  run: (...params: unknown[]) => { changes?: number | bigint; lastInsertRowid?: number | bigint };
  get: (...params: unknown[]) => Record<string, unknown> | undefined;
  all: (...params: unknown[]) => Record<string, unknown>[];
};

type SqliteDb = {
  exec: (sql: string) => void;
  prepare: (sql: string) => SqliteStatement;
  close: () => void;
};

let sqliteInstance: SqliteDb | null = null;
let sqliteUnavailableReason: string | null = null;

export function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
}

export function getSqliteDb(): SqliteDb | null {
  if (isProductionRuntime()) {
    sqliteUnavailableReason = 'Local SQLite disabled in production/Vercel runtime. Configure Supabase PostgreSQL.';
    return null;
  }
  if (sqliteInstance) return sqliteInstance;
  if (sqliteUnavailableReason) return null;

  try {
    const sqliteBuiltin = ['node', 'sqlite'].join(':');
    const sqliteMod = require(sqliteBuiltin) as { DatabaseSync: new (path: string) => SqliteDb };
    const explicitPath = process.env.SATHI_SQLITE_PATH?.trim();
    const targetPath = explicitPath || path.join(path.resolve(process.cwd(), 'data'), 'sathi.db');
    const targetDir = path.dirname(targetPath);

    if (explicitPath !== ':memory:' && !fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const instance = new sqliteMod.DatabaseSync(targetPath);
    initSqliteSchema(instance);
    sqliteInstance = instance;
    return sqliteInstance;
  } catch (err) {
    sqliteUnavailableReason =
      err instanceof Error ? err.message : 'node:sqlite unavailable on this runtime';
    return null;
  }
}

export function isSqliteAvailable(): boolean {
  if (isProductionRuntime()) return false;
  return Boolean(getSqliteDb());
}

function requireSqliteDb(): SqliteDb {
  const instance = getSqliteDb();
  if (!instance) {
    throw new Error(
      'Database not configured for serverless runtime. Set SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) in Vercel Environment Variables.'
    );
  }
  return instance;
}

export const db = new Proxy({} as SqliteDb, {
  get(_target, prop) {
    const instance = requireSqliteDb();
    const val = (instance as unknown as Record<PropertyKey, unknown>)[prop];
    return typeof val === 'function' ? val.bind(instance) : val;
  },
});

function initSqliteSchema(instance: SqliteDb): void {
  instance.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    auth_user_id TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'companion', 'moderator', 'admin')),
    display_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT 'Jaipur',
    kyc_status TEXT NOT NULL DEFAULT 'Pending',
    liveness_completed INTEGER NOT NULL DEFAULT 0,
    age_confirmed INTEGER NOT NULL DEFAULT 1,
    platonic_consent INTEGER NOT NULL DEFAULT 1,
    active_plan_key TEXT NOT NULL DEFAULT 'customer-plus',
    enquiries_remaining INTEGER NOT NULL DEFAULT 4,
    enquiries_total INTEGER NOT NULL DEFAULT 10,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    role TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS admin_credentials (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    claimed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS companions (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    owner_user_id TEXT,
    status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('draft', 'pending_review', 'approved', 'changes_requested', 'suspended')),
    is_demo INTEGER NOT NULL DEFAULT 1,
    is_sponsored INTEGER NOT NULL DEFAULT 0,
    accepting_bookings INTEGER NOT NULL DEFAULT 1,
    name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 18),
    tagline TEXT NOT NULL,
    city TEXT NOT NULL,
    neighborhood TEXT NOT NULL,
    neighborhood_key TEXT NOT NULL,
    rating REAL NOT NULL DEFAULT 5.0,
    review_count INTEGER NOT NULL DEFAULT 0,
    hourly_rate INTEGER NOT NULL CHECK (hourly_rate >= 500 AND hourly_rate <= 5000),
    min_hours INTEGER NOT NULL DEFAULT 2,
    vetting_tier INTEGER NOT NULL DEFAULT 3,
    verification_label TEXT NOT NULL,
    languages_json TEXT NOT NULL,
    bio TEXT NOT NULL,
    extended_bio TEXT NOT NULL,
    interests_json TEXT NOT NULL,
    activities_json TEXT NOT NULL,
    activity_categories_json TEXT NOT NULL,
    preferred_venues_json TEXT NOT NULL,
    avatar TEXT NOT NULL,
    avatar_alt TEXT NOT NULL,
    available_today INTEGER NOT NULL DEFAULT 1,
    weekend_only INTEGER NOT NULL DEFAULT 0,
    member_since TEXT NOT NULL,
    completion_rate TEXT NOT NULL,
    avg_response TEXT NOT NULL,
    public_spots_json TEXT NOT NULL,
    permitted_activities_json TEXT NOT NULL,
    availability_matrix_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_companions_status_city ON companions(status, city);

  CREATE TABLE IF NOT EXISTS saved_profiles (
    user_id TEXT NOT NULL,
    companion_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, companion_id)
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    companion_id TEXT NOT NULL,
    companion_name TEXT NOT NULL,
    companion_role TEXT NOT NULL,
    companion_avatar TEXT NOT NULL,
    companion_rating REAL NOT NULL,
    companion_walks INTEGER NOT NULL,
    activity_title TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    venue_area TEXT NOT NULL,
    date_label TEXT NOT NULL,
    time_range TEXT NOT NULL,
    duration_hours REAL NOT NULL,
    base_fee INTEGER NOT NULL,
    platform_fee INTEGER NOT NULL,
    gst_fee INTEGER NOT NULL,
    escrow_amount INTEGER NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'authorized_test',
    status TEXT NOT NULL CHECK (status IN ('requested', 'live', 'upcoming', 'past', 'cancelled', 'declined')),
    remaining_minutes INTEGER,
    coordinates TEXT,
    reviewed INTEGER NOT NULL DEFAULT 0,
    idempotency_key TEXT UNIQUE,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id, status);
  CREATE INDEX IF NOT EXISTS idx_bookings_companion ON bookings(companion_id, status);

  CREATE TABLE IF NOT EXISTS booking_events (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    actor_user_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    booking_id TEXT NOT NULL,
    sender_user_id TEXT,
    sender TEXT NOT NULL CHECK (sender IN ('companion', 'user', 'system')),
    text TEXT NOT NULL,
    time_label TEXT NOT NULL,
    status TEXT,
    landmark_image TEXT,
    landmark_label TEXT,
    system_title TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    booking_id TEXT UNIQUE NOT NULL,
    companion_id TEXT NOT NULL,
    author_user_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    initials TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    tags_json TEXT NOT NULL,
    comment TEXT NOT NULL,
    activity_title TEXT NOT NULL,
    duration_label TEXT NOT NULL,
    boundary_flagged INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS incoming_requests (
    id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_avatar TEXT NOT NULL,
    verification_note TEXT NOT NULL,
    escrow_amount INTEGER NOT NULL,
    activity_title TEXT NOT NULL,
    date_time_label TEXT NOT NULL,
    duration_label TEXT NOT NULL,
    venue_name TEXT NOT NULL,
    client_note TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'reschedule_sent'))
  );

  CREATE TABLE IF NOT EXISTS subscription_plans (
    key TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    audience TEXT NOT NULL CHECK (audience IN ('customer', 'companion')),
    monthly_price_inr INTEGER NOT NULL,
    annual_price_inr INTEGER NOT NULL,
    badge TEXT NOT NULL,
    highlighted INTEGER NOT NULL DEFAULT 0,
    enquiries_limit INTEGER NOT NULL,
    features_json TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    category TEXT NOT NULL,
    booking_ref TEXT,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS payment_provider_events (
    event_id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    event_type TEXT NOT NULL,
    payload_summary TEXT NOT NULL,
    processed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id TEXT PRIMARY KEY,
    actor_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS platform_settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_by TEXT NOT NULL DEFAULT 'system',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_popups (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    badge_text TEXT NOT NULL DEFAULT 'Update',
    popup_type TEXT NOT NULL DEFAULT 'announcement',
    theme_tone TEXT NOT NULL DEFAULT 'terracotta',
    layout TEXT NOT NULL DEFAULT 'center_modal',
    image_url TEXT NOT NULL DEFAULT '',
    cta_label TEXT NOT NULL DEFAULT 'Explore Now',
    cta_action_type TEXT NOT NULL DEFAULT 'route',
    cta_target TEXT NOT NULL DEFAULT '/companions',
    secondary_cta_label TEXT NOT NULL DEFAULT 'Dismiss',
    target_routes_json TEXT NOT NULL DEFAULT '["all"]',
    target_city TEXT NOT NULL DEFAULT 'All',
    target_audience TEXT NOT NULL DEFAULT 'all',
    trigger_mode TEXT NOT NULL DEFAULT 'immediate',
    delay_seconds INTEGER NOT NULL DEFAULT 0,
    frequency TEXT NOT NULL DEFAULT 'once_per_session',
    dismissible INTEGER NOT NULL DEFAULT 1,
    priority INTEGER NOT NULL DEFAULT 10,
    starts_at TEXT NOT NULL DEFAULT '',
    ends_at TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal',
    cta_label TEXT NOT NULL DEFAULT '',
    cta_route TEXT NOT NULL DEFAULT '',
    read INTEGER NOT NULL DEFAULT 0,
    whatsapp_status TEXT NOT NULL DEFAULT 'queued_wa_link',
    whatsapp_link TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications(user_id, created_at);

  CREATE TABLE IF NOT EXISTS whatsapp_dispatch_logs (
    id TEXT PRIMARY KEY,
    notification_id TEXT NOT NULL DEFAULT '',
    recipient_phone TEXT NOT NULL,
    recipient_name TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL,
    message_text TEXT NOT NULL,
    status TEXT NOT NULL,
    provider TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    whatsapp_link TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  `);

  try {
    instance.exec(`ALTER TABLE users ADD COLUMN auth_user_id TEXT UNIQUE`);
  } catch {
    // column already exists
  }
  try {
    instance.exec(`ALTER TABLE users ADD COLUMN whatsapp_opt_in INTEGER NOT NULL DEFAULT 1`);
  } catch {
    // column already exists
  }
  try {
    instance.exec(`ALTER TABLE users ADD COLUMN whatsapp_number TEXT NOT NULL DEFAULT ''`);
  } catch {
    // column already exists
  }

  const alterMigrations = [
    `ALTER TABLE admin_popups ADD COLUMN promo_code TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE admin_popups ADD COLUMN accent_color TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE admin_popups ADD COLUMN max_width TEXT NOT NULL DEFAULT 'md'`,
    `ALTER TABLE admin_popups ADD COLUMN show_backdrop INTEGER NOT NULL DEFAULT 1`,
    `ALTER TABLE subscription_plans ADD COLUMN description TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE subscription_plans ADD COLUMN commission_note TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE subscription_plans ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 100`,
    `ALTER TABLE users ADD COLUMN gender TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN age INTEGER`,
    `ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN photos_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE users ADD COLUMN address TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN neighborhood TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN pincode TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN bio TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN profession TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN interests_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE users ADD COLUMN languages_json TEXT NOT NULL DEFAULT '[]'`,
    `ALTER TABLE users ADD COLUMN looking_for TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN emergency_contact_name TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN emergency_contact_phone TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN legal_name TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN pronouns TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN dob TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN state TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN country TEXT NOT NULL DEFAULT 'India'`,
    `ALTER TABLE users ADD COLUMN restricted_booking INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN moderation_note TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE users ADD COLUMN email_verified INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE users ADD COLUMN phone_verified INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE companions ADD COLUMN admin_created INTEGER NOT NULL DEFAULT 0`,
    `ALTER TABLE companions ADD COLUMN created_by_admin TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE companions ADD COLUMN claim_token_hash TEXT`,
    `ALTER TABLE companions ADD COLUMN claimed_at TEXT`,
    `ALTER TABLE bookings ADD COLUMN plan_key_applied TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE bookings ADD COLUMN rescheduled_from TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE bookings ADD COLUMN cancellation_reason TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE bookings ADD COLUMN cancelled_at TEXT`,
  ];
  for (const stmt of alterMigrations) {
    try {
      instance.exec(stmt);
    } catch {
      // column already exists
    }
  }

  instance.exec(`
  CREATE TABLE IF NOT EXISTS payment_orders (
    order_id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    booking_id TEXT,
    user_id TEXT NOT NULL,
    product_type TEXT NOT NULL DEFAULT 'physical_meetup',
    plan_key TEXT NOT NULL DEFAULT '',
    amount_inr INTEGER NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    status TEXT NOT NULL,
    provider_order_id TEXT NOT NULL DEFAULT '',
    provider_payment_id TEXT NOT NULL DEFAULT '',
    upi_ref TEXT NOT NULL DEFAULT '',
    receipt_url TEXT NOT NULL DEFAULT '',
    admin_note TEXT NOT NULL DEFAULT '',
    verified_by TEXT NOT NULL DEFAULT '',
    verified_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS refund_records (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    booking_id TEXT,
    user_id TEXT NOT NULL,
    amount_inr INTEGER NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL,
    provider_refund_id TEXT NOT NULL DEFAULT '',
    processed_by TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_reports (
    id TEXT PRIMARY KEY,
    reporter_user_id TEXT NOT NULL,
    target_user_id TEXT,
    target_companion_id TEXT,
    target_message_id TEXT,
    target_type TEXT NOT NULL,
    reason TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    evidence_url TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    resolution_note TEXT NOT NULL DEFAULT '',
    reviewed_by TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_blocks (
    id TEXT PRIMARY KEY,
    blocker_user_id TEXT NOT NULL,
    blocked_user_id TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    UNIQUE (blocker_user_id, blocked_user_id)
  );

  CREATE TABLE IF NOT EXISTS device_tokens (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    platform TEXT NOT NULL,
    device_label TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS account_deletion_requests (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    identifier TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    requested_at TEXT NOT NULL,
    processed_at TEXT
  );
  `);
}

export function normalizePhone(raw: string, defaultCountryCode = '+91'): string {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `${defaultCountryCode}${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  if (digits.length >= 8 && digits.length <= 15) {
    return `${defaultCountryCode}${digits}`;
  }
  return cleaned;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function seedDatabaseIfEmpty(): void {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get() as { count: number };
  if (userCount.count === 0) {
    const now = new Date().toISOString();
    const demoPassHash = hashPassword(crypto.randomBytes(16).toString('hex'));

    const insertUser = db.prepare(`
      INSERT INTO users (
        id, role, display_name, email, phone, password_hash, city,
        kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertUser.run(
      'usr-aarav-demo',
      'customer',
      'Aarav S.',
      'aarav.s@example.in',
      '+91 98*** **412',
      demoPassHash,
      'Jaipur',
      'Pending',
      0,
      'customer-plus',
      4,
      10,
      now
    );

    insertUser.run(
      'usr-aanya-demo',
      'companion',
      'Aanya S.',
      'aanya.s@example.in',
      '+91 98*** **811',
      demoPassHash,
      'Jaipur',
      'Pending',
      0,
      'companion-pro',
      200,
      200,
      now
    );

    db.prepare(`INSERT OR IGNORE INTO saved_profiles (user_id, companion_id, created_at) VALUES (?, ?, ?)`).run(
      'usr-aarav-demo',
      'aanya-s',
      now
    );
  }

  const existingCompanionIds = new Set(
    (db.prepare('SELECT id FROM companions').all() as { id: string }[]).map((r) => r.id)
  );
  const missingSeeds = INITIAL_COMPANIONS.filter((c) => !existingCompanionIds.has(c.id));
  if (missingSeeds.length > 0) {
    const now = new Date().toISOString();
    const insertComp = db.prepare(`
      INSERT OR IGNORE INTO companions (
        id, slug, owner_user_id, status, is_demo, is_sponsored, accepting_bookings,
        name, age, tagline, city, neighborhood, neighborhood_key, rating, review_count,
        hourly_rate, min_hours, vetting_tier, verification_label, languages_json,
        bio, extended_bio, interests_json, activities_json, activity_categories_json,
        preferred_venues_json, avatar, avatar_alt, available_today, weekend_only,
        member_since, completion_rate, avg_response, public_spots_json,
        permitted_activities_json, availability_matrix_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of missingSeeds) {
      insertComp.run(
        c.id,
        c.slug,
        c.id === 'aanya-s' ? 'usr-aanya-demo' : null,
        'approved',
        1,
        c.id === 'pooja-r' ? 1 : 0,
        1,
        c.name,
        c.age,
        c.tagline,
        c.city,
        c.neighborhood,
        c.neighborhoodKey,
        c.rating,
        c.reviewCount,
        c.hourlyRate,
        c.minHours,
        c.vettingTier,
        c.verificationLabel,
        JSON.stringify(c.languages),
        c.bio,
        c.extendedBio,
        JSON.stringify(c.interests),
        JSON.stringify(c.activities),
        JSON.stringify(c.activityCategories),
        JSON.stringify(c.preferredVenues),
        c.avatar,
        c.avatarAlt,
        c.availableToday ? 1 : 0,
        c.weekendOnly ? 1 : 0,
        c.memberSince,
        c.completionRate,
        c.avgResponse,
        JSON.stringify(c.publicSpots),
        JSON.stringify(c.permittedActivities),
        JSON.stringify(c.availabilityMatrix),
        now
      );

      for (const rev of c.reviews) {
        db.prepare(`
          INSERT OR IGNORE INTO reviews (
            id, booking_id, companion_id, author_user_id, author_name, initials,
            rating, tags_json, comment, activity_title, duration_label, boundary_flagged, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          rev.id,
          `seed-${rev.id}`,
          c.id,
          'usr-seed',
          rev.author,
          rev.initials,
          rev.rating,
          JSON.stringify(['Strictly Platonic']),
          rev.comment,
          rev.activity,
          rev.duration,
          0,
          rev.date
        );
      }
    }
  }

  const bookingCount = db.prepare('SELECT COUNT(*) AS count FROM bookings').get() as { count: number };
  if (bookingCount.count === 0) {
    const now = new Date().toISOString();
    const insertBk = db.prepare(`
      INSERT INTO bookings (
        id, customer_id, companion_id, companion_name, companion_role, companion_avatar,
        companion_rating, companion_walks, activity_title, venue_name, venue_area,
        date_label, time_range, duration_hours, base_fee, platform_fee, gst_fee,
        escrow_amount, payment_method, payment_status, status, remaining_minutes,
        coordinates, reviewed, idempotency_key, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const b of INITIAL_BOOKINGS) {
      const baseFee = Math.max(0, b.escrowAmount - 177);
      insertBk.run(
        b.id,
        'usr-aarav-demo',
        b.companionId,
        b.companionName,
        b.companionRole,
        b.companionAvatar,
        b.companionRating,
        b.companionWalks,
        b.activityTitle,
        b.venueName,
        b.venueArea,
        b.dateLabel,
        b.timeRange,
        b.durationHours,
        baseFee,
        150,
        27,
        b.escrowAmount,
        'UPI (Sandbox)',
        b.status === 'past' ? 'settled' : 'authorized_test',
        b.status,
        b.remainingMinutes ?? null,
        b.coordinates ?? null,
        b.reviewed ? 1 : 0,
        `seed-${b.id}`,
        now
      );
    }
  }

  const msgCount = db.prepare('SELECT COUNT(*) AS count FROM messages').get() as { count: number };
  if (msgCount.count === 0) {
    const now = new Date().toISOString();
    const insertMsg = db.prepare(`
      INSERT INTO messages (
        id, booking_id, sender_user_id, sender, text, time_label, status,
        landmark_image, landmark_label, system_title, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const m of INITIAL_CHAT_MESSAGES) {
      insertMsg.run(
        m.id,
        'STH-JP-8842',
        m.sender === 'user' ? 'usr-aarav-demo' : null,
        m.sender,
        m.text,
        m.time,
        m.status ?? null,
        m.landmarkImage ?? null,
        m.landmarkLabel ?? null,
        m.systemTitle ?? null,
        now
      );
    }
  }

  const reqCount = db.prepare('SELECT COUNT(*) AS count FROM incoming_requests').get() as { count: number };
  if (reqCount.count === 0) {
    const r = INITIAL_INCOMING_REQUEST;
    db.prepare(`
      INSERT INTO incoming_requests (
        id, client_name, client_avatar, verification_note, escrow_amount,
        activity_title, date_time_label, duration_label, venue_name, client_note, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      r.id,
      r.clientName,
      r.clientAvatar,
      r.verificationNote,
      r.escrowAmount,
      r.activityTitle,
      r.dateTimeLabel,
      r.durationLabel,
      r.venueName,
      r.clientNote,
      r.status
    );
  }

  const planCount = db.prepare('SELECT COUNT(*) AS count FROM subscription_plans').get() as { count: number };
  if (planCount.count === 0) {
    const insertPlan = db.prepare(`
      INSERT INTO subscription_plans (
        key, name, audience, monthly_price_inr, annual_price_inr,
        badge, highlighted, enquiries_limit, features_json, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of INITIAL_SUBSCRIPTION_PLANS) {
      insertPlan.run(
        p.key,
        p.name,
        p.audience,
        p.monthlyPriceInr,
        p.annualPriceInr,
        p.badge,
        p.highlighted ? 1 : 0,
        p.enquiriesLimit,
        JSON.stringify(p.features),
        p.active ? 1 : 0
      );
    }
  }

  const now = new Date().toISOString();
  db.prepare(
    `INSERT OR IGNORE INTO platform_settings (key, value_json, updated_by, updated_at) VALUES (?, ?, 'system', ?)`
  ).run('payment_config', JSON.stringify(DEFAULT_PAYMENT_CONFIG), now);

  db.prepare(
    `INSERT OR IGNORE INTO platform_settings (key, value_json, updated_by, updated_at) VALUES (?, ?, 'system', ?)`
  ).run('notification_config', JSON.stringify(DEFAULT_NOTIFICATION_CONFIG), now);

  const notifCount = db.prepare('SELECT COUNT(*) AS count FROM user_notifications').get() as {
    count: number;
  };
  if (notifCount.count === 0) {
    db.prepare(`
      INSERT INTO user_notifications (
        id, user_id, type, title, body, priority, cta_label, cta_route, read, whatsapp_status, whatsapp_link, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'queued_wa_link', ?, ?)
    `).run(
      'ntf-welcome-1',
      'usr-aarav-demo',
      'meetup_live_checkin',
      'Active Meetup Check-In: Aanya S.',
      'The Stepwell Cafe public courtyard geofence is active for booking STH-JP-8842.',
      'important',
      'Open Live Hub',
      '/dashboard',
      'https://wa.me/918041227788?text=Sathi%20Active%20Meetup%20Check-In%20STH-JP-8842',
      now
    );
  }
}
