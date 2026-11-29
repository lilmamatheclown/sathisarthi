-- Sathi (सार्थी) — Strictly Platonic Social Companionship Marketplace
-- PostgreSQL Reference Migration with RLS & Double-Booking Exclusion Constraint

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('customer', 'companion', 'moderator', 'admin')),
  display_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  city TEXT NOT NULL,
  kyc_status TEXT NOT NULL DEFAULT 'KYC Verified',
  liveness_completed BOOLEAN NOT NULL DEFAULT FALSE,
  active_plan_key TEXT NOT NULL DEFAULT 'customer-free',
  enquiries_remaining INTEGER NOT NULL DEFAULT 2,
  enquiries_total INTEGER NOT NULL DEFAULT 2,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS companions (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  owner_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'pending_review', 'approved', 'changes_requested', 'suspended')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  is_sponsored BOOLEAN NOT NULL DEFAULT FALSE,
  accepting_bookings BOOLEAN NOT NULL DEFAULT TRUE,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 18),
  tagline TEXT NOT NULL,
  city TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  neighborhood_key TEXT NOT NULL,
  rating NUMERIC(3,2) NOT NULL DEFAULT 5.00,
  review_count INTEGER NOT NULL DEFAULT 0,
  hourly_rate_inr INTEGER NOT NULL CHECK (hourly_rate_inr >= 300),
  min_hours INTEGER NOT NULL DEFAULT 2,
  vetting_tier SMALLINT NOT NULL CHECK (vetting_tier BETWEEN 1 AND 4),
  verification_label TEXT NOT NULL,
  languages TEXT[] NOT NULL DEFAULT ARRAY['English', 'Hindi'],
  bio TEXT NOT NULL,
  extended_bio TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES users(id),
  companion_id TEXT NOT NULL REFERENCES companions(id),
  activity_title TEXT NOT NULL,
  venue_name TEXT NOT NULL,
  date_label TEXT NOT NULL,
  time_range TEXT NOT NULL,
  slot_window TSTZRANGE,
  duration_hours INTEGER NOT NULL CHECK (duration_hours BETWEEN 1 AND 12),
  base_fee_inr INTEGER NOT NULL,
  platform_fee_inr INTEGER NOT NULL,
  gst_fee_inr INTEGER NOT NULL,
  escrow_amount_inr INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'authorized_test', 'settled', 'refunded')),
  status TEXT NOT NULL CHECK (status IN ('requested', 'live', 'upcoming', 'past', 'cancelled', 'declined')),
  reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevent overlapping active bookings for the same companion when slot_window is populated
ALTER TABLE bookings
  DROP CONSTRAINT IF EXISTS bookings_no_overlap_active;
ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlap_active
  EXCLUDE USING gist (
    companion_id WITH =,
    slot_window WITH &&
  )
  WHERE (status IN ('requested', 'upcoming', 'live'));

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id),
  companion_id TEXT NOT NULL REFERENCES companions(id),
  author_user_id TEXT NOT NULL REFERENCES users(id),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  tags TEXT[] NOT NULL DEFAULT '{}',
  comment TEXT NOT NULL,
  boundary_flagged BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  booking_ref TEXT,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open', 'in_review', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Row-Level Security Policies (for Supabase / PostgreSQL deployments)
ALTER TABLE companions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_approved_companions ON companions;
CREATE POLICY public_read_approved_companions
  ON companions FOR SELECT
  USING (status = 'approved');

DROP POLICY IF EXISTS participant_read_bookings ON bookings;
CREATE POLICY participant_read_bookings
  ON bookings FOR SELECT
  USING (auth.uid()::text = customer_id OR auth.uid()::text = companion_id);

DROP POLICY IF EXISTS customer_create_booking ON bookings;
CREATE POLICY customer_create_booking
  ON bookings FOR INSERT
  WITH CHECK (auth.uid()::text = customer_id);
