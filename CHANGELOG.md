# Changelog — SathiSarthi Production Hardening

## Production Hardening Release (`SathiSarthi — Apni Vibe. Apne Log.`)

### Security & Database Reliability
- **Fail-Closed Production Persistence**: Disabled SQLite and `/tmp` fallback when `NODE_ENV=production` or `VERCEL=1`; added HTTP `503 DATABASE_NOT_CONFIGURED` protection.
- **Mandatory Session Signing**: Removed dynamic runtime secret fallback in production (`SESSION_SECRET` required).
- **Forward-Only Migration `0006`**: Added `legal_name`, `pronouns`, `dob`, `state`, `country`, `restricted_booking`, `moderation_note`, `admin_created`, `payment_orders`, `refund_records`, `user_reports`, `user_blocks`, `device_tokens`, and `account_deletion_requests`, plus strict RLS and `kyc_status = 'Pending'` trigger default.
- **Admin Hardening**: Disabled public first-admin claim once any admin exists, separated strict `admin` financial/security permissions from `moderator`, added CLI script `scripts/create-admin.ts`, and removed public admin footer exposure.

### Authentication & Privacy (DPDP)
- Added Password Confirmation & Forgot Password flows, E.164 international phone code selector with 30s OTP resend cooldown, and `localStorage` session persistence.
- Removed hardcoded auto-`'KYC Verified'` and fake DigiLocker badges.
- Implemented self-service `DELETE /api/account` and public `/delete-account` DPDP erasure flow.

### Payments, Safety, Notifications & Android
- Implemented real Razorpay Orders API (`v1/orders`), HMAC checkout verification, timing-safe signed webhooks, Razorpay Refunds API, and Admin verification workflow for Manual UPI QR receipts.
- Added user safety reporting (`user_reports`) and mutual blocking (`user_blocks`) enforced across bookings and chat.
- Upgraded WhatsApp ledger to report genuine outcomes (`sent_cloud_api`, `sent_webhook`, `manual_wa_link`, `failed`) with Retry & CSV export.
- Added `React.lazy()` route code-splitting + Vite `manualChunks`, unified **SathiSarthi — Apni Vibe. Apne Log.** branding, configured Capacitor 9 Android lifecycle bridge, deep links, and `.env.example` sanitization.
