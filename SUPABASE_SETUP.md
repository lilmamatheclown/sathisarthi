# Supabase Setup Guide

Follow these steps to connect **SathiSarthi** to a persistent production Supabase project.

---

## 1. Create / Open Your Supabase Project
1. Sign in to https://supabase.com/dashboard and open your `sathisarthi` project.
2. Go to **Project Settings -> API** and copy:
   - **Project URL** (`SUPABASE_URL` / `VITE_SUPABASE_URL`)
   - **Publishable / Anon Key** (`VITE_SUPABASE_ANON_KEY` / `SUPABASE_PUBLISHABLE_KEY`)
   - **Service Role / Secret Key** (`SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_SECRET_KEY`) — keep strictly server-side in Vercel! **Never** place the secret key in `VITE_*` variables.
3. Copy **JWKS URL**: `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json` -> `SUPABASE_JWKS_URL`.

## 2. Apply SQL Migrations (Safe & Forward-Only)
Execute the files in `supabase/migrations/` in exact numeric order via **Supabase Dashboard -> SQL Editor** or Supabase CLI:
1. `0001_initial_schema.sql`
2. `0002_production_full_schema_and_auth.sql`
3. `0003_admin_control_center.sql`
4. `0004_user_profiles_and_credentials.sql` (if present)
5. `0005_user_dating_profiles_and_avatar_sync.sql`
6. `0006_production_hardening_complete.sql`

> Note: Migrations use `IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` so existing customer accounts, companions, and bookings are preserved safely. See [DATABASE_MIGRATIONS.md](./DATABASE_MIGRATIONS.md).

## 3. Configure Authentication Providers
Under **Authentication -> Providers**:
- **Email**: Enabled. Customize password reset redirect URL to include `https://sathisarthi.vercel.app`.
- **Phone (Optional SMS OTP)**: Enable and link Twilio / MessageBird / MSG91 credentials in Supabase Auth if you want OTP SMS delivery. Even without paid SMS OTP, SathiSarthi's **Phone + Password** registration and **Email + Password** work at zero cost.
- **Anonymous Sign-Ins**: Optional for guest preview browsing (`signInAnonymously`), disabled from booking/checkout privileges unless upgraded.

## 4. Storage Buckets & RLS
Migration `0006_production_hardening_complete.sql` provisions:
- `sathi-avatars`: Public read for profile images (`is_public = true`), authenticated upload.
- `sathi-private-kyc`: Strictly private (`is_public = false`) for KYC & verification proofs; owner/admin access only.

## 5. Verify Runtime Diagnostics
Once deployed to Vercel:
1. Open the stealth Admin Portal (`https://sathisarthi.vercel.app/__ops-portal`).
2. Confirm the Diagnostics Banner reads:
   - **Active Storage:** `supabase-postgres`
   - **Server Secret Key:** `Configured`
   - **Schema Ready:** `All Migrations Ready`
