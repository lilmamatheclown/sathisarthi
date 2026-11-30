-- Sathi (सार्थी) — Production Supabase Schema Upgrade, Auth Sync Trigger, RLS & Initial Seed
-- Run this safely in Supabase Dashboard -> SQL Editor AFTER 0001_initial_schema.sql.
-- Safe & idempotent: uses IF NOT EXISTS and ON CONFLICT DO NOTHING.

-- 1. Upgrade public.users to support Supabase Auth (Email + Phone OTP) & RBAC
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS age_confirmed BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS platonic_consent BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.users ALTER COLUMN email DROP NOT NULL;
ALTER TABLE public.users ALTER COLUMN phone DROP NOT NULL;
ALTER TABLE public.users ALTER COLUMN password_hash SET DEFAULT '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_phone_unique
  ON public.users (phone)
  WHERE phone IS NOT NULL AND phone <> '';

-- 2. Upgrade public.companions with full marketplace profile columns
ALTER TABLE public.companions
  ADD COLUMN IF NOT EXISTS interests_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS activities_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS activity_categories_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS preferred_venues_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS avatar TEXT NOT NULL DEFAULT '/assets/venues/jaipur-cafe.jpg',
  ADD COLUMN IF NOT EXISTS avatar_alt TEXT NOT NULL DEFAULT 'Verified Sathi companion portrait',
  ADD COLUMN IF NOT EXISTS available_today BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS weekend_only BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS member_since TEXT NOT NULL DEFAULT 'Nov 2026',
  ADD COLUMN IF NOT EXISTS completion_rate TEXT NOT NULL DEFAULT '100%',
  ADD COLUMN IF NOT EXISTS avg_response TEXT NOT NULL DEFAULT '~15 Minutes',
  ADD COLUMN IF NOT EXISTS public_spots_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS permitted_activities_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS availability_matrix_json JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 3. Upgrade public.bookings & public.reviews to align with UI & API payloads
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS companion_name TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS companion_role TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS companion_avatar TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS companion_rating NUMERIC(3,2) NOT NULL DEFAULT 5.00,
  ADD COLUMN IF NOT EXISTS companion_walks INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS venue_area TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS remaining_minutes INTEGER,
  ADD COLUMN IF NOT EXISTS coordinates TEXT;

ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS author_name TEXT NOT NULL DEFAULT 'Verified Member',
  ADD COLUMN IF NOT EXISTS initials TEXT NOT NULL DEFAULT 'VM',
  ADD COLUMN IF NOT EXISTS activity_title TEXT NOT NULL DEFAULT 'Platonic Meetup',
  ADD COLUMN IF NOT EXISTS duration_label TEXT NOT NULL DEFAULT '2 Hours';

-- 4. Remaining Application Tables required by Sathi Backend API
CREATE TABLE IF NOT EXISTS public.sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_credentials (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.saved_profiles (
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  companion_id TEXT NOT NULL REFERENCES public.companions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, companion_id)
);

CREATE TABLE IF NOT EXISTS public.booking_events (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  actor_user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.messages (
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.incoming_requests (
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

CREATE TABLE IF NOT EXISTS public.subscription_plans (
  key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  audience TEXT NOT NULL CHECK (audience IN ('customer', 'companion')),
  monthly_price_inr INTEGER NOT NULL,
  annual_price_inr INTEGER NOT NULL,
  badge TEXT NOT NULL,
  highlighted BOOLEAN NOT NULL DEFAULT FALSE,
  enquiries_limit INTEGER NOT NULL,
  features_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS public.payment_provider_events (
  event_id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_summary TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Automatic Supabase Auth -> public.users Sync Trigger
-- Ensures ANY Email or Phone OTP user created in Supabase Auth gets a verified customer profile row automatically.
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
    NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
    NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
    'Sathi Member'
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
    'KYC Verified',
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

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();

-- 6. Row-Level Security Hardening (backend service_role bypasses RLS safely; direct browser client is strictly scoped)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_read_own_profile ON public.users;
CREATE POLICY user_read_own_profile
  ON public.users FOR SELECT
  USING (auth.uid() = auth_user_id);

DROP POLICY IF EXISTS public_read_active_plans ON public.subscription_plans;
CREATE POLICY public_read_active_plans
  ON public.subscription_plans FOR SELECT
  USING (active = TRUE);

DROP POLICY IF EXISTS user_manage_own_saved ON public.saved_profiles;
CREATE POLICY user_manage_own_saved
  ON public.saved_profiles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = saved_profiles.user_id AND u.auth_user_id = auth.uid()
    )
  );

-- 7. Seed Initial Subscription Plans
INSERT INTO public.subscription_plans (key, name, audience, monthly_price_inr, annual_price_inr, badge, highlighted, enquiries_limit, features_json, active)
VALUES
  ('customer-free', 'Sathi Free', 'customer', 0, 0, 'Basic KYC', FALSE, 2, '["Browse all verified companions","2 moderated enquiries / month","Public venue safety guide"]'::jsonb, TRUE),
  ('customer-plus', 'Sathi Plus', 'customer', 499, 4790, 'Most Popular', TRUE, 10, '["10 moderated enquiries / month","Priority booking slots","In-app SOS & live check-in","Zero convenience surcharge on weekday walks"]'::jsonb, TRUE),
  ('customer-patron', 'Sathi Patron', 'customer', 999, 9590, 'Frequent Explorer', FALSE, 50, '["Unlimited fair-use enquiries across 6 cities","Concierge venue curation","Dedicated grievance response SLA","Complimentary reschedule protection"]'::jsonb, TRUE),
  ('companion-starter', 'Host Starter', 'companion', 0, 0, 'Zero Fixed Fee', FALSE, 15, '["Verified Tier 1–2 listing","Standard 15% platform escrow fee","7-day payout cycle via IMPS/UPI"]'::jsonb, TRUE),
  ('companion-pro', 'Host Pro', 'companion', 799, 7670, 'Lower Commission', TRUE, 200, '["Featured city discovery placement","Reduced 10% platform commission","48-hour express escrow payout","Calendar sync & repeat client analytics"]'::jsonb, TRUE),
  ('companion-patron', 'Cultural Guild', 'companion', 1499, 14390, 'Curator Tier', FALSE, 500, '["Priority heritage & gallery curator badge","8% platform fee cap","Dedicated trust verification concierge","Custom multi-day city itinerary listings"]'::jsonb, TRUE)
ON CONFLICT (key) DO NOTHING;

-- 8. Seed Demo Users & Sample Marketplace Inventory (matches backend API)
INSERT INTO public.users (id, role, display_name, email, phone, password_hash, city, kyc_status, liveness_completed, active_plan_key, enquiries_remaining, enquiries_total)
VALUES
  ('usr-aarav-demo', 'customer', 'Aarav S.', 'aarav.s@example.in', '+919800000412', '', 'Jaipur', 'KYC Verified', FALSE, 'customer-plus', 4, 10),
  ('usr-aanya-demo', 'companion', 'Aanya S.', 'aanya.s@example.in', '+919800000811', '', 'Jaipur', 'KYC Verified', TRUE, 'companion-pro', 200, 200)
ON CONFLICT (id) DO NOTHING;

-- 9. Ensure service_role and postgres always retain full backend privileges
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres, service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, service_role;
