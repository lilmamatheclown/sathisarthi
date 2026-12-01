# Payments, Razorpay & Manual UPI Verification Guide

SathiSarthi uses server-authoritative pricing (`server/payments.ts`, `server/store.ts`) across both Razorpay Checkout and Manual UPI QR transfers.

---

## 1. Product Classification & Google Play Billing Note
- **Booking Meetup (`productType: 'physical_meetup'`)**: In-person public hangout bookings use Razorpay / Manual UPI QR cleanly under Google Play policy for physical-world services.
- **Digital Subscriptions (`productType: 'digital_subscription'`)**: Paid membership plans distributed inside the Google Play Android binary must comply with Google Play Billing policies where applicable (external web checkout vs Play Billing).

## 2. Razorpay Integration Setup
1. Obtain KYC-verified merchant keys from Razorpay Dashboard:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
2. Add all three keys to Vercel Environment Variables (never prefix with `VITE_`).
3. Configure Razorpay Webhook:
   - URL: `https://sathisarthi.vercel.app/api/payments/webhooks/razorpay`
   - Events: `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`
4. How checkout works:
   - `POST /api/payments/orders` computes authoritative INR amount on server and creates a Razorpay Order (`/v1/orders`).
   - Client completes Razorpay Modal and sends tokens to `POST /api/payments/razorpay/verify`, verified via HMAC-SHA256 `orderId|paymentId`.
   - Webhooks validate `x-razorpay-signature` timing-safely and settle idempotently.

## 3. Manual UPI QR Verification Flow
- When a user pays by scanning your UPI QR and submits a UTR + optional screenshot (`receiptUrl`), the `payment_orders` row is created with status `pending_verification`.
- **Never** treat manual UPI as auto-captured.
- An Admin opens *Admin -> Bookings & Payments -> Approve Payment / Reject* after checking the UTR in your bank app.

## 4. Refunds
- Admins can trigger refunds via `POST /api/admin/payments/:orderId/refund`, which calls Razorpay `/v1/payments/:paymentId/refund` in live mode and logs an immutable `refund_records` entry + audit log.
