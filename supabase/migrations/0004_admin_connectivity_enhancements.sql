-- Sathi (सार्थी) — Admin Control Center Enhancements (Popups & Plans Extended Customization)
-- Safe & idempotent: run in Supabase Dashboard -> SQL Editor AFTER 0003_admin_control_center.sql.

ALTER TABLE public.admin_popups
  ADD COLUMN IF NOT EXISTS promo_code TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS accent_color TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS max_width TEXT NOT NULL DEFAULT 'md',
  ADD COLUMN IF NOT EXISTS show_backdrop BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.subscription_plans
  ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS commission_note TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 10;
