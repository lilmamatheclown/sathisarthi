-- Sathi (सार्थी) — Admin Control Center: Payment QR, Custom Popups, Multi-Plans, Notifications & WhatsApp Integration
-- Safe & idempotent: run in Supabase Dashboard -> SQL Editor AFTER 0002_production_full_schema_and_auth.sql.

-- 1. User WhatsApp Opt-In Preferences
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS whatsapp_opt_in BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS whatsapp_number TEXT NOT NULL DEFAULT '';

-- 2. Platform Settings (Payment QR Config, Checkout Options, Notification & WhatsApp Gateway Config)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT NOT NULL DEFAULT 'system',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Admin Custom Popups (High-Control Targeting, Layout, Themes & Scheduling)
CREATE TABLE IF NOT EXISTS public.admin_popups (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  badge_text TEXT NOT NULL DEFAULT 'Update',
  popup_type TEXT NOT NULL DEFAULT 'announcement',
  theme_tone TEXT NOT NULL DEFAULT 'terracotta',
  layout TEXT NOT NULL DEFAULT 'center_modal',
  image_url TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT 'Explore Now',
  cta_action_type TEXT NOT NULL DEFAULT 'route',
  cta_target TEXT NOT NULL DEFAULT '/companions',
  secondary_cta_label TEXT NOT NULL DEFAULT 'Dismiss',
  target_routes_json JSONB NOT NULL DEFAULT '["all"]'::jsonb,
  target_city TEXT NOT NULL DEFAULT 'All',
  target_audience TEXT NOT NULL DEFAULT 'all',
  trigger_mode TEXT NOT NULL DEFAULT 'immediate',
  delay_seconds INTEGER NOT NULL DEFAULT 0,
  frequency TEXT NOT NULL DEFAULT 'once_per_session',
  dismissible BOOLEAN NOT NULL DEFAULT TRUE,
  priority INTEGER NOT NULL DEFAULT 10,
  starts_at TEXT NOT NULL DEFAULT '',
  ends_at TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. User In-App Notifications + WhatsApp Delivery Tracking
CREATE TABLE IF NOT EXISTS public.user_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal',
  cta_label TEXT NOT NULL DEFAULT '',
  cta_route TEXT NOT NULL DEFAULT '',
  read BOOLEAN NOT NULL DEFAULT FALSE,
  whatsapp_status TEXT NOT NULL DEFAULT 'queued_wa_link',
  whatsapp_link TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON public.user_notifications (user_id, created_at DESC);

-- 5. WhatsApp Dispatch Audit Ledger
CREATE TABLE IF NOT EXISTS public.whatsapp_dispatch_logs (
  id TEXT PRIMARY KEY,
  notification_id TEXT NOT NULL DEFAULT '',
  recipient_phone TEXT NOT NULL,
  recipient_name TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL,
  message_text TEXT NOT NULL,
  status TEXT NOT NULL,
  provider TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  whatsapp_link TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Enable RLS (backend service_role retains full access)
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_popups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_dispatch_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_active_popups ON public.admin_popups;
CREATE POLICY public_read_active_popups
  ON public.admin_popups FOR SELECT
  USING (is_active = TRUE);

DROP POLICY IF EXISTS user_read_own_notifications ON public.user_notifications;
CREATE POLICY user_read_own_notifications
  ON public.user_notifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = user_notifications.user_id AND u.auth_user_id = auth.uid()
    )
  );

GRANT ALL PRIVILEGES ON TABLE public.platform_settings, public.admin_popups, public.user_notifications, public.whatsapp_dispatch_logs TO postgres, service_role;
