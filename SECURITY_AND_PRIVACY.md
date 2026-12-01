# Security & Privacy Policy Architecture (DPDP Act 2023)

---

## 1. Application Security Controls
- **Zero Client Secrets**: `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `WHATSAPP_CLOUD_TOKEN` exist strictly on the server. Client config exposes only publishable keys.
- **CORS Protection (`server.ts`)**: Strict origin allow-list restricting credentialed API access to deployed Vercel domains, `capacitor://localhost`, `https://localhost`, and local development ports.
- **Validation & SQL Safety**: All write endpoints validate request bodies against strict Zod schemas (`shared/schemas.ts`) and reject unrecognized values.
- **Webhook Integrity**: Razorpay webhooks validate `x-razorpay-signature` using `crypto.timingSafeEqual` on the exact raw JSON body captured before parsing.
- **Stealth Admin & Privilege Separation**: Public admin hijacking is blocked once any `admin` user exists; `moderator` tokens cannot trigger refunds, approve payments, modify admin roles, or change payment configuration.

## 2. Trust, Safety & Moderation Controls
- **No Fake Verification Badges**: New registrations start with `kycStatus = 'Pending'`. Selfie liveness moves status to `'Under Review'` only; moderators/admins must review and verify.
- **Mutual Blocking (`user_blocks`)**: Blocked members cannot exchange messages or create bookings with each other (`403`).
- **Abuse Reporting (`user_reports`)**: Members can report boundary violations directly from Safety Chat; moderators can resolve, restrict bookings, or suspend accounts with immutable `admin_audit_logs`.

## 3. DPDP Act 2023 Privacy Rights
- **Data Portability**: Authenticated users can export their stored JSON record anytime inside *Trust & KYC Tiers*.
- **Right to Erasure**: Signed-in users can delete their own account permanently (`DELETE /api/account`), and non-signed-in users can request erasure at `/delete-account` (`POST /api/account/deletion-request`). Retained payment/audit rows are anonymized safely to preserve tax compliance without retaining personal identity.
