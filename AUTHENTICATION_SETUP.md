# Authentication Setup & Account Security Guide

SathiSarthi supports flexible authentication with persistent sessions and DPDP-compliant account deletion.

---

## 1. Supported Sign-In Methods
1. **Email + Password**:
   - Signup enforces matching **Confirm Password** and minimum length checks.
   - Login supports **Forgot Password** (`/api/auth/forgot-password`), triggering Supabase recovery email with `redirectTo: ${APP_URL}` without leaking email existence.
2. **Phone + Password (Free Global Standard)**:
   - Accepts international E.164 phone numbers using the country code selector (`+91` default) — zero paid SMS OTP charges required.
3. **Phone OTP (E.164)**:
   - Country-code selector + phone input -> sends OTP via Supabase Phone Auth when SMS provider is configured, with a **30-second resend cooldown**.
   - Never accepts client-generated or hardcoded OTPs.
4. **Anonymous Guest Exploration**:
   - Visitors can browse public companions as guests without blocking access; booking & messaging require upgrading or signing into a persistent Email or Phone account.

## 2. Session Persistence
- Server issues signed HMAC-SHA256 `s1.*` bearer tokens (`server/sessionToken.ts`) alongside Supabase JWT sessions (`server/supabaseAuth.ts`).
- `src/api/client.ts` persists bearer tokens in `localStorage` (`sathi_auth_token_v1`) so sessions survive page reloads and Android WebView restarts.

## 3. Account & Data Deletion (DPDP Act 2023 & Google Play)
- **In-App Self Deletion**: Inside *Dashboard -> My Profile & Pics -> DPDP Right to Erasure*, typing `DELETE` calls `DELETE /api/account`, purging personal details, deleting auth credentials where possible, and anonymizing retained statutory escrow ledgers.
- **Public Deletion Portal (`/delete-account`)**: Accessible without login for users who uninstalled the app or lost access (`POST /api/account/deletion-request`), storing tracked requests in `account_deletion_requests`.
