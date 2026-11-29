# Security & Privacy Controls

## Authentication & RBAC
- Passwords and claimed admin credentials are salted and hashed using Node `crypto.scryptSync` with `timingSafeEqual` verification.
- Bearer session tokens are signed and stored hashed (`SHA-256`) in SQLite `sessions`; the frontend retains raw tokens strictly in module memory (`src/api/client.ts`), avoiding `localStorage`/`sessionStorage`.
- Sandbox quick switcher (`POST /api/auth/demo-session`) can only issue `customer` or `companion` demo roles — never `admin` or `moderator`.
- `/api/admin/*` routes verify `role === 'admin' || role === 'moderator'`.

## Booking & Payment Integrity
- Client-supplied fee totals are ignored; `server.ts` recomputes `baseFee`, `platformFee`, `gstFee`, and `totalEscrow` server-side from the companion's stored `hourly_rate`.
- Double-booking on identical `(companionId, dateLabel, startTime)` slots is rejected inside an immediate SQLite transaction (`409 BOOKING_SLOT_UNAVAILABLE`).
- Payment webhooks (`POST /api/payments/webhooks/razorpay`) verify HMAC-SHA256 signatures and record `event_id` idempotently.
- Payment mode defaults to explicit Sandbox (`authorized_test`) until live payment credentials are supplied in server environment variables.

## DPDP Act 2023 & Safety Rules
- Authenticated users can export stored personal account and booking data via `GET /api/account/export` inside Operations Hub → Trust & KYC Tiers.
- In-app messaging (`POST /api/messages`) rejects phone numbers, off-app messaging handles, direct cash requests, and private locations (`422 MODERATION_BLOCKED`).
- Reviews (`POST /api/reviews`) require a matching `past` booking owned by the authenticated user.
