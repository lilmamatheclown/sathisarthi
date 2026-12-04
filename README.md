# SathiSarthi — Apni Vibe. Apne Log.

**SathiSarthi** is a strictly platonic, 18+ KYC-vetted, public-venue-only social companionship marketplace covering **50 Indian cities across Indian States & UTs** and **40 Indian & visitor languages** (all 22 Eighth Schedule Constitutional languages + major regional dialects + English/French) — with a dedicated **LGBTQ+ Safe Circle**, interactive public-venue maps, UPI/Razorpay escrow, and native Capacitor 9 Android APK/AAB support.

- **Production URL**: `https://sathisarthi.vercel.app/`
- **Local Dev URL**: `http://localhost:3000/`
- **Android Application ID**: `com.sathisarthi.app` (`minSdk 26`, `targetSdk 37`)
- **Repository**: `https://github.com/lilmamatheclown/sathisarthi`

---

## 1. Login URLs & Access Portals

### A. Customers, Visitors & Companions (Public App Authentication)
Users and companions sign in directly through the header **Log In / Sign Up** bar or `/login` / `/signup` URLs across all pages:

| Role / User Type | Entry URL | Sign-In / Registration Options | Notes |
|---|---|---|---|
| **Customer (Member)** | `https://sathisarthi.vercel.app/login` or `/signup` | Email + Password, Phone (`+91`) + Password, Supabase Auth OTP | Starts in `Pending` KYC until Moderator/Admin review |
| **Quick Guest / Visitor** | `https://sathisarthi.vercel.app/` *(Header → Sign Up / Quick Guest)* | 1-click guest session (`POST /api/auth/anonymous`) | Can upgrade later to Email / Phone + Password in Profile Studio |
| **Companion (Host)** | `https://sathisarthi.vercel.app/become-a-companion` | Multi-step onboarding wizard + Email/Phone account | Schedule & escrow bookings managed at `/dashboard` |
| **Sandbox Demo Customer** | `POST /api/auth/demo-session` (`preset: "customer"`) | `Aarav S.` (`usr-aarav-demo`) · `aarav.s@example.in` · `+919800000412` | Never grants admin privileges |
| **Sandbox Demo Companion** | `POST /api/auth/demo-session` (`preset: "companion"`) | `Aanya S.` (`usr-aanya-demo`) · `aanya.s@example.in` · `+919800000811` | Linked to seeded profile `aanya-s` |

### B. Admin & Moderator Control Center (Stealth Operator Access)
The Admin portal link is hidden from public navigation bars:

| Portal | Production URL | Local URL | Behavior |
|---|---|---|---|
| **Stealth Operator Portal (Recommended)** | `https://sathisarthi.vercel.app/__ops-portal` | `http://localhost:3000/__ops-portal` | Unlocks Admin / Moderator sign-in & first-run claim UI directly |
| **Keyboard Shortcut (Any Page)** | `Ctrl + Shift + Alt + A` | `Ctrl + Shift + Alt + A` | Unlocks & navigates immediately to `/__ops-portal` |
| **Guarded Admin Route** | `https://sathisarthi.vercel.app/admin` | `http://localhost:3000/admin` | Stealth-gated unless unlocked via `/__ops-portal` or shortcut |

#### Admin Provisioning Methods (`admin@sathisarthi.com`):
1. **First-Run Claim UI**: When no admin exists yet and `ADMIN_PASSCODE` is unset, open `/__ops-portal`, enter email + strong password (`min 8 chars`), and claim the workspace (`POST /api/admin/claim`).
2. **CLI Provisioner**:
   ```bash
   npx tsx scripts/create-admin.ts --email admin@sathisarthi.com --password "<strong-min-10-char>" --role admin
   ```
3. **Server Passcode (`ADMIN_PASSCODE`)**: Set `ADMIN_PASSCODE` in Vercel/server env to authenticate via `POST /api/admin/login`.
4. **Promote Existing User in SQL**:
   ```sql
   UPDATE public.users SET role = 'admin' WHERE email = 'admin@sathisarthi.com';
   ```

---

## 2. Complete Application Page Routes

| Route Path | Purpose |
|---|---|
| `/` | Home page: mood quick-pick roulette, quick estimator (50 cities + 40 languages), service scenarios, PIN availability, featured & LGBTQ+ showcases |
| `/companions` | Discovery directory across 50 Indian cities & 40 Indian languages (Grid + Interactive Map Split View) |
| `/cities/:slug` | Pan-India city guide landing pages (all 50 supported cities, e.g., `/cities/jaipur`, `/cities/delhi-ncr`, `/cities/hyderabad`) |
| `/activities/:slug` | Hangout category guides (`/activities/heritage-walks`, `/activities/cafe-chats`, etc.) |
| `/companions/:slug` | Companion profile, schedule slots, safe public venue map & booking builder |
| `/venues` | Safe Public Venues Directory with interactive map & directions |
| `/lgbtq` | LGBTQ+ Safe Circle (rainbow showcase, 50-city + 40-language partner filters) |
| `/docs` & `/sitemap` | Interactive Role Handbook, workflow diagrams & visual sitemap |
| `/checkout` | Server-authoritative escrow & UPI QR / Razorpay / NetBanking checkout |
| `/dashboard` | Live Meetup Hub (GPS geofence check-in), Profile & Pics Studio, Saved Profiles, Host Studio, Safety Chat, Trust & KYC Tiers, Notifications |
| `/become-a-companion` | Multi-step Companion Onboarding Application Wizard (with pan-India city & multi-language picker) |
| `/pricing` | Customer & Companion INR membership plans |
| `/how-it-works` | Public safety protocol & escrow walkthrough |
| `/about` | Platform charter & zero-dating positioning |
| `/safety` & `/faq` | Safety escalation, 112/1091 helplines, grievance ticket form |
| `/delete-account` | Google Play & DPDP Act 2023 public account/data deletion request portal |
| `/blog` & `/blog/:slug` | City safety guides & editorial articles |
| `/privacy`, `/terms`, `/cancellation-refund-policy`, `/disclaimer`, `/community-guidelines`, `/contact`, `/companion-terms` | Legal & Trust Center (DPDP, Consumer Protection, Refund, Grievance Desk & Host Terms) |
| `/__ops-portal` | Admin & Moderator Operations Center |

---

## 3. Core Backend API Endpoints

### Health, Config & SEO
- `GET /api/health` — Database reachability, schema readiness (`0001`–`0007`), non-secret key diagnostics, payment & WhatsApp status
- `GET /api/config/public` — Browser-safe Supabase URL & Publishable Key
- `GET /api/public/marketplace-config` — Active Payment QR, Map Control settings, active popups, WhatsApp contact
- `GET /robots.txt`, `GET /sitemap.xml`, `GET /llms.txt` — Dynamic crawler metadata

### Authentication & Profile
- `POST /api/auth/register`, `POST /api/auth/anonymous`, `POST /api/auth/login`, `POST /api/auth/demo-session`, `POST /api/auth/supabase-session`
- `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/forgot-password`
- `GET /api/auth/admin-status`, `POST /api/admin/claim`, `POST /api/admin/login`
- `PATCH /api/account/profile`, `PATCH /api/account/credentials`
- `GET /api/account/export`, `DELETE /api/account`, `POST /api/account/deletion-request`

### Marketplace, Bookings, Payments & Safety
- `GET /api/companions`, `POST /api/companions`, `GET /api/plans`, `POST /api/plans/subscribe`
- `GET/POST /api/bookings`, `PATCH /api/bookings/:id/status`, `PATCH /api/bookings/:id/reschedule`
- `POST /api/payments/razorpay/order`, `POST /api/payments/razorpay/verify`, `POST /api/payments/webhooks/razorpay`
- `GET/POST /api/messages`, `POST /api/reviews`, `POST /api/tickets`, `POST /api/reports`, `GET/POST/DELETE /api/blocks/:targetId`
- `GET /api/notifications`, `POST /api/notifications/:id/read`, `POST /api/notifications/read-all`, `PATCH /api/account/notification-preferences`

### Admin & Moderator APIs
- `GET /api/admin/overview`
- `GET/POST/PATCH/DELETE /api/admin/users`, `POST /api/admin/users/:id/kyc`
- `POST/PATCH/DELETE /api/admin/companions`, `POST /api/admin/companions/:id/decision`
- `GET/PUT /api/admin/payment-config`, `POST /api/admin/payments/:orderId/decision`, `POST /api/admin/payments/:orderId/refund`
- `GET/PUT /api/admin/map-config`, `GET/POST/PATCH/DELETE /api/admin/popups`, `GET/POST/PATCH/DELETE /api/admin/plans`
- `GET /api/admin/notifications-center`, `PUT /api/admin/notification-config`, `POST /api/admin/notifications/broadcast`, `POST /api/admin/notifications/logs/:id/retry`
- `POST /api/admin/reports/:id/decision`, `POST /api/admin/tickets/:id/resolve`

---

## 4. Environment Variables (`.env` / Vercel Settings)

Copy [`.env.example`](.env.example) to `.env` for local runs or configure in **Vercel → Project Settings → Environment Variables**.

### Required for Production (Vercel + Supabase)
| Variable | Scope | Notes |
|---|---|---|
| `SUPABASE_URL` | Server | `https://<ref>.supabase.co` |
| `SUPABASE_SECRET_KEY` | Server Only | Secret key (`sb_secret_...` or `service_role` JWT). Never expose with `VITE_` / `NEXT_PUBLIC_` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Only | Fallback/alias `service_role` key |
| `SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_ANON_KEY` | Public-safe | Publishable/anon key |
| `VITE_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | Frontend Build | Same Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Frontend Build | Same Publishable/anon key |
| `SUPABASE_JWKS_URL` | Server | `https://<project-ref>.supabase.co/auth/v1/.well-known/jwks.json` |
| `SESSION_SECRET` | Server (**Required in Prod**) | 64-char random hex secret (`openssl rand -hex 32`) |
| `APP_URL` / `VITE_APP_URL` | Server + OG + Capacitor | `https://sathisarthi.vercel.app` |

### Optional Integrations & Mobile API Override
| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Target HTTPS API origin for Capacitor Android APK/AAB builds (defaults to `https://sathisarthi.vercel.app` when running inside Capacitor; leave blank on web) |
| `DATABASE_URL` / `DIRECT_URL` | Direct Supabase Postgres URLs for CLI/DB tooling |
| `ADMIN_PASSCODE` | Optional env passcode fallback for `/__ops-portal` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Live Razorpay checkout & HMAC webhook verification (falls back to Sandbox + Manual UPI QR when unset) |
| `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION` | Meta WhatsApp Cloud API delivery (falls back to `wa.me` deep links when unset) |
| `FIREBASE_SERVER_KEY` | Push notification dispatch |
| `LEGAL_*` | Legal entity, registered address, grievance officer contact (`shared/legalConfig.ts`) |

---

## 5. Database Setup (Supabase SQL Migrations Order)

Run all scripts inside `supabase/migrations/` in **exact numerical order** in **Supabase Dashboard → SQL Editor**:
1. `0001_initial_schema.sql` — Core tables, booking overlap constraints, base RLS
2. `0002_production_full_schema_and_auth.sql` — Auth sync (`auth.users` ↔ `public.users`), sessions, admin creds, plans, messages, audit logs
3. `0003_admin_control_center.sql` — `platform_settings` (Payment QR, Map Control, Notifications), popups, WhatsApp logs
4. `0004_admin_connectivity_enhancements.sql` — Connectivity & query indices
5. `0005_user_rich_profiles.sql` — Gender, age, photos, address, pincode, interests, emergency contact
6. `0006_production_hardening_complete.sql` — Payment orders, refunds, moderation reports, user blocks, hardening grants
7. `0007_assets_schema_and_auth_sync.sql` — Local synthetic media sync across seeded companions/bookings/messages & auth lookup indexes

Verify readiness at `/api/health`.

---

## 6. Android APK, `.aab` & Google Play Store Guide (Capacitor 9)

Everything inside `android/` is already configured for **Google Play Store production** (`com.sathisarthi.app`, `minSdkVersion 26`, `targetSdkVersion 37`):
- Branded SathiSarthi squircle, round & adaptive launcher icons (`mdpi`–`xxxhdpi`) + portrait/landscape splash screens (`#fbf9f5`)
- Play Console graphics generated inside `android/play-store-assets/`:
  - `play-store-icon-512x512.png` (`512×512`)
  - `feature-graphic-1024x500.png` (`1024×500`)
- HTTPS-only `network_security_config.xml`, `allowBackup="false"`, R8 minification & resource shrinking (`proguard-rules.pro`), Android 11+ `<queries>` (`https`, `upi`, `tel`, `mailto`, WhatsApp), hardware back button & status bar bridge (`src/lib/capacitorBridge.ts`), and Digital App Links (`public/.well-known/assetlinks.json`).

### Step 1: Install Build Tools (Required Once on Your PC)
> If running `npm run android:aab` prints `ERROR: JAVA_HOME is not set and no 'java' command could be found in your PATH`, Java JDK 21 and Android SDK are not installed yet on your machine.

1. **Install Java JDK 21** (required by Gradle 9.8.2):
   ```powershell
   winget install EclipseAdoptium.Temurin.21.JDK
   ```
   Or install **Android Studio** (includes JDK 21 JBR inside `C:\Program Files\Android\Android Studio\jbr`).
2. **Install Android SDK Platform 37** in **Android Studio → SDK Manager** (plus Android SDK Build-Tools & Platform-Tools).
3. **Set Environment Variables (PowerShell / System Env)**:
   ```powershell
   setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-21.x.x-hotspot"
   setx ANDROID_HOME "$env:LOCALAPPDATA\Android\Sdk"
   ```
   Or create `android/local.properties` (gitignored) with:
   ```properties
   sdk.dir=C:\\Users\\<YOUR_WINDOWS_USER>\\AppData\\Local\\Android\\Sdk
   ```
   Restart your terminal and confirm `java -version` prints Java 21.

### Step 2: Generate Upload Signing Keystore (One-Time, Outside Git)
```powershell
keytool -genkey -v -keystore C:\Users\hp\sathisarthi-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias sathisarthi
```
Copy `android/keystore.properties.example` to `android/keystore.properties` (already gitignored) and fill in your real values:
```properties
SATHI_UPLOAD_STORE_FILE=C:/Users/hp/sathisarthi-upload.jks
SATHI_UPLOAD_KEY_ALIAS=sathisarthi
SATHI_UPLOAD_STORE_PASSWORD=YOUR_STRONG_STORE_PASSWORD
SATHI_UPLOAD_KEY_PASSWORD=YOUR_STRONG_KEY_PASSWORD
```
*(Never commit `.jks` or `keystore.properties` files.)*

### Step 3: Build Web Assets, Sync Capacitor & Compile `.aab` / `.apk`
```powershell
# 1. Regenerate Android icons/splash/Play graphics anytime branding changes (optional)
npm run android:assets

# 2. Build production web bundle + API & sync dist/ into android/
npm run android:prepare

# 3. Build signed Google Play Store Android App Bundle (.aab)
npm run android:aab
# Output: android/app/build/outputs/bundle/release/app-release.aab

# 4. Build Release APK (side-load / internal phone install) or Debug APK
npm run android:apk:release
# Output: android/app/build/outputs/apk/release/app-release.apk
npm run android:apk:debug
```
To increment versions for subsequent Play Console releases:
```powershell
cd android
.\gradlew bundleRelease -PsathiVersionCode=2 -PsathiVersionName=1.0.1
```

### Step 4: Google Play Console Submission Checklist
1. **Play App Signing & App Links**:
   - Upload `android/app/build/outputs/bundle/release/app-release.aab` to **Internal Testing / Closed Testing / Production** and opt into **Play App Signing**.
   - Copy your **App signing key certificate (SHA-256)** from **Play Console → Setup → App integrity**, replace `REPLACE_WITH_PLAY_CONSOLE_APP_SIGNING_SHA256_FINGERPRINT` in `public/.well-known/assetlinks.json`, and redeploy Vercel so `https://sathisarthi.vercel.app/.well-known/assetlinks.json` verifies App Links cleanly.
2. **Store Listing Assets (`android/play-store-assets/`)**:
   - App Name: `SathiSarthi`
   - App Icon (512×512 PNG): `android/play-store-assets/play-store-icon-512x512.png`
   - Feature Graphic (1024×500 PNG): `android/play-store-assets/feature-graphic-1024x500.png`
   - Screenshots: Upload 4–8 phone & 7"/10" tablet screenshots covering Home, Discovery, Profile, LGBTQ+ Safe Circle, and Safety/Checkout.
3. **Mandatory Policy & Data Safety URLs**:
   - **Privacy Policy URL**: `https://sathisarthi.vercel.app/privacy`
   - **Delete Account URL**: `https://sathisarthi.vercel.app/delete-account` *(in-app 1-click deletion `DELETE /api/account` is also inside Dashboard → My Profile & Pics)*
   - **Target Audience & Age**: Strictly **18+ Only** (not designed for children).
   - **UGC & Safety**: Declare built-in reporting (`user_reports`), blocking (`user_blocks`), message moderation, and admin review queues.
   - **Billing Compliance**: Physical in-person meetup bookings (`physical_meetup`) comply via Razorpay/UPI; keep any pure digital membership unlocks web-managed unless integrated with Google Play Billing.
   - **App Access**: Provide non-admin reviewer instructions/credentials so Play reviewers can verify login, browsing, safety reporting, and account deletion cleanly.

For deeper platform details, also see [`ANDROID_BUILD_GUIDE.md`](ANDROID_BUILD_GUIDE.md), [`GOOGLE_PLAY_RELEASE_GUIDE.md`](GOOGLE_PLAY_RELEASE_GUIDE.md), [`SECURITY_AND_PRIVACY.md`](SECURITY_AND_PRIVACY.md), and [`DATABASE_MIGRATIONS.md`](DATABASE_MIGRATIONS.md).

---

## 7. Local Development, Testing & Build Commands

```bash
npm install             # Install frontend & backend dependencies
npm run lint            # TypeScript type check (tsc --noEmit)
npm test                # Run full unit & API integration suite (tsx --test)
npm run build           # Build Vite frontend bundle + PWA + Vercel serverless API (api/index.mjs)
npm run dev             # Start Express + Vite dev server on http://localhost:3000
npm run android:prepare # Build production web assets and sync into android/
npm run android:aab     # Build signed Google Play .aab bundle (requires JDK 21 + Android SDK)
npm run android:apk:release # Build signed release .apk (requires JDK 21 + Android SDK)
```
