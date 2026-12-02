# SathiSarthi System Architecture

**Brand:** SathiSarthi — *Apni Vibe. Apne Log.*  
**Website:** https://sathisarthi.vercel.app/  
**Android Application ID:** `com.sathisarthi.app`

---

## 1. High-Level Stack

| Layer | Technology | Role |
|---|---|---|
| **Web Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion | Code-split SPA (`React.lazy` + `manualChunks`) & offline-safe PWA (`vite-plugin-pwa`) |
| **Native Mobile** | Capacitor 9 (`@capacitor/core`, `@capacitor/android`) | Wraps compiled `dist/` bundle with native Android status bar, splash screen, hardware back navigation, deep links, and FCM hooks |
| **Backend API** | Node.js 24, Express 4, TypeScript, Zod (`shared/schemas.ts`) | Serverless Vercel function (`api/index.ts` -> `server.ts`) and local Express dev server |
| **Database & Auth** | Supabase PostgreSQL + Supabase Auth (JWKS) + Storage | Mandatory Single Source of Truth in production (`NODE_ENV=production` or `VERCEL=1`). Optional SQLite (`data/sathi.db`) in local dev only |
| **Payments** | Razorpay Orders/Webhook/Refunds + Manual UPI QR verification | Authoritative server-side amount calculation + admin verification for Manual UPI |
| **Notifications** | Meta WhatsApp Cloud API (`v22.0`), Custom Webhook, `wa.me` links, FCM | In-app notification bell + genuine delivery status tracking (`sent_cloud_api`, `sent_webhook`, `manual_wa_link`, `failed`) |

---

## 2. Production Fail-Closed Rules

- **Database Single Source of Truth (`server/db.ts`, `server/store.ts`)**: When `NODE_ENV === 'production'` or `VERCEL === '1'`, SQLite and `/tmp` fallback are completely disabled. Unconfigured Supabase returns HTTP `503 DATABASE_NOT_CONFIGURED`.
- **Session Signing (`server/store.ts`, `server/sessionToken.ts`)**: Production requires an explicit `SESSION_SECRET` environment variable (fails closed if missing rather than generating ephemeral per-instance secrets).
- **CORS Allow-List (`server.ts`)**: Restricts API origins to `APP_URL`, `*.vercel.app` / `https://sathisarthi.vercel.app`, `capacitor://localhost`, `https://localhost`, and localhost dev ports.

---

## 3. Data & Control Flows

1. **Authentication (`server/store.ts`, `server/supabaseAuth.ts`, `src/components/auth/AuthEligibilityModal.tsx`)**:
   - Supports Email + Password, Phone OTP (E.164), Phone + Password, and guest Anonymous exploration.
   - Verifies Supabase JWT tokens via JWKS (`ES256`/`RS256`/`EdDSA`) alongside HMAC-signed `s1.*` server bearer tokens persisted in `localStorage`.
   - New accounts default to `kycStatus = 'Pending'`; self-service deletion (`DELETE /api/account`) and public DPDP deletion (`POST /api/account/deletion-request`) are built in.
2. **Admin Control Center (`src/components/admin/`)**:
   - Stealth-gated from public visitors (`/__ops-portal` or `Ctrl+Shift+Alt+A`; non-admins receive `404` on admin UI).
   - Separates `admin` (financial approvals, refunds, role/password changes, deletion, notification & payment config) from `moderator` (profile approvals, safety report review).
3. **Bookings, Payments & Escrow (`server/payments.ts`, `server/store.ts`)**:
   - Bookings compute totals server-side from companion hourly rate, duration, platform fee %, and GST %.
   - Block checks (`user_blocks`) prevent blocked parties from messaging or booking each other.
   - Supports Razorpay Orders + HMAC signature verification + idempotent webhooks + Refunds, and Manual UPI QR (`pending_verification` until admin captures/rejects).

---

## 4. Key Source Layout

- `server/vercelEntry.ts` -> compiled to `api/index.mjs` — Vercel Serverless entry with lazy `createApp()` & safe JSON crash recovery
- `server/app.ts` — Express REST API routes, CORS, auth/RBAC middleware, SEO routes, central error handler
- `server.ts` — Local development Express + Vite server entry
- `server/db.ts` — Supabase client factory & local dev SQLite adapter
- `server/store.ts` — Core persistence repository across Supabase PostgREST & local dev
- `server/adminControlStore.ts` — Popups, payment gateway settings, notification rules, WhatsApp dispatch logs
- `server/payments.ts` — Razorpay REST API, HMAC signatures, Refunds, Manual UPI adapter
- `server/whatsapp.ts` — WhatsApp Cloud API, Webhook, and `wa.me` link generator
- `shared/schemas.ts` — Shared Zod validation schemas
- `scripts/create-admin.ts` — Safe CLI admin provisioning tool
- `supabase/migrations/` — Forward-only SQL migrations (`0001` through `0006`)
- `src/` — React SPA, `sathiApi` client (`src/api/client.ts`), Capacitor native bridge (`src/lib/capacitorBridge.ts`)
- `android/` — Capacitor 9 Android Studio project (`com.sathisarthi.app`)
