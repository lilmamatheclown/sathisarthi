# Architecture & System Context

## 1. Layered Application Flow
1. **SPA + Clean Routing (`src/App.tsx`, `src/utils/seoManager.ts`)**: History API navigation synchronizes UI routes with clean indexable paths (`/`, `/companions`, `/cities/:slug`, `/activities/:slug`, `/companions/:slug`) and updates `<title>`, `<meta>`, canonical URL, and Schema.org JSON-LD.
2. **Express API & SQLite Store (`server.ts`, `server/db.ts`)**:
   - Serves Vite dev middleware in development or built `dist/` assets in production on port `3000`.
   - Enforces authentication (`requireAuth`), RBAC (`requireAdmin`), Zod input validation (`shared/schemas.ts`), rate limiting, and atomic SQLite transactions (`BEGIN IMMEDIATE`).
   - Serves dynamic `/robots.txt`, `/sitemap.xml` (only `status = 'approved'` companion profiles), and `/llms.txt`.
3. **Shared Pure Rules (`src/domain/marketplaceRules.ts`)**:
   - Deterministic `calculateBookingQuote(hourlyRate, durationHours)` used identically by UI preview and server `POST /api/bookings`.
   - Strict `canTransitionBookingStatus(current, next, role)` state machine.
   - `hasBookingOverlap(...)` slot conflict guard.
   - `moderateMessageContent(...)` phone number / off-app / private location filter.

## 2. Database Tables (`server/db.ts`)
- `users`, `sessions`, `admin_credentials`
- `companions`, `saved_profiles`
- `bookings`, `booking_events`, `incoming_requests`
- `messages`, `reviews`
- `subscription_plans`, `support_tickets`, `payment_provider_events`, `admin_audit_logs`
