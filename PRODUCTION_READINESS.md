# SathiSarthi Production Readiness Checklist

**Status:** Core codebase, schema (`0001`–`0006`), API security, payment integrity, admin controls, Capacitor Android config, and tests are implemented. Final live activation requires supplying your external provider credentials in Vercel & Supabase.

---

## 1. Ready & Verified in Codebase
- [x] Production fail-closed DB guard (SQLite & `/tmp` fallback disabled when `NODE_ENV=production` or `VERCEL=1`)
- [x] Required `SESSION_SECRET` in production
- [x] Forward-only PostgreSQL migrations `0001` through `0006` with RLS
- [x] Stealth Admin Portal (`/__ops-portal` / `Ctrl+Shift+Alt+A`), disabled public first-admin hijack after first admin exists, CLI operator script (`scripts/create-admin.ts`)
- [x] Separate `admin` vs `moderator` RBAC enforcement
- [x] Honest KYC pipeline (`Pending` default, `Under Review` on selfie submission, admin/moderator approval required)
- [x] Auth: Email+Password (Confirm Password + Forgot Password), E.164 Phone OTP + 30s cooldown, free Phone+Password, persistent bearer sessions, self + public `/delete-account` DPDP erasure
- [x] Real Razorpay Orders/Verify/Webhook/Refunds + Manual UPI (`pending_verification`) + Play Billing `productType` classification
- [x] Safety: `user_reports` moderation + mutual `user_blocks` enforced in chat & bookings
- [x] WhatsApp genuine status (`sent_cloud_api`, `sent_webhook`, `manual_wa_link`, `failed`), Retry & CSV export
- [x] Frontend `React.lazy` route splitting + Vite `manualChunks`
- [x] Unified **SathiSarthi — Apni Vibe. Apne Log.** branding across UI, PWA manifest, HTML/OG meta, SEO & Android

## 2. Owner External Setup Checklist (Required Before Public Launch)
1. **Supabase**:
   - Run `0001` through `0006` SQL migrations cleanly in Supabase SQL Editor.
   - Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (real `sb_secret_...` / service role key — NOT publishable key), `SUPABASE_JWKS_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
   - Create/verify Storage buckets `sathi-avatars` (public read) and `sathi-private-kyc` (private).
   - Enable Phone OTP provider in Supabase Auth if using SMS OTP (Twilio/MSG91), or use Email+Password / Phone+Password.
2. **Vercel**:
   - Add all server environment variables listed in [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md), including a 64-char random `SESSION_SECRET`.
3. **Provision Real Admin Account**:
   - Run `npx tsx scripts/create-admin.ts --email admin@yourdomain.com --password <strong-password>` against production Supabase env, OR promote an admin row safely in Supabase.
4. **Razorpay Live Activation**:
   - Enter KYC-approved Razorpay `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
   - Point Razorpay webhook to `https://sathisarthi.vercel.app/api/payments/webhooks/razorpay` (`payment.captured`, `order.paid`, `payment.failed`).
5. **WhatsApp Automation (Optional)**:
   - Configure Meta WhatsApp Business Cloud API (`WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`) or HTTPS webhook if automated server push is desired instead of `wa.me` manual links.
6. **Android & Google Play Release**:
   - Build signed `.aab` in Android Studio (`com.sathisarthi.app`) with Play Asset/Signing keystore (outside repo!).
   - Place real `google-services.json` into `android/app/` if enabling Firebase Cloud Messaging (`FIREBASE_SERVER_KEY` on server).
