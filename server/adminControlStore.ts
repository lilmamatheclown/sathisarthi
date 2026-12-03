import crypto from 'node:crypto';
import { INITIAL_SUBSCRIPTION_PLANS } from '../src/data/cmsContent';
import { JAIPUR_VENUES } from '../src/data/sathiData';
import { getPublicVenuesForCity } from '../src/data/venuesData';
import { slugifyCompanion } from '../src/domain/marketplaceRules';
import {
  AdminPopup,
  CityHub,
  Companion,
  MapConfig,
  MarketplacePublicConfig,
  NotificationConfig,
  NotificationPriority,
  NotificationTypeKey,
  PaymentConfig,
  PublicVenue,
  SubscriptionPlan,
  UserNotificationRecord,
  WhatsAppDispatchLog,
} from '../src/types/sathi';
import {
  DEFAULT_MAP_CONFIG,
  DEFAULT_NOTIFICATION_CONFIG,
  DEFAULT_PAYMENT_CONFIG,
  renderNotificationTemplate,
  safeHttpOrRelativeUrl,
  sanitizePublicMapConfig,
} from '../src/utils/marketplaceConfig';
import { db, isSqliteAvailable, normalizePhone } from './db';
import { paymentGateway } from './payments';
import { getSupabaseAdmin } from './store';
import { buildLegalIdentityConfig } from '../shared/legalConfig';
import {
  dispatchWhatsAppMessage,
  isWhatsAppCloudApiConfigured,
} from './whatsapp';

// Safe memory fallback when neither SQLite nor migration 0003 tables exist yet
let memPaymentConfig: PaymentConfig = { ...DEFAULT_PAYMENT_CONFIG };
let memMapConfig: MapConfig = { ...DEFAULT_MAP_CONFIG };
let memNotificationConfig: NotificationConfig = {
  ...DEFAULT_NOTIFICATION_CONFIG,
  rules: DEFAULT_NOTIFICATION_CONFIG.rules.map((r) => ({ ...r })),
};
let memPopups: AdminPopup[] = [];
let memNotifications: UserNotificationRecord[] = [];
let memWhatsappLogs: WhatsAppDispatchLog[] = [];

function parseJson<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function hydratePopup(row: Record<string, unknown>, isPg: boolean): AdminPopup {
  return {
    id: String(row.id),
    title: String(row.title),
    subtitle: String(row.subtitle || ''),
    body: String(row.body),
    badgeText: String(row.badge_text || 'Update'),
    popupType: (row.popup_type as AdminPopup['popupType']) || 'announcement',
    themeTone: (row.theme_tone as AdminPopup['themeTone']) || 'terracotta',
    layout: (row.layout as AdminPopup['layout']) || 'center_modal',
    imageUrl: String(row.image_url || ''),
    promoCode: row.promo_code ? String(row.promo_code) : '',
    accentColor: row.accent_color ? String(row.accent_color) : '',
    maxWidth: (row.max_width as AdminPopup['maxWidth']) || 'md',
    showBackdrop: row.show_backdrop === undefined || row.show_backdrop === null ? true : Boolean(row.show_backdrop),
    ctaLabel: String(row.cta_label || 'Explore Now'),
    ctaActionType: (row.cta_action_type as AdminPopup['ctaActionType']) || 'route',
    ctaTarget: String(row.cta_target || '/companions'),
    secondaryCtaLabel: String(row.secondary_cta_label || 'Dismiss'),
    targetRoutes: isPg
      ? parseJson<string[]>(row.target_routes_json, ['all'])
      : parseJson<string[]>(row.target_routes_json, ['all']),
    targetCity: (row.target_city as AdminPopup['targetCity']) || 'All',
    targetAudience: (row.target_audience as AdminPopup['targetAudience']) || 'all',
    triggerMode: (row.trigger_mode as AdminPopup['triggerMode']) || 'immediate',
    delaySeconds: Number(row.delay_seconds ?? 0),
    frequency: (row.frequency as AdminPopup['frequency']) || 'once_per_session',
    dismissible: Boolean(row.dismissible),
    priority: Number(row.priority ?? 10),
    startsAt: String(row.starts_at || ''),
    endsAt: String(row.ends_at || ''),
    isActive: Boolean(row.is_active),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function hydrateNotification(row: Record<string, unknown>): UserNotificationRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    type: row.type as NotificationTypeKey,
    title: String(row.title),
    body: String(row.body),
    priority: (row.priority as NotificationPriority) || 'normal',
    ctaLabel: row.cta_label ? String(row.cta_label) : undefined,
    ctaRoute: row.cta_route ? String(row.cta_route) : undefined,
    read: Boolean(row.read),
    whatsappStatus: (row.whatsapp_status as UserNotificationRecord['whatsappStatus']) || 'queued_wa_link',
    whatsappLink: row.whatsapp_link ? String(row.whatsapp_link) : undefined,
    createdAt: String(row.created_at),
  };
}

function hydrateWhatsappLog(row: Record<string, unknown>): WhatsAppDispatchLog {
  return {
    id: String(row.id),
    notificationId: row.notification_id ? String(row.notification_id) : undefined,
    recipientPhone: String(row.recipient_phone),
    recipientName: String(row.recipient_name || ''),
    type: row.type as NotificationTypeKey,
    messageText: String(row.message_text),
    status: String(row.status),
    provider: String(row.provider),
    detail: String(row.detail || ''),
    whatsappLink: row.whatsapp_link ? String(row.whatsapp_link) : undefined,
    createdAt: String(row.created_at),
  };
}

async function appendAuditLog(
  actorName: string,
  action: string,
  targetType: string,
  targetId: string,
  reason: string
) {
  const now = new Date().toISOString();
  const id = `aud-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const sb = getSupabaseAdmin();
  if (sb) {
    await sb.from('admin_audit_logs').insert({
      id,
      actor_name: actorName,
      action,
      target_type: targetType,
      target_id: targetId,
      reason,
      created_at: now,
    });
    return;
  }
  if (!isSqliteAvailable()) return;
  db.prepare(
    `INSERT INTO admin_audit_logs (id, actor_name, action, target_type, target_id, reason, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, actorName, action, targetType, targetId, reason, now);
}

export interface AdminCompanionInput {
  name: string;
  age: number;
  tagline: string;
  city: CityHub;
  neighborhood: string;
  hourlyRate: number;
  minHours: number;
  vettingTier: number;
  verificationLabel?: string;
  bio: string;
  extendedBio?: string;
  activities: string[];
  interests?: string[];
  languages: string[];
  preferredVenues?: string[];
  avatar?: string;
  memberSince?: string;
  completionRate?: string;
  avgResponse?: string;
  status: Companion['status'];
  isSponsored: boolean;
  acceptingBookings: boolean;
  availableToday: boolean;
  weekendOnly: boolean;
}

export const adminControlStore = {
  // ---------------- PAYMENT CONFIG ----------------
  async getPaymentConfig(): Promise<PaymentConfig> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('platform_settings')
        .select('value_json, updated_at')
        .eq('key', 'payment_config')
        .maybeSingle();
      if (!error && data) {
        const parsed = parseJson<Partial<PaymentConfig>>(data.value_json, {});
        return {
          ...DEFAULT_PAYMENT_CONFIG,
          ...parsed,
          updatedAt: data.updated_at ? String(data.updated_at) : undefined,
        };
      }
      return memPaymentConfig;
    }
    if (!isSqliteAvailable()) return memPaymentConfig;

    const row = db
      .prepare('SELECT value_json, updated_at FROM platform_settings WHERE key = ?')
      .get('payment_config') as { value_json: string; updated_at: string } | undefined;
    if (!row) return DEFAULT_PAYMENT_CONFIG;
    return {
      ...DEFAULT_PAYMENT_CONFIG,
      ...parseJson<Partial<PaymentConfig>>(row.value_json, {}),
      updatedAt: row.updated_at,
    };
  },

  async savePaymentConfig(
    input: Omit<PaymentConfig, 'updatedAt'>,
    actorName: string
  ): Promise<PaymentConfig> {
    const now = new Date().toISOString();
    const sanitized: PaymentConfig = {
      ...DEFAULT_PAYMENT_CONFIG,
      ...input,
      qrImageUrl: safeHttpOrRelativeUrl(input.qrImageUrl, true),
      updatedAt: now,
    };
    memPaymentConfig = sanitized;

    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('platform_settings').upsert(
        {
          key: 'payment_config',
          value_json: sanitized,
          updated_by: actorName,
          updated_at: now,
        },
        { onConflict: 'key' }
      );
      if (error) {
        console.warn('[AdminControlStore] platform_settings upsert fallback:', error.message);
      }
      await appendAuditLog(
        actorName,
        'PAYMENT_CONFIG_UPDATED',
        'payment_config',
        'payment_config',
        `UPI=${sanitized.upiMerchantId}, QR=${sanitized.qrEnabled}, Fee=₹${sanitized.platformFeeInr}`
      );
      return sanitized;
    }

    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO platform_settings (key, value_json, updated_by, updated_at)
         VALUES ('payment_config', ?, ?, ?)`
      ).run(JSON.stringify(sanitized), actorName, now);
      await appendAuditLog(
        actorName,
        'PAYMENT_CONFIG_UPDATED',
        'payment_config',
        'payment_config',
        `UPI=${sanitized.upiMerchantId}, QR=${sanitized.qrEnabled}, Fee=₹${sanitized.platformFeeInr}`
      );
    }
    return sanitized;
  },

  // ---------------- MAP SERVICE CONFIG ----------------
  async getMapConfig(): Promise<MapConfig> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('platform_settings')
        .select('value_json, updated_at')
        .eq('key', 'map_config')
        .maybeSingle();
      if (!error && data) {
        const parsed = parseJson<Partial<MapConfig>>(data.value_json, {});
        return {
          ...DEFAULT_MAP_CONFIG,
          ...parsed,
          updatedAt: data.updated_at ? String(data.updated_at) : undefined,
        };
      }
      return memMapConfig;
    }
    if (!isSqliteAvailable()) return memMapConfig;

    const row = db
      .prepare('SELECT value_json, updated_at FROM platform_settings WHERE key = ?')
      .get('map_config') as { value_json: string; updated_at: string } | undefined;
    if (!row) return DEFAULT_MAP_CONFIG;
    return {
      ...DEFAULT_MAP_CONFIG,
      ...parseJson<Partial<MapConfig>>(row.value_json, {}),
      updatedAt: row.updated_at,
    };
  },

  async saveMapConfig(
    input: Omit<MapConfig, 'updatedAt'>,
    actorName: string
  ): Promise<MapConfig> {
    const now = new Date().toISOString();
    const sanitized: MapConfig = {
      ...DEFAULT_MAP_CONFIG,
      ...input,
      customTileUrlTemplate: safeHttpOrRelativeUrl(input.customTileUrlTemplate, false) || input.customTileUrlTemplate.trim(),
      customDarkTileUrlTemplate:
        safeHttpOrRelativeUrl(input.customDarkTileUrlTemplate, false) || input.customDarkTileUrlTemplate.trim(),
      updatedAt: now,
    };
    memMapConfig = sanitized;

    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('platform_settings').upsert(
        {
          key: 'map_config',
          value_json: sanitized,
          updated_by: actorName,
          updated_at: now,
        },
        { onConflict: 'key' }
      );
      if (error) {
        console.warn('[AdminControlStore] platform_settings map_config upsert fallback:', error.message);
      }
      await appendAuditLog(
        actorName,
        'MAP_CONFIG_UPDATED',
        'map_config',
        'map_config',
        `Provider=${sanitized.provider}, Dark=${sanitized.darkProvider}, Enabled=${sanitized.enabled}, Radius=${sanitized.privacyRadiusMeters}m`
      );
      return sanitized;
    }

    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO platform_settings (key, value_json, updated_by, updated_at)
         VALUES ('map_config', ?, ?, ?)`
      ).run(JSON.stringify(sanitized), actorName, now);
      await appendAuditLog(
        actorName,
        'MAP_CONFIG_UPDATED',
        'map_config',
        'map_config',
        `Provider=${sanitized.provider}, Dark=${sanitized.darkProvider}, Enabled=${sanitized.enabled}, Radius=${sanitized.privacyRadiusMeters}m`
      );
    }
    return sanitized;
  },

  // ---------------- NOTIFICATION CONFIG ----------------
  async getNotificationConfig(): Promise<NotificationConfig> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('platform_settings')
        .select('value_json, updated_at')
        .eq('key', 'notification_config')
        .maybeSingle();
      if (!error && data) {
        const parsed = parseJson<Partial<NotificationConfig>>(data.value_json, {});
        return {
          ...DEFAULT_NOTIFICATION_CONFIG,
          ...parsed,
          rules:
            parsed.rules && parsed.rules.length > 0
              ? parsed.rules
              : DEFAULT_NOTIFICATION_CONFIG.rules,
          updatedAt: data.updated_at ? String(data.updated_at) : undefined,
        };
      }
      return memNotificationConfig;
    }
    if (!isSqliteAvailable()) return memNotificationConfig;

    const row = db
      .prepare('SELECT value_json, updated_at FROM platform_settings WHERE key = ?')
      .get('notification_config') as { value_json: string; updated_at: string } | undefined;
    if (!row) return DEFAULT_NOTIFICATION_CONFIG;
    const parsed = parseJson<Partial<NotificationConfig>>(row.value_json, {});
    return {
      ...DEFAULT_NOTIFICATION_CONFIG,
      ...parsed,
      rules:
        parsed.rules && parsed.rules.length > 0
          ? parsed.rules
          : DEFAULT_NOTIFICATION_CONFIG.rules,
      updatedAt: row.updated_at,
    };
  },

  async saveNotificationConfig(
    input: Omit<NotificationConfig, 'updatedAt'>,
    actorName: string
  ): Promise<NotificationConfig> {
    const now = new Date().toISOString();
    const sanitized: NotificationConfig = {
      ...DEFAULT_NOTIFICATION_CONFIG,
      ...input,
      whatsappWebhookUrl: safeHttpOrRelativeUrl(input.whatsappWebhookUrl, false),
      updatedAt: now,
    };
    memNotificationConfig = sanitized;

    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('platform_settings').upsert(
        {
          key: 'notification_config',
          value_json: sanitized,
          updated_by: actorName,
          updated_at: now,
        },
        { onConflict: 'key' }
      );
      if (error) {
        console.warn('[AdminControlStore] notification_config fallback:', error.message);
      }
      await appendAuditLog(
        actorName,
        'NOTIFICATION_CONFIG_UPDATED',
        'notification_config',
        'notification_config',
        `WhatsApp=${sanitized.whatsappEnabled} (${sanitized.whatsappProvider})`
      );
      return sanitized;
    }

    if (isSqliteAvailable()) {
      db.prepare(
        `INSERT OR REPLACE INTO platform_settings (key, value_json, updated_by, updated_at)
         VALUES ('notification_config', ?, ?, ?)`
      ).run(JSON.stringify(sanitized), actorName, now);
      await appendAuditLog(
        actorName,
        'NOTIFICATION_CONFIG_UPDATED',
        'notification_config',
        'notification_config',
        `WhatsApp=${sanitized.whatsappEnabled} (${sanitized.whatsappProvider})`
      );
    }
    return sanitized;
  },

  // ---------------- CUSTOM POPUPS ----------------
  async listPopups(activeOnly = false): Promise<AdminPopup[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      let query = sb.from('admin_popups').select('*').order('priority', { ascending: false });
      if (activeOnly) query = query.eq('is_active', true);
      const { data, error } = await query;
      if (!error && data) {
        return data.map((r) => hydratePopup(r, true));
      }
      return activeOnly ? memPopups.filter((p) => p.isActive) : memPopups;
    }

    if (!isSqliteAvailable()) {
      return activeOnly ? memPopups.filter((p) => p.isActive) : memPopups;
    }

    const sql = activeOnly
      ? 'SELECT * FROM admin_popups WHERE is_active = 1 ORDER BY priority DESC, updated_at DESC'
      : 'SELECT * FROM admin_popups ORDER BY priority DESC, updated_at DESC';
    const rows = db.prepare(sql).all() as Record<string, unknown>[];
    return rows.map((r) => hydratePopup(r, false));
  },

  async createPopup(
    input: Omit<AdminPopup, 'id' | 'createdAt' | 'updatedAt'>,
    actorName: string
  ): Promise<AdminPopup> {
    const now = new Date().toISOString();
    const id = `pop-${crypto.randomBytes(4).toString('hex')}`;
    const popup: AdminPopup = {
      ...input,
      id,
      imageUrl: safeHttpOrRelativeUrl(input.imageUrl, true),
      ctaTarget:
        input.ctaActionType === 'external_url'
          ? safeHttpOrRelativeUrl(input.ctaTarget, false)
          : input.ctaTarget,
      createdAt: now,
      updatedAt: now,
    };
    memPopups = [popup, ...memPopups];

    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('admin_popups').insert({
        id: popup.id,
        title: popup.title,
        subtitle: popup.subtitle,
        body: popup.body,
        badge_text: popup.badgeText,
        popup_type: popup.popupType,
        theme_tone: popup.themeTone,
        layout: popup.layout,
        image_url: popup.imageUrl,
        promo_code: popup.promoCode || '',
        accent_color: popup.accentColor || '',
        max_width: popup.maxWidth || 'md',
        show_backdrop: popup.showBackdrop !== false,
        cta_label: popup.ctaLabel,
        cta_action_type: popup.ctaActionType,
        cta_target: popup.ctaTarget,
        secondary_cta_label: popup.secondaryCtaLabel,
        target_routes_json: popup.targetRoutes,
        target_city: popup.targetCity,
        target_audience: popup.targetAudience,
        trigger_mode: popup.triggerMode,
        delay_seconds: popup.delaySeconds,
        frequency: popup.frequency,
        dismissible: popup.dismissible,
        priority: popup.priority,
        starts_at: popup.startsAt,
        ends_at: popup.endsAt,
        is_active: popup.isActive,
        created_at: now,
        updated_at: now,
      });
      if (error) console.warn('[AdminControlStore] popup insert fallback:', error.message);
      await appendAuditLog(actorName, 'POPUP_CREATED', 'admin_popup', popup.id, popup.title);
      return popup;
    }

    if (isSqliteAvailable()) {
      db.prepare(`
        INSERT INTO admin_popups (
          id, title, subtitle, body, badge_text, popup_type, theme_tone, layout,
          image_url, promo_code, accent_color, max_width, show_backdrop,
          cta_label, cta_action_type, cta_target, secondary_cta_label,
          target_routes_json, target_city, target_audience, trigger_mode, delay_seconds,
          frequency, dismissible, priority, starts_at, ends_at, is_active, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        popup.id,
        popup.title,
        popup.subtitle,
        popup.body,
        popup.badgeText,
        popup.popupType,
        popup.themeTone,
        popup.layout,
        popup.imageUrl,
        popup.promoCode || '',
        popup.accentColor || '',
        popup.maxWidth || 'md',
        popup.showBackdrop !== false ? 1 : 0,
        popup.ctaLabel,
        popup.ctaActionType,
        popup.ctaTarget,
        popup.secondaryCtaLabel,
        JSON.stringify(popup.targetRoutes),
        popup.targetCity,
        popup.targetAudience,
        popup.triggerMode,
        popup.delaySeconds,
        popup.frequency,
        popup.dismissible ? 1 : 0,
        popup.priority,
        popup.startsAt,
        popup.endsAt,
        popup.isActive ? 1 : 0,
        now,
        now
      );
      await appendAuditLog(actorName, 'POPUP_CREATED', 'admin_popup', popup.id, popup.title);
    }
    return popup;
  },

  async updatePopup(
    id: string,
    input: Partial<Omit<AdminPopup, 'id' | 'createdAt' | 'updatedAt'>>,
    actorName: string
  ): Promise<AdminPopup | null> {
    const all = await this.listPopups(false);
    const existing = all.find((p) => p.id === id);
    if (!existing) return null;

    const now = new Date().toISOString();
    const merged: AdminPopup = {
      ...existing,
      ...input,
      imageUrl:
        input.imageUrl !== undefined
          ? safeHttpOrRelativeUrl(input.imageUrl, true)
          : existing.imageUrl,
      ctaTarget:
        input.ctaActionType === 'external_url' ||
        (input.ctaActionType === undefined && existing.ctaActionType === 'external_url')
          ? safeHttpOrRelativeUrl(input.ctaTarget ?? existing.ctaTarget, false)
          : (input.ctaTarget ?? existing.ctaTarget),
      updatedAt: now,
    };

    memPopups = memPopups.map((p) => (p.id === id ? merged : p));

    const sb = getSupabaseAdmin();
    if (sb) {
      await sb
        .from('admin_popups')
        .update({
          title: merged.title,
          subtitle: merged.subtitle,
          body: merged.body,
          badge_text: merged.badgeText,
          popup_type: merged.popupType,
          theme_tone: merged.themeTone,
          layout: merged.layout,
          image_url: merged.imageUrl,
          promo_code: merged.promoCode || '',
          accent_color: merged.accentColor || '',
          max_width: merged.maxWidth || 'md',
          show_backdrop: merged.showBackdrop !== false,
          cta_label: merged.ctaLabel,
          cta_action_type: merged.ctaActionType,
          cta_target: merged.ctaTarget,
          secondary_cta_label: merged.secondaryCtaLabel,
          target_routes_json: merged.targetRoutes,
          target_city: merged.targetCity,
          target_audience: merged.targetAudience,
          trigger_mode: merged.triggerMode,
          delay_seconds: merged.delaySeconds,
          frequency: merged.frequency,
          dismissible: merged.dismissible,
          priority: merged.priority,
          starts_at: merged.startsAt,
          ends_at: merged.endsAt,
          is_active: merged.isActive,
          updated_at: now,
        })
        .eq('id', id);
      await appendAuditLog(
        actorName,
        'POPUP_UPDATED',
        'admin_popup',
        id,
        `${merged.title} (active=${merged.isActive})`
      );
      return merged;
    }

    if (isSqliteAvailable()) {
      db.prepare(`
        UPDATE admin_popups SET
          title = ?, subtitle = ?, body = ?, badge_text = ?, popup_type = ?, theme_tone = ?, layout = ?,
          image_url = ?, promo_code = ?, accent_color = ?, max_width = ?, show_backdrop = ?,
          cta_label = ?, cta_action_type = ?, cta_target = ?, secondary_cta_label = ?,
          target_routes_json = ?, target_city = ?, target_audience = ?, trigger_mode = ?, delay_seconds = ?,
          frequency = ?, dismissible = ?, priority = ?, starts_at = ?, ends_at = ?, is_active = ?, updated_at = ?
        WHERE id = ?
      `).run(
        merged.title,
        merged.subtitle,
        merged.body,
        merged.badgeText,
        merged.popupType,
        merged.themeTone,
        merged.layout,
        merged.imageUrl,
        merged.promoCode || '',
        merged.accentColor || '',
        merged.maxWidth || 'md',
        merged.showBackdrop !== false ? 1 : 0,
        merged.ctaLabel,
        merged.ctaActionType,
        merged.ctaTarget,
        merged.secondaryCtaLabel,
        JSON.stringify(merged.targetRoutes),
        merged.targetCity,
        merged.targetAudience,
        merged.triggerMode,
        merged.delaySeconds,
        merged.frequency,
        merged.dismissible ? 1 : 0,
        merged.priority,
        merged.startsAt,
        merged.endsAt,
        merged.isActive ? 1 : 0,
        now,
        id
      );
      await appendAuditLog(
        actorName,
        'POPUP_UPDATED',
        'admin_popup',
        id,
        `${merged.title} (active=${merged.isActive})`
      );
    }
    return merged;
  },

  async deletePopup(id: string, actorName: string): Promise<void> {
    memPopups = memPopups.filter((p) => p.id !== id);
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('admin_popups').delete().eq('id', id);
      await appendAuditLog(actorName, 'POPUP_DELETED', 'admin_popup', id, 'Deleted by admin');
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare('DELETE FROM admin_popups WHERE id = ?').run(id);
      await appendAuditLog(actorName, 'POPUP_DELETED', 'admin_popup', id, 'Deleted by admin');
    }
  },

  async getPublicMarketplaceConfig(): Promise<MarketplacePublicConfig> {
    const [paymentConfig, mapConfig, activePopups, notifConfig] = await Promise.all([
      this.getPaymentConfig(),
      this.getMapConfig(),
      this.listPopups(true),
      this.getNotificationConfig(),
    ]);
    const versionStamps = [
      paymentConfig.updatedAt || '',
      mapConfig.updatedAt || '',
      notifConfig.updatedAt || '',
      ...activePopups.map((p) => p.updatedAt || ''),
    ]
      .filter(Boolean)
      .sort()
      .reverse();
    return {
      paymentConfig,
      mapConfig: sanitizePublicMapConfig(mapConfig),
      activePopups,
      whatsappBusinessNumber: notifConfig.whatsappBusinessNumber,
      whatsappAlertsEnabled: notifConfig.whatsappEnabled,
      legalIdentity: buildLegalIdentityConfig(),
      paymentMode: paymentGateway.isLiveConfigured() ? 'live' : 'sandbox',
      version: versionStamps[0] || '1.0.0',
    };
  },

  // ---------------- ADMIN MULTI-COMPANION CREATOR / EDITOR ----------------
  async createAdminCompanion(
    d: AdminCompanionInput,
    actorName: string
  ): Promise<Companion> {
    const id = `comp-${crypto.randomBytes(5).toString('hex')}`;
    const baseSlug = slugifyCompanion(d.name, d.city);
    const now = new Date().toISOString();
    const citySpots: PublicVenue[] = getPublicVenuesForCity(d.city);
    const avatar = safeHttpOrRelativeUrl(d.avatar, true) || citySpots[0]?.image || JAIPUR_VENUES[0].image;
    const tierNum = Math.min(4, Math.max(1, d.vettingTier)) as 1 | 2 | 3 | 4;
    const defaultTierLabel =
      tierNum === 4
        ? 'Tier 4 • Police & Background Cleared'
        : tierNum === 3
          ? 'Tier 3 • 3D Liveness & DigiLocker Verified'
          : tierNum === 2
            ? 'Tier 2 • DigiLocker Govt ID Verified'
            : 'Tier 1 • Phone & 18+ Verified';
    const verificationLabel = d.verificationLabel?.trim() || defaultTierLabel;
    const neighborhoodKey =
      d.neighborhood
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'central-hub';

    const permittedActivities = d.activities.map((act, idx) => ({
      id: `act-${idx + 1}`,
      title: `${act} Meetup`,
      category: act,
      icon: act.toLowerCase().includes('cafe')
        ? 'coffee'
        : act.toLowerCase().includes('art')
          ? 'palette'
          : act.toLowerCase().includes('theatre') || act.toLowerCase().includes('movie')
            ? 'theaters'
            : 'location_city',
      badge: 'Verified Public',
      description: `Strictly platonic public-venue ${act.toLowerCase()} in ${d.neighborhood}, ${d.city}.`,
      duration: `${d.minHours} – ${Math.min(6, d.minHours + 2)} Hours`,
      pace: 'Public Venues Only',
    }));

    const availabilityMatrix = [
      {
        slotLabel: 'Morning (09:30 AM – 12:30 PM)',
        days: [
          { day: 'Thu', dateLabel: 'Dec 04', status: 'available' as const, startTime: '09:30 AM' },
          { day: 'Fri', dateLabel: 'Dec 05', status: 'available' as const, startTime: '09:30 AM' },
          { day: 'Sat', dateLabel: 'Dec 06', status: 'available' as const, startTime: '09:30 AM' },
          { day: 'Sun', dateLabel: 'Dec 07', status: 'available' as const, startTime: '09:30 AM' },
        ],
      },
      {
        slotLabel: 'Afternoon (03:30 PM – 06:30 PM)',
        days: [
          { day: 'Thu', dateLabel: 'Dec 04', status: 'available' as const, startTime: '03:30 PM' },
          { day: 'Fri', dateLabel: 'Dec 05', status: 'available' as const, startTime: '03:30 PM' },
          { day: 'Sat', dateLabel: 'Dec 06', status: 'available' as const, startTime: '03:30 PM' },
          { day: 'Sun', dateLabel: 'Dec 07', status: 'available' as const, startTime: '03:30 PM' },
        ],
      },
    ];

    const extendedBio = d.extendedBio?.trim() || d.bio;
    const interests = d.interests && d.interests.length > 0 ? d.interests : d.activities.map((a) => `✨ ${a}`);
    const preferredVenues =
      d.preferredVenues && d.preferredVenues.length > 0
        ? d.preferredVenues
        : citySpots.map((s: PublicVenue) => s.name);
    const memberSince = d.memberSince?.trim() || 'Nov 2026';
    const completionRate = d.completionRate?.trim() || '100%';
    const avgResponse = d.avgResponse?.trim() || '~12 Minutes';

    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: slugExists } = await sb
        .from('companions')
        .select('id')
        .eq('slug', baseSlug)
        .maybeSingle();
      const slug = slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;

      const pgPayload = {
        id,
        slug,
        owner_user_id: null,
        status: d.status,
        is_demo: false,
        is_sponsored: d.isSponsored,
        accepting_bookings: d.acceptingBookings,
        name: d.name,
        age: d.age,
        tagline: d.tagline,
        city: d.city,
        neighborhood: `${d.neighborhood}, ${d.city}`,
        neighborhood_key: neighborhoodKey,
        rating: 5.0,
        review_count: 0,
        hourly_rate_inr: d.hourlyRate,
        min_hours: d.minHours,
        vetting_tier: tierNum,
        verification_label: verificationLabel,
        languages: d.languages,
        bio: d.bio,
        extended_bio: extendedBio,
        interests_json: interests,
        activities_json: d.activities,
        activity_categories_json: d.activities,
        preferred_venues_json: preferredVenues,
        avatar,
        avatar_alt: `Verified SathiSarthi companion portrait for ${d.name}`,
        available_today: d.availableToday,
        weekend_only: d.weekendOnly,
        member_since: memberSince,
        completion_rate: completionRate,
        avg_response: avgResponse,
        public_spots_json: citySpots,
        permitted_activities_json: permittedActivities,
        availability_matrix_json: availabilityMatrix,
        created_at: now,
      };
      const attempt0006 = await sb.from('companions').insert({
        ...pgPayload,
        admin_created: true,
        created_by_admin: actorName,
      });
      if (attempt0006.error) {
        const msg = String(attempt0006.error.message || '').toLowerCase();
        if (attempt0006.error.code === '42703' || msg.includes('schema cache') || msg.includes('admin_created')) {
          const fallback = await sb.from('companions').insert(pgPayload);
          if (fallback.error) throw new Error(fallback.error.message);
        } else {
          throw new Error(attempt0006.error.message);
        }
      }
      await appendAuditLog(
        actorName,
        'COMPANION_CREATED_BY_ADMIN',
        'companion',
        id,
        `${d.name} (${d.city}, ₹${d.hourlyRate}/hr, status=${d.status})`
      );
      return {
        id,
        slug,
        status: d.status,
        isDemo: false,
        isSponsored: d.isSponsored,
        acceptingBookings: d.acceptingBookings,
        name: d.name,
        age: d.age,
        tagline: d.tagline,
        city: d.city,
        neighborhood: `${d.neighborhood}, ${d.city}`,
        neighborhoodKey,
        rating: 5.0,
        reviewCount: 0,
        hourlyRate: d.hourlyRate,
        minHours: d.minHours,
        vettingTier: tierNum,
        verificationLabel,
        languages: d.languages,
        bio: d.bio,
        extendedBio,
        interests,
        activities: d.activities,
        activityCategories: d.activities,
        preferredVenues,
        avatar,
        avatarAlt: `Verified Sathi companion portrait for ${d.name}`,
        availableToday: d.availableToday,
        weekendOnly: d.weekendOnly,
        memberSince,
        completionRate,
        avgResponse,
        publicSpots: citySpots,
        permittedActivities,
        reviews: [],
        availabilityMatrix,
      };
    }

    if (!isSqliteAvailable()) {
      throw new Error('STORAGE_UNAVAILABLE');
    }

    const slugExists = db.prepare('SELECT id FROM companions WHERE slug = ?').get(baseSlug);
    const slug = slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;

    db.prepare(`
      INSERT INTO companions (
        id, slug, owner_user_id, status, is_demo, is_sponsored, accepting_bookings,
        name, age, tagline, city, neighborhood, neighborhood_key, rating, review_count,
        hourly_rate, min_hours, vetting_tier, verification_label, languages_json,
        bio, extended_bio, interests_json, activities_json, activity_categories_json,
        preferred_venues_json, avatar, avatar_alt, available_today, weekend_only,
        member_since, completion_rate, avg_response, public_spots_json,
        permitted_activities_json, availability_matrix_json, admin_created, created_by_admin, created_at
      ) VALUES (?, ?, NULL, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      id,
      slug,
      d.status,
      d.isSponsored ? 1 : 0,
      d.acceptingBookings ? 1 : 0,
      d.name,
      d.age,
      d.tagline,
      d.city,
      `${d.neighborhood}, ${d.city}`,
      neighborhoodKey,
      d.hourlyRate,
      d.minHours,
      tierNum,
      verificationLabel,
      JSON.stringify(d.languages),
      d.bio,
      extendedBio,
      JSON.stringify(interests),
      JSON.stringify(d.activities),
      JSON.stringify(d.activities),
      JSON.stringify(preferredVenues),
      avatar,
      `Verified SathiSarthi companion portrait for ${d.name}`,
      d.availableToday ? 1 : 0,
      d.weekendOnly ? 1 : 0,
      memberSince,
      completionRate,
      avgResponse,
      JSON.stringify(citySpots),
      JSON.stringify(permittedActivities),
      JSON.stringify(availabilityMatrix),
      actorName,
      now
    );

    await appendAuditLog(
      actorName,
      'COMPANION_CREATED_BY_ADMIN',
      'companion',
      id,
      `${d.name} (${d.city}, ₹${d.hourlyRate}/hr, status=${d.status})`
    );

    return {
      id,
      slug,
      status: d.status,
      isDemo: false,
      isSponsored: d.isSponsored,
      acceptingBookings: d.acceptingBookings,
      name: d.name,
      age: d.age,
      tagline: d.tagline,
      city: d.city,
      neighborhood: `${d.neighborhood}, ${d.city}`,
      neighborhoodKey,
      rating: 5.0,
      reviewCount: 0,
      hourlyRate: d.hourlyRate,
      minHours: d.minHours,
      vettingTier: tierNum,
      verificationLabel,
      languages: d.languages,
      bio: d.bio,
      extendedBio,
      interests,
      activities: d.activities,
      activityCategories: d.activities,
      preferredVenues,
      avatar,
      avatarAlt: `Verified Sathi companion portrait for ${d.name}`,
      availableToday: d.availableToday,
      weekendOnly: d.weekendOnly,
      memberSince,
      completionRate,
      avgResponse,
      publicSpots: citySpots,
      permittedActivities,
      reviews: [],
      availabilityMatrix,
    };
  },

  async updateAdminCompanion(
    id: string,
    d: Partial<AdminCompanionInput>,
    actorName: string
  ): Promise<boolean> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing } = await sb.from('companions').select('*').eq('id', id).maybeSingle();
      if (!existing) return false;
      const patch: Record<string, unknown> = {};
      if (d.name !== undefined) patch.name = d.name;
      if (d.age !== undefined) patch.age = d.age;
      if (d.tagline !== undefined) patch.tagline = d.tagline;
      if (d.city !== undefined) patch.city = d.city;
      if (d.neighborhood !== undefined) {
        patch.neighborhood = d.neighborhood.includes(',') ? d.neighborhood : `${d.neighborhood}, ${d.city || existing.city}`;
      }
      if (d.hourlyRate !== undefined) patch.hourly_rate_inr = d.hourlyRate;
      if (d.minHours !== undefined) patch.min_hours = d.minHours;
      if (d.vettingTier !== undefined) patch.vetting_tier = d.vettingTier;
      if (d.verificationLabel !== undefined) patch.verification_label = d.verificationLabel;
      if (d.bio !== undefined) {
        patch.bio = d.bio;
        if (d.extendedBio === undefined) patch.extended_bio = d.bio;
      }
      if (d.extendedBio !== undefined) patch.extended_bio = d.extendedBio;
      if (d.interests !== undefined) patch.interests_json = d.interests;
      if (d.preferredVenues !== undefined) patch.preferred_venues_json = d.preferredVenues;
      if (d.memberSince !== undefined) patch.member_since = d.memberSince;
      if (d.completionRate !== undefined) patch.completion_rate = d.completionRate;
      if (d.avgResponse !== undefined) patch.avg_response = d.avgResponse;
      if (d.city !== undefined) patch.public_spots_json = getPublicVenuesForCity(d.city);
      if (d.activities !== undefined) {
        patch.activities_json = d.activities;
        patch.activity_categories_json = d.activities;
      }
      if (d.languages !== undefined) patch.languages = d.languages;
      if (d.avatar !== undefined) {
        const safe = safeHttpOrRelativeUrl(d.avatar, true);
        if (safe) patch.avatar = safe;
      }
      if (d.status !== undefined) patch.status = d.status;
      if (d.isSponsored !== undefined) patch.is_sponsored = d.isSponsored;
      if (d.acceptingBookings !== undefined) patch.accepting_bookings = d.acceptingBookings;
      if (d.availableToday !== undefined) patch.available_today = d.availableToday;
      if (d.weekendOnly !== undefined) patch.weekend_only = d.weekendOnly;

      const { error } = await sb.from('companions').update(patch).eq('id', id);
      if (error) throw new Error(error.message);
      await appendAuditLog(actorName, 'COMPANION_UPDATED_BY_ADMIN', 'companion', id, `Updated fields: ${Object.keys(patch).join(', ')}`);
      return true;
    }

    if (!isSqliteAvailable()) return false;
    const existing = db.prepare('SELECT * FROM companions WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) return false;

    const nextName = d.name ?? String(existing.name);
    const nextAge = d.age ?? Number(existing.age);
    const nextTagline = d.tagline ?? String(existing.tagline);
    const nextCity = d.city ?? String(existing.city);
    const nextNeighborhood =
      d.neighborhood !== undefined
        ? d.neighborhood.includes(',')
          ? d.neighborhood
          : `${d.neighborhood}, ${nextCity}`
        : String(existing.neighborhood);
    const nextRate = d.hourlyRate ?? Number(existing.hourly_rate);
    const nextMinHours = d.minHours ?? Number(existing.min_hours);
    const nextTier = d.vettingTier ?? Number(existing.vetting_tier);
    const nextLabel = d.verificationLabel ?? String(existing.verification_label);
    const nextBio = d.bio ?? String(existing.bio);
    const nextExtendedBio = d.extendedBio ?? (d.bio ?? String(existing.extended_bio || nextBio));
    const nextInterests = d.interests ? JSON.stringify(d.interests) : String(existing.interests_json || '[]');
    const nextPreferredVenues = d.preferredVenues ? JSON.stringify(d.preferredVenues) : String(existing.preferred_venues_json || '[]');
    const nextPublicSpots = d.city ? JSON.stringify(getPublicVenuesForCity(d.city)) : String(existing.public_spots_json || '[]');
    const nextActivities = d.activities
      ? JSON.stringify(d.activities)
      : String(existing.activities_json);
    const nextCategories = d.activities
      ? JSON.stringify(d.activities)
      : String(existing.activity_categories_json);
    const nextLanguages = d.languages ? JSON.stringify(d.languages) : String(existing.languages_json);
    const nextAvatar = d.avatar ? safeHttpOrRelativeUrl(d.avatar, true) || String(existing.avatar) : String(existing.avatar);
    const nextStatus = d.status ?? String(existing.status);
    const nextSponsored = d.isSponsored !== undefined ? (d.isSponsored ? 1 : 0) : Number(existing.is_sponsored);
    const nextAccepting = d.acceptingBookings !== undefined ? (d.acceptingBookings ? 1 : 0) : Number(existing.accepting_bookings);
    const nextAvailToday = d.availableToday !== undefined ? (d.availableToday ? 1 : 0) : Number(existing.available_today);
    const nextWeekendOnly = d.weekendOnly !== undefined ? (d.weekendOnly ? 1 : 0) : Number(existing.weekend_only);

    db.prepare(`
      UPDATE companions SET
        name = ?, age = ?, tagline = ?, city = ?, neighborhood = ?,
        hourly_rate = ?, min_hours = ?, vetting_tier = ?, verification_label = ?,
        bio = ?, extended_bio = ?, interests_json = ?, preferred_venues_json = ?, public_spots_json = ?,
        activities_json = ?, activity_categories_json = ?,
        languages_json = ?, avatar = ?, status = ?, is_sponsored = ?,
        accepting_bookings = ?, available_today = ?, weekend_only = ?
      WHERE id = ?
    `).run(
      nextName,
      nextAge,
      nextTagline,
      nextCity,
      nextNeighborhood,
      nextRate,
      nextMinHours,
      nextTier,
      nextLabel,
      nextBio,
      nextExtendedBio,
      nextInterests,
      nextPreferredVenues,
      nextPublicSpots,
      nextActivities,
      nextCategories,
      nextLanguages,
      nextAvatar,
      nextStatus,
      nextSponsored,
      nextAccepting,
      nextAvailToday,
      nextWeekendOnly,
      id
    );

    await appendAuditLog(actorName, 'COMPANION_UPDATED_BY_ADMIN', 'companion', id, `${nextName} (${nextStatus})`);
    return true;
  },

  async deleteAdminCompanion(id: string, actorName: string): Promise<boolean> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('companions').delete().eq('id', id);
      if (error) throw new Error(error.message);
      await appendAuditLog(actorName, 'COMPANION_DELETED', 'companion', id, 'Removed by administrator');
      return true;
    }
    if (!isSqliteAvailable()) return false;
    const res = db.prepare('DELETE FROM companions WHERE id = ?').run(id);
    if (res.changes === 0) return false;
    await appendAuditLog(actorName, 'COMPANION_DELETED', 'companion', id, 'Removed by administrator');
    return true;
  },

  // ---------------- SUBSCRIPTION PLANS CRUD ----------------
  async listAllPlansAdmin(): Promise<SubscriptionPlan[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('subscription_plans')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('monthly_price_inr', { ascending: true });
      if (!data || data.length === 0) return INITIAL_SUBSCRIPTION_PLANS;
      return data.map((p) => ({
        key: String(p.key),
        name: String(p.name),
        audience: p.audience as SubscriptionPlan['audience'],
        monthlyPriceInr: Number(p.monthly_price_inr),
        annualPriceInr: Number(p.annual_price_inr),
        badge: String(p.badge),
        highlighted: Boolean(p.highlighted),
        enquiriesLimit: Number(p.enquiries_limit),
        features: parseJson<string[]>(p.features_json, []),
        active: Boolean(p.active),
        description: p.description ? String(p.description) : undefined,
        commissionNote: p.commission_note ? String(p.commission_note) : undefined,
        sortOrder: Number(p.sort_order ?? 100),
      }));
    }
    if (!isSqliteAvailable()) return INITIAL_SUBSCRIPTION_PLANS;
    const rows = db
      .prepare('SELECT * FROM subscription_plans ORDER BY COALESCE(sort_order, 100) ASC, monthly_price_inr ASC')
      .all() as Record<string, unknown>[];
    return rows.map((p) => ({
      key: String(p.key),
      name: String(p.name),
      audience: p.audience as SubscriptionPlan['audience'],
      monthlyPriceInr: Number(p.monthly_price_inr),
      annualPriceInr: Number(p.annual_price_inr),
      badge: String(p.badge),
      highlighted: Boolean(p.highlighted),
      enquiriesLimit: Number(p.enquiries_limit),
      features: parseJson<string[]>(p.features_json, []),
      active: Boolean(p.active),
      description: p.description ? String(p.description) : undefined,
      commissionNote: p.commission_note ? String(p.commission_note) : undefined,
      sortOrder: Number(p.sort_order ?? 100),
    }));
  },

  async upsertPlanAdmin(
    input: Omit<SubscriptionPlan, 'key'> & { key?: string },
    actorName: string
  ): Promise<SubscriptionPlan> {
    const rawSlug = `${input.audience}-${input.name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const key = input.key?.trim() || `${rawSlug}-${crypto.randomBytes(2).toString('hex')}`;
    const plan: SubscriptionPlan = {
      key,
      name: input.name,
      audience: input.audience,
      monthlyPriceInr: input.monthlyPriceInr,
      annualPriceInr: input.annualPriceInr,
      badge: input.badge,
      highlighted: input.highlighted,
      enquiriesLimit: input.enquiriesLimit,
      features: input.features,
      active: input.active,
      description: input.description || '',
      commissionNote: input.commissionNote || '',
      sortOrder: input.sortOrder ?? 100,
    };

    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from('subscription_plans').upsert(
        {
          key: plan.key,
          name: plan.name,
          audience: plan.audience,
          monthly_price_inr: plan.monthlyPriceInr,
          annual_price_inr: plan.annualPriceInr,
          badge: plan.badge,
          highlighted: plan.highlighted,
          enquiries_limit: plan.enquiriesLimit,
          features_json: plan.features,
          active: plan.active,
          description: plan.description || '',
          commission_note: plan.commissionNote || '',
          sort_order: plan.sortOrder ?? 100,
        },
        { onConflict: 'key' }
      );
      if (error) throw new Error(error.message);
      await appendAuditLog(actorName, 'PLAN_UPSERTED', 'subscription_plan', plan.key, `${plan.name} ₹${plan.monthlyPriceInr}/mo`);
      return plan;
    }

    if (!isSqliteAvailable()) throw new Error('STORAGE_UNAVAILABLE');
    db.prepare(`
      INSERT OR REPLACE INTO subscription_plans (
        key, name, audience, monthly_price_inr, annual_price_inr,
        badge, highlighted, enquiries_limit, features_json, active,
        description, commission_note, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      plan.key,
      plan.name,
      plan.audience,
      plan.monthlyPriceInr,
      plan.annualPriceInr,
      plan.badge,
      plan.highlighted ? 1 : 0,
      plan.enquiriesLimit,
      JSON.stringify(plan.features),
      plan.active ? 1 : 0,
      plan.description || '',
      plan.commissionNote || '',
      plan.sortOrder ?? 100
    );
    await appendAuditLog(actorName, 'PLAN_UPSERTED', 'subscription_plan', plan.key, `${plan.name} ₹${plan.monthlyPriceInr}/mo`);
    return plan;
  },

  async deletePlanAdmin(key: string, actorName: string): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('subscription_plans').delete().eq('key', key);
      await appendAuditLog(actorName, 'PLAN_DELETED', 'subscription_plan', key, 'Deleted by administrator');
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare('DELETE FROM subscription_plans WHERE key = ?').run(key);
      await appendAuditLog(actorName, 'PLAN_DELETED', 'subscription_plan', key, 'Deleted by administrator');
    }
  },

  // ---------------- USER NOTIFICATION PREFERENCES & WHATSAPP ----------------
  async getUserNotificationPrefs(
    userId: string
  ): Promise<{ whatsappOptIn: boolean; whatsappNumber: string }> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from('users')
        .select('phone, whatsapp_opt_in, whatsapp_number')
        .eq('id', userId)
        .maybeSingle();
      if (!data) return { whatsappOptIn: true, whatsappNumber: '' };
      return {
        whatsappOptIn: data.whatsapp_opt_in !== false,
        whatsappNumber: String(data.whatsapp_number || data.phone || ''),
      };
    }
    if (!isSqliteAvailable()) return { whatsappOptIn: true, whatsappNumber: '' };
    const row = db
      .prepare('SELECT phone, whatsapp_opt_in, whatsapp_number FROM users WHERE id = ?')
      .get(userId) as { phone?: string; whatsapp_opt_in?: number; whatsapp_number?: string } | undefined;
    if (!row) return { whatsappOptIn: true, whatsappNumber: '' };
    return {
      whatsappOptIn: row.whatsapp_opt_in !== 0,
      whatsappNumber: String(row.whatsapp_number || row.phone || ''),
    };
  },

  async updateUserNotificationPrefs(
    userId: string,
    whatsappOptIn: boolean,
    whatsappNumber?: string
  ): Promise<{ whatsappOptIn: boolean; whatsappNumber: string }> {
    const cleanPhone = whatsappNumber ? normalizePhone(whatsappNumber) : undefined;
    const sb = getSupabaseAdmin();
    if (sb) {
      const patch: Record<string, unknown> = { whatsapp_opt_in: whatsappOptIn };
      if (cleanPhone !== undefined) patch.whatsapp_number = cleanPhone;
      await sb.from('users').update(patch).eq('id', userId);
      return this.getUserNotificationPrefs(userId);
    }
    if (isSqliteAvailable()) {
      if (cleanPhone !== undefined) {
        db.prepare('UPDATE users SET whatsapp_opt_in = ?, whatsapp_number = ? WHERE id = ?').run(
          whatsappOptIn ? 1 : 0,
          cleanPhone,
          userId
        );
      } else {
        db.prepare('UPDATE users SET whatsapp_opt_in = ? WHERE id = ?').run(
          whatsappOptIn ? 1 : 0,
          userId
        );
      }
      return this.getUserNotificationPrefs(userId);
    }
    return { whatsappOptIn, whatsappNumber: cleanPhone || '' };
  },

  // ---------------- NOTIFICATIONS & WHATSAPP DISPATCH ----------------
  async listNotificationsForUser(userId: string): Promise<{
    notifications: UserNotificationRecord[];
    unreadCount: number;
    whatsappOptIn: boolean;
    whatsappNumber: string;
  }> {
    const prefs = await this.getUserNotificationPrefs(userId);
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('user_notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(40);
      const list =
        !error && data
          ? data.map(hydrateNotification)
          : memNotifications.filter((n) => n.userId === userId);
      return {
        notifications: list,
        unreadCount: list.filter((n) => !n.read).length,
        ...prefs,
      };
    }

    if (!isSqliteAvailable()) {
      const list = memNotifications.filter((n) => n.userId === userId);
      return {
        notifications: list,
        unreadCount: list.filter((n) => !n.read).length,
        ...prefs,
      };
    }

    const rows = db
      .prepare(
        'SELECT * FROM user_notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 40'
      )
      .all(userId) as Record<string, unknown>[];
    const list = rows.map(hydrateNotification);
    return {
      notifications: list,
      unreadCount: list.filter((n) => !n.read).length,
      ...prefs,
    };
  },

  async markNotificationRead(userId: string, id: string): Promise<void> {
    memNotifications = memNotifications.map((n) =>
      n.id === id && n.userId === userId ? { ...n, read: true } : n
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('user_notifications').update({ read: true }).eq('id', id).eq('user_id', userId);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare('UPDATE user_notifications SET read = 1 WHERE id = ? AND user_id = ?').run(
        id,
        userId
      );
    }
  },

  async markAllNotificationsRead(userId: string): Promise<void> {
    memNotifications = memNotifications.map((n) =>
      n.userId === userId ? { ...n, read: true } : n
    );
    const sb = getSupabaseAdmin();
    if (sb) {
      await sb.from('user_notifications').update({ read: true }).eq('user_id', userId);
      return;
    }
    if (isSqliteAvailable()) {
      db.prepare('UPDATE user_notifications SET read = 1 WHERE user_id = ?').run(userId);
    }
  },

  async dispatchEventNotification(params: {
    type: NotificationTypeKey;
    targetUserIds?: string[];
    targetAudience?: 'all' | 'customers' | 'companions' | 'city' | 'direct' | 'selected';
    targetCity?: CityHub;
    directPhoneOrEmail?: string;
    titleOverride?: string;
    bodyOverride?: string;
    priorityOverride?: NotificationPriority;
    vars?: Record<string, string | number | undefined>;
    ctaLabel?: string;
    ctaRoute?: string;
    forceInApp?: boolean;
    forceWhatsapp?: boolean;
  }): Promise<{
    deliveredInApp: number;
    whatsappDispatched: number;
    manualLinksGenerated: number;
    failedDeliveries: number;
    logs: WhatsAppDispatchLog[];
  }> {
    const config = await this.getNotificationConfig();
    const rule = config.rules.find((r) => r.type === params.type);
    if (rule && !rule.enabled && !params.forceInApp && !params.forceWhatsapp) {
      return {
        deliveredInApp: 0,
        whatsappDispatched: 0,
        manualLinksGenerated: 0,
        failedDeliveries: 0,
        logs: [],
      };
    }

    const sendInApp = params.forceInApp ?? (rule ? rule.inAppEnabled : true);
    const sendWhatsapp =
      config.whatsappEnabled && (params.forceWhatsapp ?? (rule ? rule.whatsappEnabled : true));
    const priority = params.priorityOverride || rule?.priority || 'normal';

    const rawTitle = params.titleOverride || rule?.titleTemplate || 'SathiSarthi Notification';
    const rawBody = params.bodyOverride || rule?.bodyTemplate || '';

    // Resolve recipient users
    let recipients: {
      id: string;
      displayName: string;
      phone: string;
      whatsappOptIn: boolean;
      email: string;
    }[] = [];

    const sb = getSupabaseAdmin();
    if (params.targetAudience === 'direct' && params.directPhoneOrEmail) {
      const ident = params.directPhoneOrEmail.trim();
      const normPhone = normalizePhone(ident);
      if (sb) {
        const { data } = ident.includes('@')
          ? await sb.from('users').select('*').eq('email', ident.toLowerCase()).limit(1)
          : await sb
              .from('users')
              .select('*')
              .or(`phone.eq.${normPhone},whatsapp_number.eq.${normPhone}`)
              .limit(1);
        if (data && data.length > 0) {
          recipients = data.map((u) => ({
            id: String(u.id),
            displayName: String(u.display_name || 'Member'),
            phone: String(u.whatsapp_number || u.phone || normPhone),
            whatsappOptIn: u.whatsapp_opt_in !== false,
            email: String(u.email || ''),
          }));
        }
      } else if (isSqliteAvailable()) {
        const all = db
          .prepare('SELECT * FROM users WHERE is_deleted = 0')
          .all() as Record<string, unknown>[];
        const found = all.find(
          (u) =>
            String(u.email || '').toLowerCase() === ident.toLowerCase() ||
            normalizePhone(String(u.whatsapp_number || u.phone || '')) === normPhone
        );
        if (found) {
          recipients = [
            {
              id: String(found.id),
              displayName: String(found.display_name || 'Member'),
              phone: String(found.whatsapp_number || found.phone || normPhone),
              whatsappOptIn: found.whatsapp_opt_in !== 0,
              email: String(found.email || ''),
            },
          ];
        }
      }

      if (recipients.length === 0 && !ident.includes('@')) {
        recipients = [
          {
            id: `direct-${Date.now()}`,
            displayName: 'Direct WhatsApp Recipient',
            phone: normPhone || ident,
            whatsappOptIn: true,
            email: '',
          },
        ];
      }
    } else {
      let userRows: Record<string, unknown>[] = [];
      if (sb) {
        let query = sb.from('users').select('*').eq('is_deleted', false);
        if (params.targetUserIds && params.targetUserIds.length > 0) {
          query = query.in('id', params.targetUserIds);
        } else if (params.targetAudience === 'customers') {
          query = query.eq('role', 'customer');
        } else if (params.targetAudience === 'companions') {
          query = query.eq('role', 'companion');
        } else if (params.targetAudience === 'city' && params.targetCity) {
          query = query.eq('city', params.targetCity);
        }
        const { data } = await query.limit(100);
        userRows = data || [];
      } else if (isSqliteAvailable()) {
        const rows = db
          .prepare('SELECT * FROM users WHERE is_deleted = 0')
          .all() as Record<string, unknown>[];
        userRows = rows.filter((u) => {
          if (params.targetUserIds && params.targetUserIds.length > 0) {
            return params.targetUserIds.includes(String(u.id));
          }
          if (params.targetAudience === 'customers') return u.role === 'customer';
          if (params.targetAudience === 'companions') return u.role === 'companion';
          if (params.targetAudience === 'city' && params.targetCity) {
            return u.city === params.targetCity;
          }
          return true;
        });
      }

      recipients = userRows.map((u) => ({
        id: String(u.id),
        displayName: String(u.display_name || 'Sathi Member'),
        phone: String(u.whatsapp_number || u.phone || ''),
        whatsappOptIn: u.whatsapp_opt_in !== 0 && u.whatsapp_opt_in !== false,
        email: String(u.email || ''),
      }));
    }

    const now = new Date().toISOString();
    let deliveredInApp = 0;
    let whatsappDispatched = 0;
    let manualLinksGenerated = 0;
    let failedDeliveries = 0;
    const createdLogs: WhatsAppDispatchLog[] = [];

    for (const r of recipients) {
      const notifId = `ntf-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const mergedVars = { ...(params.vars || {}), userName: r.displayName };
      const personalTitle = renderNotificationTemplate(rawTitle, mergedVars);
      const personalBody = renderNotificationTemplate(rawBody, mergedVars);

      let waResult: {
        status: UserNotificationRecord['whatsappStatus'];
        provider: string;
        detail: string;
        whatsappLink: string;
      } = {
        status: 'disabled',
        provider: config.whatsappProvider,
        detail: 'WhatsApp disabled for this notification type.',
        whatsappLink: '',
      };

      const targetPhone = (r.phone || config.whatsappBusinessNumber || '').trim();
      if (sendWhatsapp) {
        if (!r.whatsappOptIn) {
          waResult = {
            status: 'skipped_opt_out',
            provider: config.whatsappProvider,
            detail: 'User opted out of WhatsApp notifications.',
            whatsappLink: '',
          };
        } else if (!targetPhone) {
          waResult = {
            status: 'skipped_opt_out',
            provider: config.whatsappProvider,
            detail: 'No WhatsApp/mobile number configured on member profile or operator settings.',
            whatsappLink: '',
          };
        } else {
          waResult = await dispatchWhatsAppMessage({
            recipientPhone: targetPhone,
            recipientName: r.displayName,
            title: personalTitle,
            body: personalBody,
            provider: config.whatsappProvider,
            webhookUrl: config.whatsappWebhookUrl,
            webhookAuth: config.whatsappWebhookAuth,
            defaultCountryCode: config.whatsappDefaultCountryCode,
          });
          if (waResult.status === 'sent_cloud_api' || waResult.status === 'sent_webhook') {
            whatsappDispatched += 1;
          } else if (waResult.status === 'manual_wa_link' || waResult.status === 'queued_wa_link') {
            manualLinksGenerated += 1;
          } else if (waResult.status === 'failed') {
            failedDeliveries += 1;
          }
        }
      }

      const logRow: WhatsAppDispatchLog = {
        id: `walog-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        notificationId: notifId,
        recipientPhone: targetPhone,
        recipientName: r.displayName,
        type: params.type,
        messageText: `${personalTitle}: ${personalBody}`,
        status: waResult.status,
        provider: waResult.provider,
        detail: waResult.detail,
        whatsappLink: waResult.whatsappLink,
        createdAt: now,
      };
      createdLogs.push(logRow);
      memWhatsappLogs = [logRow, ...memWhatsappLogs].slice(0, 100);

      if (sendInApp && !r.id.startsWith('direct-')) {
        const notifRec: UserNotificationRecord = {
          id: notifId,
          userId: r.id,
          type: params.type,
          title: personalTitle,
          body: personalBody,
          priority,
          ctaLabel: params.ctaLabel || rule?.ctaLabel,
          ctaRoute: params.ctaRoute || rule?.ctaRoute,
          read: false,
          whatsappStatus: waResult.status,
          whatsappLink: waResult.whatsappLink || undefined,
          createdAt: now,
        };
        memNotifications = [notifRec, ...memNotifications].slice(0, 200);
        deliveredInApp += 1;

        if (sb) {
          await sb.from('user_notifications').insert({
            id: notifRec.id,
            user_id: notifRec.userId,
            type: notifRec.type,
            title: notifRec.title,
            body: notifRec.body,
            priority: notifRec.priority,
            cta_label: notifRec.ctaLabel || '',
            cta_route: notifRec.ctaRoute || '',
            read: false,
            whatsapp_status: notifRec.whatsappStatus,
            whatsapp_link: notifRec.whatsappLink || '',
            created_at: now,
          });
        } else if (isSqliteAvailable()) {
          db.prepare(`
            INSERT INTO user_notifications (
              id, user_id, type, title, body, priority, cta_label, cta_route, read, whatsapp_status, whatsapp_link, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
          `).run(
            notifRec.id,
            notifRec.userId,
            notifRec.type,
            notifRec.title,
            notifRec.body,
            notifRec.priority,
            notifRec.ctaLabel || '',
            notifRec.ctaRoute || '',
            notifRec.whatsappStatus,
            notifRec.whatsappLink || '',
            now
          );
        }
      }

      if (sendWhatsapp) {
        if (sb) {
          await sb.from('whatsapp_dispatch_logs').insert({
            id: logRow.id,
            notification_id: notifId,
            recipient_phone: logRow.recipientPhone,
            recipient_name: logRow.recipientName,
            type: logRow.type,
            message_text: logRow.messageText,
            status: logRow.status,
            provider: logRow.provider,
            detail: logRow.detail,
            whatsapp_link: logRow.whatsappLink || '',
            created_at: now,
          });
        } else if (isSqliteAvailable()) {
          db.prepare(`
            INSERT INTO whatsapp_dispatch_logs (
              id, notification_id, recipient_phone, recipient_name, type, message_text, status, provider, detail, whatsapp_link, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            logRow.id,
            notifId,
            logRow.recipientPhone,
            logRow.recipientName,
            logRow.type,
            logRow.messageText,
            logRow.status,
            logRow.provider,
            logRow.detail,
            logRow.whatsappLink || '',
            now
          );
        }
      }
    }

    return {
      deliveredInApp,
      whatsappDispatched,
      manualLinksGenerated,
      failedDeliveries,
      logs: createdLogs,
    };
  },

  async retryWhatsappLog(logId: string, actorName: string): Promise<WhatsAppDispatchLog | null> {
    const { config, dispatchLogs } = await this.getNotificationsCenterAdmin();
    const existing = dispatchLogs.find((l) => l.id === logId);
    if (!existing) return null;

    const [titlePart, ...bodyParts] = existing.messageText.split(': ');
    const waResult = await dispatchWhatsAppMessage({
      recipientPhone: existing.recipientPhone || config.whatsappBusinessNumber,
      recipientName: existing.recipientName || 'Member',
      title: titlePart || 'SathiSarthi Update',
      body: bodyParts.join(': ') || existing.messageText,
      provider: config.whatsappProvider,
      webhookUrl: config.whatsappWebhookUrl,
      webhookAuth: config.whatsappWebhookAuth,
      defaultCountryCode: config.whatsappDefaultCountryCode,
    });

    const sb = getSupabaseAdmin();
    if (sb) {
      await sb
        .from('whatsapp_dispatch_logs')
        .update({
          status: waResult.status,
          provider: waResult.provider,
          detail: `Retry by ${actorName}: ${waResult.detail}`,
          whatsapp_link: waResult.whatsappLink || existing.whatsappLink || '',
        })
        .eq('id', logId);
    } else if (isSqliteAvailable()) {
      db.prepare(
        `UPDATE whatsapp_dispatch_logs SET status = ?, provider = ?, detail = ?, whatsapp_link = ? WHERE id = ?`
      ).run(
        waResult.status,
        waResult.provider,
        `Retry by ${actorName}: ${waResult.detail}`,
        waResult.whatsappLink || existing.whatsappLink || '',
        logId
      );
    }

    await appendAuditLog(actorName, 'WHATSAPP_RETRY_DISPATCHED', 'whatsapp_dispatch_logs', logId, waResult.status);
    return {
      ...existing,
      status: waResult.status,
      provider: waResult.provider,
      detail: `Retry by ${actorName}: ${waResult.detail}`,
      whatsappLink: waResult.whatsappLink || existing.whatsappLink,
    };
  },

  async getNotificationsCenterAdmin(): Promise<{
    config: NotificationConfig;
    dispatchLogs: WhatsAppDispatchLog[];
    whatsappCloudConfigured: boolean;
  }> {
    const config = await this.getNotificationConfig();
    const whatsappCloudConfigured = isWhatsAppCloudApiConfigured();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from('whatsapp_dispatch_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      const dispatchLogs = !error && data ? data.map(hydrateWhatsappLog) : memWhatsappLogs;
      return { config, dispatchLogs, whatsappCloudConfigured };
    }
    if (!isSqliteAvailable()) {
      return { config, dispatchLogs: memWhatsappLogs, whatsappCloudConfigured };
    }
    const rows = db
      .prepare('SELECT * FROM whatsapp_dispatch_logs ORDER BY created_at DESC LIMIT 50')
      .all() as Record<string, unknown>[];
    return {
      config,
      dispatchLogs: rows.map(hydrateWhatsappLog),
      whatsappCloudConfigured,
    };
  },

  async recordBroadcastAudit(actorName: string, summary: string) {
    await appendAuditLog(actorName, 'NOTIFICATION_BROADCAST_SENT', 'notification', 'broadcast', summary);
  },
};
