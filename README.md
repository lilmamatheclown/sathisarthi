# SathiSarthi — Apni Vibe. Apne Log.

**SathiSarthi** is a strictly platonic, 18+ KYC-vetted, public-venue-only social companionship marketplace across India (`Jaipur`, `Delhi NCR`, `Bengaluru`, `Mumbai`, `Pune`, `Ahmedabad`) — for café conversations, movies & theatre, heritage walks, bazaar shopping, and dignified event plus-ones.

- **Production URL**: `https://sathisarthi.vercel.app/`
- **Local Dev URL**: `http://localhost:3000/`
- **Repository**: `https://github.com/lilmamatheclown/sathisarthi`

---

## 1. All Login URLs & Access Portals

### A. Customers, Visitors & Companions (Public App Authentication)
Standard users and companions do **not** have a separate `/login` page URL — authentication opens seamlessly via the **Sign In / Verify 18+** modal in the top-right header bar across all routes (`/` through `/companions`):

| Role / User Type | Entry URL | Sign-In / Registration Options | Notes |
|---|---|---|---|
| **Customer (Member)** | `https://sathisarthi.vercel.app/` *(Header → Sign In)* | Email + Password, Phone (`+91`) + Password, Supabase Auth OTP | Starts in `Pending` KYC until Moderator/Admin review |
| **Anonymous Visitor** | `https://sathisarthi.vercel.app/` *(Header → Sign In → Visitor Pass)* | Instant 1-click anonymous session (`POST /api/auth/anonymous`) | Can upgrade later to Email / Phone + Password in Profile Studio |
| **Companion (Host)** | `https://sathisarthi.vercel.app/become-a-companion` or Header → `Sign In` | Onboarding wizard + Email/Phone account | Bookings/schedule & earnings managed at `/dashboard` |
| **Sandbox Demo Customer** | Triggered in preview via `POST /api/auth/demo-session` (`preset: "customer"`) | Account: `Aarav S.` (`usr-aarav-demo`) · `aarav.s@example.in` · `+919800000412` | Never grants admin privileges |
| **Sandbox Demo Companion** | Triggered via `POST /api/auth/demo-session` (`preset: "companion"`) | Account: `Aanya S.` (`usr-aanya-demo`) · `aanya.s@example.in` · `+919800000811` | Linked to seeded profile `aanya-s` |

### B. Admin & Moderator Control Center (Stealth Operator Access)
The Admin portal link is intentionally hidden from public navigation bars:

| Portal | Production URL | Local URL | Behavior |
|---|---|---|---|
| **Stealth Operator Portal (Recommended)** | `https://sathisarthi.vercel.app/__ops-portal` | `http://localhost:3000/__ops-portal` | Unlocks Admin / Moderator sign-in & first-run claim UI directly |
| **Keyboard Shortcut (Any Page)** | Press `Ctrl + Shift + Alt + A` | Press `Ctrl + Shift + Alt + A` | Unlocks & navigates immediately to `/__ops-portal` |
| **Guarded Admin Route** | `https://sathisarthi.vercel.app/admin` | `http://localhost:3000/admin` | Returns stealth **404 — Page Not Found** unless unlocked via `/__ops-portal` or shortcut |

#### Admin Authentication & Provisioning Methods (`admin@sathisarthi.com` default email):
1. **First-Run Claim in UI**: If no admin exists yet and `ADMIN_PASSCODE` is unset, open `/__ops-portal`, enter email + strong password (`min 8 chars`), and claim the primary admin workspace (`POST /api/admin/claim`).
2. **Database Admin / Moderator CLI Provisioner**:
   ```bash
   npx tsx scripts/create-admin.ts --email admin@sathisarthi.com --password "<strong-min-10-char>" --role admin
   ```
3. **Server Passcode Login (`ADMIN_PASSCODE`)**: Set `ADMIN_PASSCODE` in Vercel/server env to authenticate via `POST /api/admin/login` alongside optional email.
4. **Promote Existing Supabase Auth User**:
   ```sql
   UPDATE public.users SET role = 'admin' WHERE email = 'admin@sathisarthi.com';
   ```

---

## 2. Complete Application Page Routes

| Route Path | Purpose |
|---|---|
| `/` | Home landing page, service matrix, budget estimator, FAQ, Pincode availability |
| `/companions` | Companion Discovery Directory (Grid + Interactive Map Split View, Filters) |
| `/cities/:slug` | Metro SEO landing pages (`/cities/jaipur`, `/cities/delhi-ncr`, `/cities/bengaluru`, `/cities/mumbai`, `/cities/pune`, `/cities/ahmedabad`) |
| `/activities/:slug` | Hangout category guides (`/activities/heritage-walks`, `/activities/cafe-chats`, etc.) |
| `/companions/:slug` | Companion profile, availability matrix, pre-approved geofenced venues map & booking builder |
| `/venues` | Safe Public Venues Directory with interactive map & directions |
| `/lgbtq` | Dedicated LGBTQ+ Safe Circle (Gay, Lesbian, Queer & Ally verified public hangouts) |
| `/docs` & `/sitemap` | Graphical Role Handbook, SVG Workflow & Escrow Diagrams, and Interactive Visual Sitemap |
| `/checkout` | Server-authoritative escrow & UPI QR / Razorpay / NetBanking checkout |
| `/dashboard` | Live Meetup Hub (GPS geofence check-in), Profile & Pics Studio, Saved Profiles, Companion Earnings, Safety Chat, Trust & KYC Tiers, Notifications |
| `/become-a-companion` | 3-step Companion Onboarding Application Wizard |
| `/pricing` | Customer & Companion INR membership plans |
| `/how-it-works` | Safety protocol & escrow walkthrough |
| `/about` | Platform charter & zero-dating/matrimony positioning |
| `/safety` & `/faq` | Trust & safety escalation, 112/1091 helplines, grievance ticket form |
| `/delete-account` | Self-service DPDP Act 2023 account & personal data deletion request |
| `/blog` & `/blog/:slug` | City safety guides & editorial articles |
| `/terms`, `/privacy`, `/cancellation-refund-policy`, `/disclaimer`, `/community-guidelines`, `/contact`, `/companion-terms` | Legal & Trust Center (DPDP, Consumer Protection, Disclaimer, Community Charter, Grievance Desk & Companion Terms; identity populated from `LEGAL_*` env vars) |
| `/__ops-portal` | Admin & Moderator Operations Center (Approvals, Users & Visitors, Profiles Studio, Bookings & Payments, Payment QR, **Map Control**, Custom Popups, Pricing Plans, Notifications & WA, Reports & Tickets, Audit Logs) |

---

## 3. Core Backend API Endpoints

### Health, Config & SEO
- `GET /api/health` — Live production health, Supabase connectivity, non-secret key diagnostics (`keyDiagnostics`), migration status (`schema0002Ready`, `schema0005Ready`, `schema0006Ready`), payment & WhatsApp modes
- `GET /api/config/public` — Browser-safe Supabase URL & Publishable Key
- `GET /api/public/marketplace-config` — Live public config (payment options/QR, **active Map Control config**, active popups, WhatsApp business contact)
- `GET /robots.txt`, `GET /sitemap.xml`, `GET /llms.txt` — Dynamic crawler metadata

### Authentication & Profile
- `POST /api/auth/register` — Email and/or `+91` phone signup (`Pending` KYC)
- `POST /api/auth/anonymous` — Visitor quick session with dating-style optional fields
- `POST /api/auth/login` — Email or phone identifier + password login
- `POST /api/auth/supabase-session` — Exchange Supabase Auth JWT (verified via JWKS) for SathiSarthi session
- `POST /api/auth/demo-session` — Sandbox customer / companion preview session
- `GET /api/auth/me` & `POST /api/auth/logout` — Current session & logout
- `POST /api/auth/forgot-password` — Anti-enumeration password reset trigger
- `GET /api/auth/admin-status`, `POST /api/admin/claim`, `POST /api/admin/login` — Operator portal auth
- `PATCH /api/account/profile` & `PATCH /api/account/credentials` — Update gender, age, pics, address, pincode, email/phone/password
- `GET /api/account/export`, `DELETE /api/account`, `POST /api/account/deletion-request` — DPDP data portability & erasure

### Marketplace, Bookings, Payments & Safety
- `GET /api/companions`, `POST /api/companions`
- `GET /api/plans`, `POST /api/plans/subscribe`
- `GET/POST /api/bookings`, `PATCH /api/bookings/:id/status`, `PATCH /api/bookings/:id/reschedule`
- `POST /api/payments/razorpay/order`, `POST /api/payments/razorpay/verify`, `POST /api/payments/webhooks/razorpay`
- `GET/POST /api/messages`, `POST /api/reviews`, `POST /api/tickets`, `POST /api/reports`, `GET/POST/DELETE /api/blocks/:targetId`
- `GET /api/notifications`, `POST /api/notifications/:id/read`, `POST /api/notifications/read-all`, `PATCH /api/account/notification-preferences`

### Strict Admin & Moderator APIs
- `GET /api/admin/overview`
- `GET/POST/PATCH/DELETE /api/admin/users`, `POST /api/admin/users/:id/kyc`
- `POST/PATCH/DELETE /api/admin/companions`, `POST /api/admin/companions/:id/decision`
- `GET/PUT /api/admin/payment-config`, `POST /api/admin/payments/:orderId/decision`, `POST /api/admin/payments/:orderId/refund`
- `GET/PUT /api/admin/map-config` — Switch live map provider & map layer settings
- `GET/POST/PATCH/DELETE /api/admin/popups`
- `GET/POST/PATCH/DELETE /api/admin/plans`
- `GET /api/admin/notifications-center`, `PUT /api/admin/notification-config`, `POST /api/admin/notifications/broadcast`, `POST /api/admin/notifications/logs/:id/retry`
- `POST /api/admin/reports/:id/decision`, `POST /api/admin/tickets/:id/resolve`

---

## 4. Required Environment Variables (`.env` / Vercel Dashboard)

Copy [`.env.example`](.env.example) to `.env` for local testing or configure in **Vercel → Project Settings → Environment Variables**.

### Required for Production Deployment (Vercel + Supabase)
| Variable | Scope | Where to Find / Requirement |
|---|---|---|
| `SUPABASE_URL` | Server (`Production` + `Preview`) | Supabase → Settings → API → Project URL (`https://<ref>.supabase.co`) |
| `SUPABASE_SECRET_KEY` | Server Only (**Never** prefix with `VITE_` / `NEXT_PUBLIC_`) | Supabase → Settings → API Keys → Secret Key (`sb_secret_...` or `service_role` JWT `eyJ...`). *Do not paste `sb_publishable_`, `sbp_`, `anon` JWT, DB password, quotes, or `\n`.* |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Only (Fallback / Compatibility) | Same project's `service_role` secret key (backend auto-fails over between `SUPABASE_SECRET_KEY` and `SUPABASE_SERVICE_ROLE_KEY` if one fails) |
| `SUPABASE_PUBLISHABLE_KEY` | Client-safe | Supabase → Settings → API Keys → Publishable key (`sb_publishable_...` or `anon`) |
| `SUPABASE_ANON_KEY` | Client-safe (Alias) | Same publishable/anon key |
| `VITE_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | Frontend Build | Same Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Frontend Build | Same Publishable key |
| `SUPABASE_JWKS_URL` | Server | `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json` |
| `SESSION_SECRET` | Server (**Required in Production**) | 64-char random hex secret (`openssl rand -hex 32`) |
| `APP_URL` | Server + Build OG | `https://sathisarthi.vercel.app` (or custom production domain) |

### Optional Integrations
| Variable | Purpose |
|---|---|
| `DATABASE_URL` / `DIRECT_URL` | Direct Supabase Postgres connection strings for SQL migration scripts / backups |
| `ADMIN_PASSCODE` | Optional env-managed passcode fallback for `/__ops-portal` admin login |
| `VITE_API_BASE_URL` | Explicit backend URL for Capacitor Android APK builds (leave blank on web) |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Enable live Razorpay checkout & HMAC webhook capture (otherwise runs Sandbox + Manual UPI QR) |
| `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION` | Meta WhatsApp Cloud API delivery (falls back to `wa.me` deep links if unset) |
| `FIREBASE_SERVER_KEY` | Android push notifications |
| `GEMINI_API_KEY` | Optional AI moderation helper |

---

## 5. Database Setup (Supabase SQL Migrations Order)

Run the files inside `supabase/migrations/` in **exact numerical order** in **Supabase Dashboard → SQL Editor**:
1. `0001_initial_schema.sql` — Core tables, extensions, booking exclusion constraints, base RLS
2. `0002_production_full_schema_and_auth.sql` — Auth triggers (`auth.users` ↔ `public.users`), sessions, admin credentials, messages, plans, audit logs
3. `0003_admin_control_center.sql` — `platform_settings` (Payment QR, Map Control, Notification config), custom popups, WhatsApp dispatch logs
4. `0004_admin_connectivity_enhancements.sql` — Enhanced admin connectivity indices & policies
5. `0005_user_rich_profiles.sql` — Rich dating-style profile columns (`gender`, `age`, `photos_json`, `address`, `neighborhood`, `pincode`, `interests`, emergency contact)
6. `0006_production_hardening_complete.sql` — Payment orders, refunds, moderation reports, blocks, final hardening grants

Verify live readiness anytime at `https://sathisarthi.vercel.app/api/health` (`"ok": true`, `"supabaseReachable": true`, `"schemaReady": true`).

---

## 6. Key Platform Features Built-In

- **Multi-Provider Interactive Maps & Admin Map Control** (`/__ops-portal` → `Map Control`):
  - Powered by **Leaflet**, **Google Maps JS API / Embed**, and **Offline Vector Privacy Overlay**.
  - Admin can switch live across 13 map services: CARTO Voyager / Positron / Dark Matter, OpenStreetMap Standard, Esri World Street, Esri Satellite Imagery, OpenTopoMap, Mapbox Styles, MapTiler Cloud, Stadia Maps, Google Maps, Custom XYZ (`{z}/{x}/{y}` for Ola Maps / MapmyIndia / Geoapify / self-hosted), and Offline SVG.
  - Includes companion avatar pins, verified public venue markers, configurable neighborhood geofence rings (`150m–2500m`), Haversine distance & ETA estimator, browser "Near Me" GPS check-in, light/dark map auto-matching, and directions links.
- **Social Link Previews (Open Graph)**: Static absolute `https://sathisarthi.vercel.app/og-image.jpg` (`1200×630`, `~122 KB` JPEG) + `og:url`, `og:image:url`, `og:image:secure_url`, Twitter cards, explicit Vercel MIME headers (`vercel.json`), and PWA SW exclusion (`vite.config.ts`) for WhatsApp, Telegram, and Instagram previews.
- **Android App (Capacitor)**: Configured via `capacitor.config.ts` and `android/` with `npm run build && npx cap sync android`.

---

## 7. Local Development, Testing & Build Commands

```bash
npm install      # Install frontend & backend dependencies
npm run lint     # TypeScript type check (tsc --noEmit)
npm test         # Run unit & API integration tests (node:test via tsx)
npm run build    # Build Vite frontend bundle + PWA + Vercel serverless entry (api/index.mjs)
npm run dev      # Start Express + Vite dev server on http://localhost:3000
```
