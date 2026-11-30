# Sathi — Supabase + Vercel Production Launch Checklist

Follow these steps to take **Sathi** live on `https://sathisarthi.vercel.app/` with persistent Supabase PostgreSQL storage, JWKS-verified Supabase Auth (Email + Phone OTP), and Admin RBAC.

---

## 1. Supabase SQL Editor (Run Migration `0002`)
After running `0001_initial_schema.sql`, open **Supabase Dashboard → SQL Editor → New Query** and run the full contents of:
- `supabase/migrations/0002_production_full_schema_and_auth.sql`

This adds:
- `auth_user_id` linking `auth.users` ↔ `public.users` (with automatic trigger pre-linking existing emails)
- Full profile, booking, message, session, plan, and admin tables (`sessions`, `admin_credentials`, `saved_profiles`, `booking_events`, `messages`, `incoming_requests`, `subscription_plans`, `payment_provider_events`)
- Row-Level Security policies + initial plans and demo profiles

---

## 2. Supabase Authentication (Email + Phone Number)
In **Supabase Dashboard → Authentication**:
1. **URL Configuration**:
   - **Site URL**: `https://sathisarthi.vercel.app`
   - **Redirect URLs**: Add `https://sathisarthi.vercel.app/**`
2. **Providers → Email**:
   - Ensure **Enable Email provider** is ON.
   - Optional: toggle **Confirm email** OFF for instant login after signup without waiting for confirmation emails.
3. **Providers → Phone**:
   - Turn **Enable Phone provider** ON and connect Twilio / MSG91 / Vonage for `+91` SMS OTP delivery (or users can use **Phone + Password** anytime).

---

## 3. Vercel Environment Variables & Redeploy
In **Vercel Dashboard → Project → Settings → Environment Variables**, configure:

| Variable | Where to get it | Scope |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL | Production + Preview |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys → Publishable key (`sb_publishable_...`) | Production + Preview |
| `SUPABASE_URL` | Same Project URL | Production + Preview |
| `SUPABASE_PUBLISHABLE_KEY` | Same Publishable key (`sb_publishable_...`) | Production + Preview |
| `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys → Secret key (`sb_secret_...` — **never** prefix with `VITE_` or `NEXT_PUBLIC_`) | Production + Preview |
| `SUPABASE_JWKS_URL` | `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json` | Production + Preview |
| `DATABASE_URL` | Supabase → Connect → Transaction Pooler / Direct URI (optional; Express uses HTTPS SDK above cleanly on Vercel) | Production |
| `SESSION_SECRET` | Random 64-character hex string (`openssl rand -hex 32`) | Production + Preview |
| `ADMIN_PASSCODE` | Optional strong admin passcode (min 8 chars) for `/admin` login | Production |
| `APP_URL` | `https://sathisarthi.vercel.app` | Production |
| `RAZORPAY_KEY_ID` & `RAZORPAY_WEBHOOK_SECRET` | Razorpay Dashboard (optional until live payments) | Production |

Then **Redeploy** in Vercel. Verify `https://sathisarthi.vercel.app/api/health` returns `200 OK` with `"database": "supabase-postgres"` and `"jwksUrlConfigured": true`.

---

## 4. Admin Login (`admin@sathisarthi.com`)
Three supported paths work seamlessly:
1. **Claim in `/admin` UI**: If `ADMIN_PASSCODE` is not set, visit `https://sathisarthi.vercel.app/admin`, enter `admin@sathisarthi.com` + a strong password, and click **Claim Admin Workspace Access**.
2. **Promote a Signed-Up Supabase User**:
   - First sign up `admin@sathisarthi.com` via **Sign In → Create Account** in the app.
   - Then run in **Supabase SQL Editor**:
     ```sql
     UPDATE public.users SET role = 'admin' WHERE email = 'admin@sathisarthi.com';
     ```
   - After that, you can sign in via either the main Sign-In modal OR directly on `/admin` using `admin@sathisarthi.com` and your password.
3. **`ADMIN_PASSCODE` Secret**: Set `ADMIN_PASSCODE` in Vercel Environment Variables and unlock `/admin` anytime with that passcode.
