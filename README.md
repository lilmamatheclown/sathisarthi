# Sathi (सार्थी) — Strictly Platonic Social Companionship Marketplace

**Sathi** connects verified adults (18+) across Indian metro hubs (Jaipur, Delhi NCR, Bengaluru, Mumbai, Pune, Ahmedabad) for strictly platonic, public-venue-only social companionship — heritage walks, museum tours, specialty cafe conversations, cultural theatre, and formal event plus-ones.

## Core Architecture & Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4 + `vite-plugin-pwa`
- **Backend**: Express (`server.ts`) + Node.js 22 built-in SQLite (`node:sqlite` via `server/db.ts`) with Zod runtime validation (`shared/schemas.ts`)
- **Pure Domain Logic**: `src/domain/marketplaceRules.ts` (server-authoritative INR pricing breakdown, booking state machine transitions, double-booking overlap checks, chat safety guard, catalog filtering)
- **SEO / GEO / AEO / AIO**: Clean History API URLs (`/`, `/companions`, `/cities/:slug`, `/activities/:slug`, `/companions/:slug`, `/pricing`, `/how-it-works`, `/safety`, `/faq`, `/blog/:slug`, `/privacy`, `/terms`), dynamic JSON-LD (`Organization`, `WebSite`, `Person`, `FAQPage`, `Article`), `/robots.txt`, `/sitemap.xml`, and `/llms.txt`

## Local Setup & Commands

```bash
npm install
npm run test     # Pure domain rules unit tests (node:test via tsx)
npm run lint     # TypeScript type checking (tsc --noEmit)
npm run build    # Vite production bundle + PWA service worker
npm run dev      # Express + Vite middleware server on http://localhost:3000
```

## Security & Trust Boundaries

1. **First-Run Admin Claim**: No hardcoded admin passwords ship in source code. Unless `ADMIN_PASSCODE` is set in `.env`, the first visitor to `/admin` claims the administrator credential via `POST /api/admin/claim` (hashed with `scrypt`).
2. **In-Memory Bearer Tokens**: Session tokens are held strictly in JavaScript memory (`src/api/client.ts`) and never persisted to `localStorage` or `sessionStorage`.
3. **Sandbox / Test-Mode Payments**: `server/payments.ts` uses an explicit Sandbox authorization adapter until live Razorpay/Cashfree credentials (`RAZORPAY_KEY_ID`, `RAZORPAY_WEBHOOK_SECRET`) are configured.
4. **PostgreSQL Reference Schema**: `supabase/migrations/0001_initial_schema.sql` documents the production Postgres schema with Row-Level Security (RLS) policies and booking overlap exclusion constraints.
