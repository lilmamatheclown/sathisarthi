# WhatsApp Notifications Setup Guide

SathiSarthi supports genuine delivery status tracking (`server/whatsapp.ts`, `server/adminControlStore.ts`). It never claims automated delivery when falling back to manual links.

---

## 1. Delivery Status Meanings
| Status | Meaning |
|---|---|
| `sent_cloud_api` | Confirmed HTTP 2xx from Meta WhatsApp Cloud API |
| `sent_webhook` | Confirmed HTTP 2xx from your custom HTTPS automation webhook |
| `manual_wa_link` | Free fallback: generated `https://wa.me/...` click link (NOT auto-sent) |
| `failed` | Cloud API or Webhook returned HTTP error or network timeout |

## 2. Option A: Free Manual `wa.me` Links (Zero Cost)
- Select **Click-to-WhatsApp (`click_to_whatsapp`)** inside *Admin -> Notifications & WA*.
- Generates pre-filled booking & support messages ready to open in WhatsApp Web or Android app with one tap.

## 3. Option B: Automated Meta WhatsApp Cloud API
1. Create a Meta Business App at https://developers.facebook.com and add the **WhatsApp** product.
2. Copy your **Phone Number ID** (`WHATSAPP_PHONE_NUMBER_ID`) and permanent System User Token (`WHATSAPP_CLOUD_TOKEN`).
3. Set `WHATSAPP_API_VERSION=v22.0` (optional override).
4. In *Admin -> Notifications & WA*, choose provider `cloud_api` and save.

## 4. Option C: Custom Webhook (n8n / Zapier / WATI / Interakt)
- Choose provider `webhook`, enter your HTTPS endpoint URL and optional Bearer header, and SathiSarthi posts structured JSON `{ recipientPhone, recipientName, type, messageText }`.
- Use the **Retry** button in Admin dispatch logs to re-attempt failed deliveries or **Export CSV** for audit records.
