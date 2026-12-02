-- SathiSarthi (Apni Vibe. Apne Log.) — Phase 2 Production Hardening Migration
-- Forward-only, idempotent migration. Run in Supabase SQL Editor AFTER 0005_user_rich_profiles.sql.

-- 1. Extend public.users with verification workflow, privacy separation & moderation fields
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS legal_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS pronouns TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS dob DATE,
  ADD COLUMN IF NOT EXISTS state TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS restricted_booking BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS moderation_note TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Never default newly registered users to 'KYC Verified'
ALTER TABLE public.users ALTER COLUMN kyc_status SET DEFAULT 'Pending';

-- Update Supabase Auth user-sync trigger to assign Pending (NOT auto KYC Verified)
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT;
  v_city TEXT;
  v_user_id TEXT;
BEGIN
  v_name := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'display_name', ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
    NULLIF(NEW.phone, ''),
    'SathiSarthi Member'
  );
  v_city := COALESCE(NULLIF(NEW.raw_user_meta_data->>'city', ''), 'Jaipur');
  v_user_id := 'usr-' || replace(NEW.id::text, '-', '');

  IF NEW.email IS NOT NULL THEN
    UPDATE public.users
    SET auth_user_id = NEW.id,
        email_verified = public.users.email_verified OR (NEW.email_confirmed_at IS NOT NULL)
    WHERE LOWER(email) = LOWER(NEW.email) AND auth_user_id IS NULL;
    IF FOUND THEN
      RETURN NEW;
    END IF;
  END IF;

  INSERT INTO public.users (
    id, auth_user_id, role, display_name, email, phone, password_hash, city,
    kyc_status, liveness_completed, phone_verified, email_verified,
    active_plan_key, enquiries_remaining, enquiries_total, created_at
  ) VALUES (
    v_user_id,
    NEW.id,
    'customer',
    v_name,
    LOWER(NEW.email),
    NEW.phone,
    '',
    v_city,
    'Pending',
    FALSE,
    NEW.phone_confirmed_at IS NOT NULL,
    NEW.email_confirmed_at IS NOT NULL,
    'customer-free',
    2,
    2,
    NOW()
  )
  ON CONFLICT (auth_user_id) DO UPDATE SET
    email = COALESCE(EXCLUDED.email, public.users.email),
    phone = COALESCE(EXCLUDED.phone, public.users.phone),
    phone_verified = public.users.phone_verified OR EXCLUDED.phone_verified,
    email_verified = public.users.email_verified OR EXCLUDED.email_verified;

  RETURN NEW;
END;
$$;

-- 2. Admin-created Companion traceability & safe invite claim fields
ALTER TABLE public.companions
  ADD COLUMN IF NOT EXISTS admin_created BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS created_by_admin TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS claim_token_hash TEXT,
  ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ;

-- 3. Extend public.bookings for historical plan snapshots, reschedules & cancellations
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS plan_key_applied TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS rescheduled_from TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS cancellation_reason TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;

-- Widen bookings payment_status check safely to support real gateway + manual UPI verification states
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_payment_status_check;
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_payment_status_check
  CHECK (payment_status IN (
    'created', 'pending', 'pending_verification', 'authorized',
    'authorized_test', 'captured', 'settled', 'failed',
    'cancelled', 'refunded', 'partially_refunded', 'disputed'
  ));

-- 4. Authoritative Payment Orders & Refunds Ledger
CREATE TABLE IF NOT EXISTS public.payment_orders (
  order_id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  booking_id TEXT REFERENCES public.bookings(id) ON DELETE SET NULL,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_type TEXT NOT NULL DEFAULT 'physical_meetup'
    CHECK (product_type IN ('physical_meetup', 'digital_subscription')),
  plan_key TEXT NOT NULL DEFAULT '',
  amount_inr INTEGER NOT NULL CHECK (amount_inr >= 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN (
    'created', 'pending', 'pending_verification', 'authorized',
    'authorized_test', 'captured', 'settled', 'failed',
    'cancelled', 'refunded', 'partially_refunded', 'disputed'
  )),
  provider_order_id TEXT NOT NULL DEFAULT '',
  provider_payment_id TEXT NOT NULL DEFAULT '',
  upi_ref TEXT NOT NULL DEFAULT '',
  receipt_url TEXT NOT NULL DEFAULT '',
  admin_note TEXT NOT NULL DEFAULT '',
  verified_by TEXT NOT NULL DEFAULT '',
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_orders_user ON public.payment_orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_orders_booking ON public.payment_orders (booking_id);
CREATE INDEX IF NOT EXISTS idx_payment_orders_status ON public.payment_orders (status);

CREATE TABLE IF NOT EXISTS public.refund_records (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.payment_orders(order_id) ON DELETE CASCADE,
  booking_id TEXT REFERENCES public.bookings(id) ON DELETE SET NULL,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount_inr INTEGER NOT NULL CHECK (amount_inr >= 0),
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('requested', 'processed', 'rejected')),
  provider_refund_id TEXT NOT NULL DEFAULT '',
  processed_by TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_refunds_user ON public.refund_records (user_id, created_at DESC);

-- 5. Safety, Reporting, Blocking & Account Deletion Tables
CREATE TABLE IF NOT EXISTS public.user_reports (
  id TEXT PRIMARY KEY,
  reporter_user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  target_companion_id TEXT REFERENCES public.companions(id) ON DELETE SET NULL,
  target_message_id TEXT,
  target_type TEXT NOT NULL CHECK (target_type IN ('user', 'companion', 'message', 'booking')),
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  evidence_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')),
  resolution_note TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_reports_status ON public.user_reports (status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.user_blocks (
  id TEXT PRIMARY KEY,
  blocker_user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  blocked_user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blocker_user_id, blocked_user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_blocks_blocker ON public.user_blocks (blocker_user_id);

CREATE TABLE IF NOT EXISTS public.device_tokens (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('android', 'ios', 'web')),
  device_label TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_device_tokens_user ON public.device_tokens (user_id);

CREATE TABLE IF NOT EXISTS public.account_deletion_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  identifier TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rejected')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- Additional helpful performance indexes on core tables
CREATE INDEX IF NOT EXISTS idx_companions_status_city ON public.companions (status, city);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON public.bookings (customer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_companion ON public.bookings (companion_id, date_label);
CREATE INDEX IF NOT EXISTS idx_messages_booking ON public.messages (booking_id, created_at DESC);

-- 6. Strict Row Level Security (Zero leakage of private PII, roles, or payment state)
ALTER TABLE public.companions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_provider_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_approved_companions ON public.companions;
CREATE POLICY public_read_approved_companions
  ON public.companions FOR SELECT
  USING (status = 'approved');

DROP POLICY IF EXISTS public_read_safe_reviews ON public.reviews;
CREATE POLICY public_read_safe_reviews
  ON public.reviews FOR SELECT
  USING (boundary_flagged = FALSE);

DROP POLICY IF EXISTS user_read_own_bookings ON public.bookings;
CREATE POLICY user_read_own_bookings
  ON public.bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = bookings.customer_id AND u.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS user_read_own_payment_orders ON public.payment_orders;
CREATE POLICY user_read_own_payment_orders
  ON public.payment_orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = payment_orders.user_id AND u.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS user_manage_own_blocks ON public.user_blocks;
CREATE POLICY user_manage_own_blocks
  ON public.user_blocks FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = user_blocks.blocker_user_id AND u.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS user_read_own_reports ON public.user_reports;
CREATE POLICY user_read_own_reports
  ON public.user_reports FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = user_reports.reporter_user_id AND u.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS user_manage_own_devices ON public.device_tokens;
CREATE POLICY user_manage_own_devices
  ON public.device_tokens FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = device_tokens.user_id AND u.auth_user_id = auth.uid()
    )
  );

-- Storage buckets (avatars public read, private verification docs restricted to service_role/admin)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('sathi-avatars', 'sathi-avatars', TRUE),
  ('sathi-private-kyc', 'sathi-private-kyc', FALSE)
ON CONFLICT (id) DO NOTHING;

GRANT ALL PRIVILEGES ON TABLE
  public.payment_orders,
  public.refund_records,
  public.user_reports,
  public.user_blocks,
  public.device_tokens,
  public.account_deletion_requests
TO postgres, service_role;

-- Explicit least-privilege public catalog grants (protected by RLS policies above)
GRANT SELECT ON TABLE
  public.companions,
  public.reviews,
  public.subscription_plans,
  public.payment_config,
  public.admin_popups
TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.user_blocks,
  public.device_tokens
TO authenticated;

GRANT SELECT ON TABLE
  public.bookings,
  public.payment_orders,
  public.user_reports
TO authenticated;
