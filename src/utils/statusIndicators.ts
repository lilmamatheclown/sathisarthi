/**
 * Shared semantic visual styles and indicator icons for account KYC,
 * payments, bookings, and moderation states across Light & Dark themes.
 */

export interface StatusIndicatorStyle {
  icon: string;
  iconClass: string;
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
      icon: s === 'live' ? 'radar' : 'check_circle',
      iconClass: 'text-emerald-600 dark:text-emerald-400',
      emoji: '',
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
      icon: s === 'upcoming' ? 'calendar_today' : 'hourglass_top',
      iconClass: 'text-amber-600 dark:text-amber-400',
      emoji: '',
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
      icon: s === 'cancelled' ? 'rotate_ccw' : 'error',
      iconClass: 'text-error-ink',
      emoji: '',
      badgeClass:
        'bg-error-container text-on-error-container border-error/40',
    };
  }

  return {
    icon: 'info',
    iconClass: 'text-on-surface-variant',
    emoji: '',
    badgeClass:
      'bg-surface-container text-on-surface-variant border-outline-variant/50',
  };
}
