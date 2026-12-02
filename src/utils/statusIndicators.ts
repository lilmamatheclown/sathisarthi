/**
 * Shared semantic visual styles and indicator emojis for account KYC,
 * payments, bookings, and moderation states across Light & Dark themes.
 */

export interface StatusIndicatorStyle {
  emoji: string;
  badgeClass: string;
}

export function getSemanticStatusStyle(rawStatus: string): StatusIndicatorStyle {
  const s = String(rawStatus || '').trim().toLowerCase();

  if (
    s.includes('verified') ||
    s === 'approved' ||
    s === 'captured' ||
    s === 'settled' ||
    s === 'processed' ||
    s === 'resolved' ||
    s === 'past' ||
    s === 'live' ||
    s === 'sent_cloud_api' ||
    s === 'sent_webhook' ||
    s === 'ok'
  ) {
    return {
      emoji: s === 'live' ? '🟢' : '✅',
      badgeClass:
        'bg-emerald-50 text-emerald-800 border-emerald-300/70 dark:bg-emerald-950/65 dark:text-emerald-200 dark:border-emerald-700/50',
    };
  }

  if (
    s.includes('pending') ||
    s.includes('review') ||
    s === 'changes_requested' ||
    s === 'upcoming' ||
    s === 'manual_wa_link' ||
    s === 'queued_wa_link' ||
    s === 'created' ||
    s === 'authorized' ||
    s === 'authorized_test'
  ) {
    return {
      emoji: s === 'upcoming' ? '📅' : '⏳',
      badgeClass:
        'bg-amber-50 text-amber-900 border-amber-300/70 dark:bg-amber-950/65 dark:text-amber-200 dark:border-amber-700/50',
    };
  }

  if (
    s === 'rejected' ||
    s === 'failed' ||
    s === 'suspended' ||
    s === 'cancelled' ||
    s === 'expired' ||
    s === 'error' ||
    s === 'open'
  ) {
    return {
      emoji: s === 'cancelled' ? '↩️' : '⛔',
      badgeClass:
        'bg-error-container text-on-error-container border-error/40',
    };
  }

  return {
    emoji: 'ℹ️',
    badgeClass:
      'bg-surface-container text-on-surface-variant border-outline-variant/50',
  };
}
