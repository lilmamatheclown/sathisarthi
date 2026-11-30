import net from 'node:net';
import {
  buildWhatsAppShareUrl,
  normalizeDigitsForWhatsApp,
} from '../src/utils/marketplaceConfig';

export interface WhatsAppDeliveryInput {
  recipientPhone: string;
  recipientName: string;
  title: string;
  body: string;
  provider: 'click_to_whatsapp' | 'webhook' | 'cloud_api';
  webhookUrl?: string;
  webhookAuth?: string;
  defaultCountryCode?: string;
}

export interface WhatsAppDeliveryResult {
  status: 'sent_cloud_api' | 'sent_webhook' | 'queued_wa_link' | 'disabled' | 'skipped_opt_out';
  provider: string;
  detail: string;
  whatsappLink: string;
}

function isBlockedPrivateIp(ip: string): boolean {
  if (!net.isIP(ip)) return false;
  const lower = ip.toLowerCase();
  if (
    lower === '0.0.0.0' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '::' ||
    lower.startsWith('169.254.') ||
    lower.startsWith('10.') ||
    lower.startsWith('192.168.') ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80:')
  ) {
    return true;
  }
  if (lower.startsWith('172.')) {
    const second = Number(lower.split('.')[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

export function isSafePublicWebhookUrl(rawUrl: string): boolean {
  const cleaned = String(rawUrl || '').trim();
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      isBlockedPrivateIp(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isWhatsAppCloudApiConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_CLOUD_TOKEN?.trim() &&
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
  );
}

export async function dispatchWhatsAppMessage(
  input: WhatsAppDeliveryInput
): Promise<WhatsAppDeliveryResult> {
  const cc = input.defaultCountryCode || '+91';
  const digits = normalizeDigitsForWhatsApp(input.recipientPhone, cc);
  const formattedText = `*${input.title}*\n${input.body}\n\n— Sathi (सार्थी) Strictly Platonic Marketplace`;
  const whatsappLink = buildWhatsAppShareUrl(input.recipientPhone, formattedText, cc);

  if (!digits || digits.length < 10) {
    return {
      status: 'skipped_opt_out',
      provider: input.provider,
      detail: 'No valid WhatsApp mobile number on profile; generated generic share link.',
      whatsappLink,
    };
  }

  // 1. Live Meta WhatsApp Cloud API when server secrets are configured
  if (input.provider === 'cloud_api' && isWhatsAppCloudApiConfigured()) {
    const token = process.env.WHATSAPP_CLOUD_TOKEN!.trim();
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
    try {
      const resp = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: digits,
            type: 'text',
            text: { body: formattedText },
          }),
          signal: AbortSignal.timeout(7000),
        }
      );
      if (resp.ok) {
        return {
          status: 'sent_cloud_api',
          provider: 'meta_cloud_api',
          detail: `Delivered via Meta WhatsApp Cloud API to +${digits}`,
          whatsappLink,
        };
      }
      const errText = await resp.text().catch(() => '');
      return {
        status: 'queued_wa_link',
        provider: 'meta_cloud_api',
        detail: `Cloud API returned ${resp.status}; fallback WhatsApp link ready. ${errText.slice(0, 120)}`,
        whatsappLink,
      };
    } catch (err) {
      return {
        status: 'queued_wa_link',
        provider: 'meta_cloud_api',
        detail: `Cloud API network notice (${err instanceof Error ? err.message : 'timeout'}); wa.me link active.`,
        whatsappLink,
      };
    }
  }

  // 2. External SSRF-validated webhook provider (e.g., Twilio/Interakt/n8n/Gupshup bridge)
  if (input.provider === 'webhook' && input.webhookUrl && isSafePublicWebhookUrl(input.webhookUrl)) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (input.webhookAuth?.trim()) {
        headers.Authorization = input.webhookAuth.trim();
      }
      const resp = await fetch(input.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          channel: 'whatsapp',
          to: `+${digits}`,
          recipientName: input.recipientName,
          title: input.title,
          message: formattedText,
          whatsappLink,
          sentAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (resp.ok) {
        return {
          status: 'sent_webhook',
          provider: 'webhook',
          detail: `Dispatched to WhatsApp webhook (+${digits})`,
          whatsappLink,
        };
      }
      return {
        status: 'queued_wa_link',
        provider: 'webhook',
        detail: `Webhook responded ${resp.status}; direct wa.me fallback ready.`,
        whatsappLink,
      };
    } catch (err) {
      return {
        status: 'queued_wa_link',
        provider: 'webhook',
        detail: `Webhook dispatch notice (${err instanceof Error ? err.message : 'error'}); direct wa.me link active.`,
        whatsappLink,
      };
    }
  }

  // 3. Click-to-WhatsApp / In-app dispatch queue ready without requiring paid Meta secrets
  return {
    status: 'queued_wa_link',
    provider: input.provider,
    detail: `WhatsApp alert queued with instant launch link (+${digits}).`,
    whatsappLink,
  };
}
