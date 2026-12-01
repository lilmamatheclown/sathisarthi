# Environment Variables Reference

Configure these variables in **Vercel Project Settings -> Environment Variables** (for Production/Preview) and in a local `.env` file for development (gitignored). See [.env.example](./.env.example).

---

## 1. Application & Network
| Variable | Scope | Required In Prod | Purpose |
|---|---|---|---|
| `APP_URL` | Server | Yes | Canonical URL (`https://sathisarthi.vercel.app`) for CORS & reset links |
| `NODE_ENV` | Server | Yes | Set to `production` in production deployments |
| `VITE_API_BASE_URL` | Frontend | Mobile APK only | Leave blank on same-origin Vercel web; set `https://sathisarthi.vercel.app` when building Capacitor Android |

## 2. Supabase Database & Auth
| Variable | Scope | Required In Prod | Purpose |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Frontend | Yes | Public Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Yes | Public publishable/anon key (safe for client) |
| `SUPABASE_URL` | Server | Yes | Server Supabase URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Yes | **Secret** service role key (`sb_secret_...` / JWT). Never expose to browser |
| `SUPABASE_JWKS_URL` | Server | Recommended | `https://<ref>.supabase.co/auth/v1/.well-known/jwks.json` |
| `DATABASE_URL` / `DIRECT_URL` | CLI only | No (for migrations) | Direct PostgreSQL URIs for running SQL migrations / backups |

## 3. Session & Admin Security
| Variable | Scope | Required In Prod | Purpose |
|---|---|---|---|
| `SESSION_SECRET` | Server | **MANDATORY** | 64-char random hex secret for HMAC `s1.*` bearer tokens |
| `ADMIN_PASSCODE` | Server | Optional | Fallback passcode login when needed alongside DB `role='admin'` users |

## 4. Payments & Refunds (Razorpay)
| Variable | Scope | Required In Prod | Purpose |
|---|---|---|---|
| `RAZORPAY_KEY_ID` | Server | For Live Checkout | Razorpay merchant Key ID |
| `RAZORPAY_KEY_SECRET` | Server | For Live Checkout | Secret for `/v1/orders`, checkout HMAC & `/v1/payments/:id/refund` |
| `RAZORPAY_WEBHOOK_SECRET` | Server | For Webhooks | Shared secret validating `x-razorpay-signature` headers |

## 5. Messaging & Push Notifications
| Variable | Scope | Required In Prod | Purpose |
|---|---|---|---|
| `WHATSAPP_CLOUD_TOKEN` | Server | Optional | Meta Graph API Bearer token |
| `WHATSAPP_PHONE_NUMBER_ID` | Server | Optional | Meta Business Phone Number ID |
| `WHATSAPP_API_VERSION` | Server | Optional | Defaults to `v22.0` |
| `FIREBASE_SERVER_KEY` | Server | Optional | FCM key for Android push notifications (`device_tokens`) |
