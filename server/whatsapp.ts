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
  status:
    | 'sent_cloud_api'
    | 'sent_webhook'
    | 'manual_wa_link'
    | 'queued_wa_link'
    | 'failed'
    | 'disabled'
    | 'skipped_opt_out';
  provider: string;
  detail: string;
  whatsappLink: string;
}

export function getWhatsAppApiVersion(): string {
  return (process.env.WHATSAPP_API_VERSION || 'v22.0').trim();
}

function isBlockedPrivateIp(ip: string): boolean {
  if (!net.isIP(ip)) return false;
  const lower = ip.toLowerCase();
  if (
    lower === '127.0.0.1' ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower === '::' ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('fe80:') ||
    lower.startsWith('169.254.') ||
    lower.startsWith('10.') ||
    lower.startsWith('192.168.')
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
  const formattedText = `*${input.title}*\n${input.body}\n\n— SathiSarthi (Apni Vibe. Apne Log.)`;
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
    const apiVersion = getWhatsAppApiVersion();
    try {
      const resp = await fetch(
        `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(phoneId)}/messages`,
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
          detail: `Delivered via Meta WhatsApp Cloud API (${apiVersion}) to +${digits}`,
          whatsappLink,
        };
      }
      const errText = await resp.text().catch(() => '');
      return {
        status: 'failed',
        provider: 'meta_cloud_api',
        detail: `Cloud API delivery failed (${resp.status}). ${errText.slice(0, 140)}`,
        whatsappLink,
      };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'meta_cloud_api',
        detail: `Cloud API request failed (${err instanceof Error ? err.message : 'timeout'}).`,
        whatsappLink,
      };
    }
  }

  // 2. External SSRF-validated webhook provider (e.g., Interakt/Gupshup/Twilio bridge)
  if (input.provider === 'webhook' && input.webhookUrl && isSafePublicWebhookUrl(input.webhookUrl)) {
    try {
      const webhookHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      if (input.webhookAuth?.trim()) {
        webhookHeaders.Authorization = input.webhookAuth.trim();
      }
      const resp = await fetch(input.webhookUrl, {
        method: 'POST',
        headers: webhookHeaders,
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
          detail: `Delivered to WhatsApp webhook (+${digits})`,
          whatsappLink,
        };
      }
      return {
        status: 'failed',
        provider: 'webhook',
        detail: `Webhook delivery failed (${resp.status}).`,
        whatsappLink,
      };
    } catch (err) {
      return {
        status: 'failed',
        provider: 'webhook',
        detail: `Webhook delivery failed (${err instanceof Error ? err.message : 'error'}).`,
        whatsappLink,
      };
    }
  }

  // 3. Explicit manual Click-to-WhatsApp link (NEVER reported as auto-sent)
  return {
    status: 'manual_wa_link',
    provider: input.provider === 'cloud_api' ? 'manual_wa_fallback' : input.provider,
    detail: `Manual click-to-WhatsApp link generated for +${digits} (not automatically delivered; configure Cloud API for automated sends).`,
    whatsappLink,
  };
}
