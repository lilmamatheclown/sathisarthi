# Sathi — Supabase + Vercel Production Launch Checklist

Follow these steps to take **Sathi** live on `https://sathisarthi.vercel.app/` with persistent Supabase PostgreSQL storage, Email & Phone OTP Authentication, and Admin RBAC.

---

## 1. Supabase SQL Editor (Run Migration `0002`)
You already ran `0001_initial_schema.sql` (which created the 6 core tables shown in your schema visualizer).  
Now open **Supabase Dashboard → SQL Editor → New Query** and run:
- `supabase/migrations/0002_production_full_schema_and_auth.sql`

This adds:
- `auth_user_id` linking `auth.users` ↔ `public.users`
- Full profile, booking, message, session, plan, and admin tables (`sessions`, `admin_credentials`, `saved_profiles`, `booking_events`, `messages`, `incoming_requests`, `subscription_plans`, `payment_provider_events`)
- Automatic Postgres trigger `on_auth_user_created` so every Email or Phone signup creates a `public.users` profile automatically
- Initial subscription plans and demo profiles

---

## 2. Supabase Authentication (Email + Phone Number)
In **Supabase Dashboard → Authentication**:
1. **URL Configuration**:
   - **Site URL**: `https://sathisarthi.vercel.app`
   - **Redirect URLs**: Add `https://sathisarthi.vercel.app/**`
2. **Providers → Email**:
   - Ensure **Enable Email provider** is ON.
   - Optional: toggle **Confirm email** OFF if you want instant login after signup without waiting for email links (keep ON for verified email launches).
3. **Providers → Phone**:
   - Turn **Enable Phone provider** ON.
   - Connect your SMS provider (**Twilio**, **MessageBird**, **Textlocal**, or **Vonage** — Twilio/MSG91 recommended for India `+91` DLT delivery).
   - Without an SMS provider configured yet, users can still register and sign in using the **Use Phone + Password instead** option in the auth modal.

---

## 3. Vercel Environment Variables & Redeploy
In **Vercel Dashboard → Project → Settings → Environment Variables**, configure:

| Variable | Where to get it | Scope |
|---|---|---|
| `VITE_SUPABASE_URL` | Supabase → Settings → API → Project URL | Production + Preview |
| `VITE_SUPABASE_ANON_KEY` | Supabase → Settings → API → `anon` `public` key | Production + Preview |
| `SUPABASE_URL` | Same Project URL | Production + Preview |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → `service_role` secret key (**never** prefix with `VITE_` or `NEXT_PUBLIC_`) | Production + Preview |
| `ADMIN_PASSCODE` | A strong admin passcode of your choice (min 12 chars) | Production |
| `SESSION_SECRET` | Random 64-char hex string (`openssl rand -hex 32`) | Production |
| `APP_URL` | `https://sathisarthi.vercel.app` | Production |
| `RAZORPAY_KEY_ID` & `RAZORPAY_WEBHOOK_SECRET` | Razorpay Dashboard (optional until live payments) | Production |

Then trigger a **Redeploy** in Vercel. Verify `/api/health` returns `"database": "supabase-postgres"`.

---

## 4. Admin Login Setup (3 Ways)
1. **Recommended**: Set `ADMIN_PASSCODE` in Vercel Environment Variables, visit `https://sathisarthi.vercel.app/admin`, and enter your passcode.
2. **First-Run Claim**: If `ADMIN_PASSCODE` is not set, the first visitor to `/admin` claims the admin email & password (stored `scrypt`-hashed in `public.admin_credentials`).
3. **Supabase User Promotion**: Sign up normally with your personal email or phone, then run in **Supabase SQL Editor**:
   ```sql
   UPDATE public.users SET role = 'admin' WHERE email = 'your-admin-email@domain.com';
   ```
   After signing in, `/admin` unlocks automatically.
