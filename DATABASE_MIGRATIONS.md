# Database Migrations Guide

All PostgreSQL schema changes live in `supabase/migrations/` and are **forward-only and non-destructive**.

---

## Migration History

| File | Summary |
|---|---|
| `0001_initial_schema.sql` | Core tables (`users`, `companions`, `bookings`, `reviews`, `support_tickets`, `admin_audit_logs`, `chat_messages`) |
| `0002_production_full_schema_and_auth.sql` | Supabase `auth.users` sync trigger, RLS policies, enquiry credits, booking idempotency |
| `0003_admin_control_center.sql` | Payment gateway config, subscription plans, popups, notification rules/inbox, WhatsApp dispatch ledger |
| `0004_user_profiles_and_credentials.sql` | Extended profile metadata & login credentials support |
| `0005_user_dating_profiles_and_avatar_sync.sql` | Gender, age, photos gallery, address, interests, languages, emergency safety contacts |
| `0006_production_hardening_complete.sql` | Production hardening: `kyc_status` default `'Pending'`, `legal_name`/`pronouns`/`dob`/`state`/`country`/`restricted_booking`, `admin_created` companion flag, `payment_orders`, `refund_records`, `user_reports`, `user_blocks`, `device_tokens`, `account_deletion_requests`, strict RLS & indexes |

---

## How to Apply Safely in Production

### Option A: Supabase Dashboard SQL Editor
1. Back up your database first (see [BACKUP_AND_RECOVERY.md](./BACKUP_AND_RECOVERY.md)).
2. Open each unapplied migration file in ascending order (`0001` -> `0006`).
3. Click **Run** and verify zero errors.

### Option B: `psql` / Supabase CLI
```bash
# Ensure DIRECT_URL points to port 5432 session pooler (never commit credentials)
psql "$DIRECT_URL" -f supabase/migrations/0006_production_hardening_complete.sql
```

## Rollback / Safety Policy
- Never run `DROP TABLE` or `TRUNCATE` in production.
- All new tables in `0006` are additive; new columns use `ADD COLUMN IF NOT EXISTS`.
- Check schema health anytime via `/api/health/diagnostics` (or the Admin Dashboard health banner).
