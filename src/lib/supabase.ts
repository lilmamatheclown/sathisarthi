import { createClient, SupabaseClient } from '@supabase/supabase-js';

const env = import.meta.env as Record<string, string | undefined>;

const buildTimeUrl = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '';
const buildTimeKey =
  env.VITE_SUPABASE_ANON_KEY ||
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  '';

export const isSupabaseClientConfigured = Boolean(buildTimeUrl && buildTimeKey);

let runtimeUrl = buildTimeUrl;
let runtimeKey = buildTimeKey;
let client: SupabaseClient | null = null;
let initPromise: Promise<SupabaseClient | null> | null = null;

function buildClient(url: string, key: string): SupabaseClient {
  return createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!runtimeUrl || !runtimeKey) return null;
  if (!client) {
    client = buildClient(runtimeUrl, runtimeKey);
  }
  return client;
}

export function hasSupabaseClient(): boolean {
  return Boolean(runtimeUrl && runtimeKey);
}

export async function ensureSupabaseClient(): Promise<SupabaseClient | null> {
  const existing = getSupabaseClient();
  if (existing) return existing;

  if (!initPromise) {
    initPromise = (async () => {
      try {
        const res = await fetch('/api/config/public');
        if (!res.ok) return null;
        const data = (await res.json()) as {
          supabaseUrl?: string;
          supabasePublishableKey?: string;
        };
        if (data.supabaseUrl && data.supabasePublishableKey) {
          runtimeUrl = data.supabaseUrl;
          runtimeKey = data.supabasePublishableKey;
          return getSupabaseClient();
        }
      } catch {
        // fallback cleanly to backend local/demo auth
      }
      return null;
    })();
  }
  return initPromise;
}

export function normalizeIndianPhone(raw: string): string {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  return `+${digits}`;
}
