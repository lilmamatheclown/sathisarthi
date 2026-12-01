# Admin Control Center & Operator Guide

SathiSarthi separates public customer views from internal Trust & Operations workflows.

---

## 1. Accessing the Stealth Admin Portal
- Public navigation and regular footer links **do not expose Admin screens** to visitors or standard users.
- Non-admin users visiting `/admin` receive a neutral `404` page.
- Operators unlock the Admin Portal either by:
  1. Navigating directly to `/__ops-portal`, OR
  2. Pressing `Ctrl + Shift + Alt + A` in the web app.

## 2. Provisioning Administrator Accounts
- Once any user in `users` has `role = 'admin'`, public first-run admin claiming (`POST /api/admin/claim`) is **permanently disabled** (`403`).
- To provision the first or additional admin/moderator accounts safely via CLI:
```bash
npx tsx scripts/create-admin.ts --email ops@sathisarthi.in --password "StrongAdminPassword!" --name "Operations Lead" --role admin
```

## 3. Role-Based Access Control (RBAC)
| Capability | `admin` | `moderator` |
|---|---|---|
| Approve / reject / suspend companion profiles | Yes | Yes |
| Review user KYC status, booking restrictions & safety reports | Yes | Yes |
| Resolve support tickets | Yes | Yes |
| Approve/reject Manual UPI payments & trigger Razorpay refunds | **Yes** | Read-only (`403`) |
| Create/promote `admin` accounts, reset passwords, delete users | **Yes** | No (`403`) |
| Modify payment QR config, pricing plans, popups & WA rules | **Yes** | Read-only (`403`) |

## 4. Day-to-Day Workflows
- **Profiles Studio (`companions`)**: Create verified in-house / partner companion profiles (`admin_created = true`) with multi-photo gallery, neighborhood, hourly rate, and bio.
- **Bookings & Payments (`bookings`)**: Inspect booking escrow ledgers, approve/reject `pending_verification` Manual UPI orders after checking UTR & uploaded receipt screenshots, and issue Razorpay/escrow refunds.
- **Reports & Tickets (`reports`)**: Moderate `user_reports` (Resolve, Dismiss, or Suspend & Restrict Target) alongside `support_tickets`.
- **Notifications & WA (`notifications`)**: Configure WhatsApp provider (`cloud_api`, `webhook`, or `click_to_whatsapp`), retry failed deliveries, and export dispatch logs to CSV.
