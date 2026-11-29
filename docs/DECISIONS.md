# Architectural Decisions & Production Readiness Checklist

## Implemented Decisions
- **SQLite (`node:sqlite`) for Instant Local/Preview Persistence + PostgreSQL Reference Schema**: Avoids native C++ compiler fragility while providing genuine relational ACID persistence out of the box alongside `/supabase/migrations/0001_initial_schema.sql`.
- **Moderation-Gated Marketplace Inventory**: Newly submitted companion applications start as `pending_review` and appear publicly on `/companions` and `/sitemap.xml` only after an administrator approves them in `/admin`.
- **Truthful Sandbox Payment Adapter**: Checkout clearly labels transactions as Sandbox authorizations until live Razorpay/Cashfree merchant credentials and category compliance are enabled.

## External Integrations Needed Before Commercial Launch
- Live Razorpay / Cashfree merchant keys (`RAZORPAY_KEY_ID`, `RAZORPAY_WEBHOOK_SECRET`) with marketplace category approval.
- Government KYC / DigiLocker & 3D biometric liveness vendor integration (e.g., Setu / Karza / Signzy).
- Production transactional email / SMS OTP provider (e.g., Resend, MSG91) and external uptime monitoring.
- Legal counsel sign-off on Terms, DPDP notices, and IT Rules 2021 grievance SOPs.
