# Backup & Disaster Recovery Runbook

---

## 1. Git Recovery Checkpoint
A pre-hardening backup branch was created before major production changes:
- Branch: `backup-pre-master-hardening`
- Inspect or recover individual files anytime without discarding `main`:
  ```bash
  git diff backup-pre-master-hardening..main
  ```

## 2. Database Backup (Supabase PostgreSQL)
Supabase maintains automatic daily backups on paid plans. Additionally, before applying any schema migration:
```bash
# Export schema + data snapshot using DIRECT_URL (never commit dump files containing user data)
pg_dump "$DIRECT_URL" --clean --if-exists --format=custom --file="sathisarthi-backup-$(date +%F).dump"
```

## 3. Restoring a Dump
```bash
pg_restore --dbname="$DIRECT_URL" --no-owner --role=postgres sathisarthi-backup-YYYY-MM-DD.dump
```

## 4. Incident Response Checklist
1. **Accidental Bad Deploy on Vercel**: Open Vercel -> Deployments -> Promote the previous verified deployment immediately (zero downtime rollback).
2. **Leaked Secret Key or `SESSION_SECRET`**:
   - Rotate the key in Supabase / Razorpay / Meta Dashboard and update Vercel Environment Variables.
   - Rotating `SESSION_SECRET` immediately invalidates all issued `s1.*` bearer tokens, forcing clean re-authentication.
3. **Database Unavailable in Production**:
   - Production fails closed with HTTP `503 DATABASE_NOT_CONFIGURED` so no orders, users, or payments are lost into temporary `/tmp` storage. Verify Supabase project health & `SUPABASE_SERVICE_ROLE_KEY`, then redeploy/retry.
