import React, { useEffect, useMemo, useState } from 'react';
import { AdminPopup, AppRoute, CityHub, PopupThemeTone, UserSession } from '../../types/sathi';
import { evaluateActivePopups, safeHttpOrRelativeUrl } from '../../utils/marketplaceConfig';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';

interface AdminPopupHostProps {
  popups: AdminPopup[];
  activeRoute: AppRoute;
  selectedCity: CityHub;
  userSession: UserSession;
  onNavigate: (route: AppRoute) => void;
  onOpenAuth: () => void;
}

const SESSION_DISMISS_PREFIX = 'sathi-popup-session-';
const DAY_DISMISS_PREFIX = 'sathi-popup-day-';
const EVER_DISMISS_PREFIX = 'sathi-popup-ever-';

function isPopupDismissed(popup: AdminPopup): boolean {
  if (popup.frequency === 'every_visit') return false;
  try {
    if (popup.frequency === 'once_per_session') {
      return window.sessionStorage.getItem(`${SESSION_DISMISS_PREFIX}${popup.id}`) === '1';
    }
    if (popup.frequency === 'once_ever') {
      return window.localStorage.getItem(`${EVER_DISMISS_PREFIX}${popup.id}`) === '1';
    }
    if (popup.frequency === 'once_per_day') {
      const stamp = window.localStorage.getItem(`${DAY_DISMISS_PREFIX}${popup.id}`);
      return stamp === new Date().toISOString().slice(0, 10);
    }
  } catch {
    return false;
  }
  return false;
}

function recordPopupDismissal(popup: AdminPopup) {
  try {
    if (popup.frequency === 'once_per_session') {
      window.sessionStorage.setItem(`${SESSION_DISMISS_PREFIX}${popup.id}`, '1');
    } else if (popup.frequency === 'once_ever') {
      window.localStorage.setItem(`${EVER_DISMISS_PREFIX}${popup.id}`, '1');
    } else if (popup.frequency === 'once_per_day') {
      window.localStorage.setItem(
        `${DAY_DISMISS_PREFIX}${popup.id}`,
        new Date().toISOString().slice(0, 10)
      );
    }
  } catch {
    // ignore storage errors in private frames
  }
}

function getToneClasses(tone: PopupThemeTone) {
  switch (tone) {
    case 'teal':
      return {
        surface:
          'bg-gradient-to-br from-[#f2fbfa] to-white dark:from-[#122624] dark:to-[#1b1a19] border-tertiary/40',
        badge: 'bg-tertiary text-white',
        cta: 'bg-tertiary hover:bg-tertiary-container text-white',
      };
    case 'obsidian':
      return {
        surface: 'bg-[#1a1817] text-[#f4ede9] border-[#423834]',
        badge: 'bg-primary text-white',
        cta: 'bg-primary hover:bg-primary-container text-white',
      };
    case 'amber':
      return {
        surface:
          'bg-gradient-to-br from-[#fffbeb] to-white dark:from-[#292114] dark:to-[#1b1a19] border-amber-400/50',
        badge: 'bg-amber-600 text-white',
        cta: 'bg-amber-600 hover:bg-amber-700 text-white',
      };
    case 'glass':
      return {
        surface:
          'bg-white/92 dark:bg-[#1e1b19]/92 backdrop-blur-xl border-outline-variant/60',
        badge: 'bg-primary-fixed text-on-primary-fixed',
        cta: 'bg-primary hover:bg-primary-container text-white',
      };
    case 'terracotta':
    default:
      return {
        surface:
          'bg-gradient-to-br from-[#fff5f2] to-white dark:from-[#261816] dark:to-[#1b1a19] border-primary/40',
        badge: 'bg-primary text-white',
        cta: 'bg-primary hover:bg-primary-container text-white',
      };
  }
}

function routePathToAppRoute(target: string): AppRoute {
  const clean = target.trim().replace(/\/+$/, '') || '/';
  if (clean === '/companions') return 'explore';
  if (clean === '/pricing') return 'pricing';
  if (clean === '/how-it-works') return 'how-it-works';
  if (clean === '/safety') return 'safety-support';
  if (clean === '/become-a-companion') return 'onboarding';
  if (clean === '/dashboard') return 'operations';
  if (clean === '/admin') return 'admin';
  if (clean === '/faq') return 'faq';
  if (clean === '/blog') return 'blog';
  return 'home';
}

export const AdminPopupHost: React.FC<AdminPopupHostProps> = ({
  popups,
  activeRoute,
  selectedCity,
  userSession,
  onNavigate,
  onOpenAuth,
}) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [readyPopupId, setReadyPopupId] = useState<string | null>(null);

  const candidates = useMemo(() => {
    // Do not overlay admin popups directly inside /admin workspace
    if (activeRoute === 'admin') return [];
    const matched = evaluateActivePopups({
      popups,
      route: activeRoute,
      city: selectedCity,
      session: userSession,
    });
    return matched.filter(
      (p) => !dismissedIds.includes(p.id) && !isPopupDismissed(p)
    );
  }, [popups, activeRoute, selectedCity, userSession.signedIn, userSession.role, dismissedIds]);

  const topCandidate = candidates[0] || null;

  useEffect(() => {
    setReadyPopupId(null);
    if (!topCandidate) return;

    if (topCandidate.triggerMode === 'immediate') {
      setReadyPopupId(topCandidate.id);
      return;
    }

    if (topCandidate.triggerMode === 'delay') {
      const ms = Math.max(1, topCandidate.delaySeconds || 2) * 1000;
      const t = window.setTimeout(() => setReadyPopupId(topCandidate.id), ms);
      return () => window.clearTimeout(t);
    }

    // exit_intent: top viewport mouse leave on desktop, or fallback timer on mobile
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 12) {
        setReadyPopupId(topCandidate.id);
      }
    };
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [topCandidate?.id, topCandidate?.triggerMode, topCandidate?.delaySeconds]);

  if (!topCandidate || readyPopupId !== topCandidate.id) return null;

  const tone = getToneClasses(topCandidate.themeTone);
  const isObsidian = topCandidate.themeTone === 'obsidian';
  const safeImg = topCandidate.imageUrl
    ? safeHttpOrRelativeUrl(topCandidate.imageUrl, true)
    : '';

  const dismiss = () => {
    recordPopupDismissal(topCandidate);
    setDismissedIds((prev) => [...prev, topCandidate.id]);
  };

  const handlePrimaryCta = () => {
    dismiss();
    if (topCandidate.ctaActionType === 'open_auth') {
      onOpenAuth();
    } else if (topCandidate.ctaActionType === 'route') {
      onNavigate(routePathToAppRoute(topCandidate.ctaTarget));
    } else if (topCandidate.ctaActionType === 'external_url') {
      const safeUrl = safeHttpOrRelativeUrl(topCandidate.ctaTarget, false);
      if (safeUrl) {
        window.open(safeUrl, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const typeIcon =
    topCandidate.popupType === 'safety_alert'
      ? 'shield'
      : topCandidate.popupType === 'promo'
        ? 'local_offer'
        : topCandidate.popupType === 'payment_notice'
          ? 'qr_code_2'
          : topCandidate.popupType === 'event'
            ? 'event'
            : 'campaign';

  if (topCandidate.layout === 'top_banner') {
    return (
      <div
        role="region"
        aria-label={topCandidate.title}
        data-testid="admin-popup-active"
        className={`relative z-30 border-b px-4 py-2.5 shadow-sm ${tone.surface}`}
      >
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase shrink-0 ${tone.badge}`}>
              {topCandidate.badgeText}
            </span>
            <p className={`text-xs font-bold truncate ${isObsidian ? 'text-white' : 'text-on-surface'}`}>
              {topCandidate.title}
              {topCandidate.subtitle ? ` — ${topCandidate.subtitle}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {topCandidate.ctaLabel && (
              <button
                type="button"
                onClick={handlePrimaryCta}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-colors ${tone.cta}`}
              >
                {topCandidate.ctaLabel}
              </button>
            )}
            {topCandidate.dismissible && (
              <button
                type="button"
                aria-label="Dismiss banner"
                onClick={dismiss}
                className="p-1 rounded-lg opacity-70 hover:opacity-100"
              >
                <Icon name="close" className="text-[16px]" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (topCandidate.layout === 'corner_toast') {
    return (
      <aside
        role="dialog"
        aria-label={topCandidate.title}
        data-testid="admin-popup-active"
        className={`fixed bottom-20 md:bottom-6 left-4 md:left-6 z-50 w-[min(360px,calc(100vw-2rem))] rounded-2xl border p-4 shadow-2xl space-y-3 ${tone.surface}`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase inline-flex items-center gap-1 ${tone.badge}`}>
            <Icon name={typeIcon} className="text-[12px]" />
            {topCandidate.badgeText}
          </span>
          {topCandidate.dismissible && (
            <button
              type="button"
              aria-label="Dismiss popup"
              onClick={dismiss}
              className="p-1 rounded-lg opacity-70 hover:opacity-100"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          )}
        </div>
        <div>
          <h3 className={`text-sm font-extrabold leading-snug ${isObsidian ? 'text-white' : 'text-on-surface'}`}>
            {topCandidate.title}
          </h3>
          {topCandidate.subtitle && (
            <p className={`text-[11px] font-semibold mt-0.5 ${isObsidian ? 'text-stone-300' : 'text-primary-ink'}`}>
              {topCandidate.subtitle}
            </p>
          )}
          <p className={`text-xs mt-1.5 leading-relaxed ${isObsidian ? 'text-stone-300' : 'text-on-surface-variant'}`}>
            {topCandidate.body}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {topCandidate.ctaLabel && (
            <button
              type="button"
              onClick={handlePrimaryCta}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-colors ${tone.cta}`}
            >
              {topCandidate.ctaLabel}
            </button>
          )}
          {topCandidate.dismissible && topCandidate.secondaryCtaLabel && (
            <button
              type="button"
              onClick={dismiss}
              className="py-2 px-3 rounded-xl border border-outline-variant/40 text-xs font-bold"
            >
              {topCandidate.secondaryCtaLabel}
            </button>
          )}
        </div>
      </aside>
    );
  }

  // center_modal or bottom_sheet
  const isSheet = topCandidate.layout === 'bottom_sheet';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={topCandidate.title}
      data-testid="admin-popup-active"
      className={`fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-center p-4 ${
        isSheet ? 'items-end pb-safe' : 'items-center'
      }`}
    >
      <div
        className={`w-full border shadow-2xl overflow-hidden ${tone.surface} ${
          isSheet ? 'max-w-xl rounded-t-3xl rounded-b-2xl' : 'max-w-lg rounded-3xl'
        }`}
      >
        {safeImg && (
          <div className="h-44 w-full overflow-hidden relative">
            <SafeImage
              src={safeImg}
              alt={topCandidate.title}
              fallbackText={topCandidate.title}
              className="w-full h-full object-cover"
            />
            {topCandidate.dismissible && (
              <button
                type="button"
                aria-label="Close popup"
                onClick={dismiss}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/75"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            )}
          </div>
        )}

        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 ${tone.badge}`}>
              <Icon name={typeIcon} className="text-[13px]" />
              {topCandidate.badgeText}
            </span>
            {!safeImg && topCandidate.dismissible && (
              <button
                type="button"
                aria-label="Close popup"
                onClick={dismiss}
                className="p-1.5 rounded-xl bg-surface-container-low/80 text-on-surface-variant hover:text-on-surface"
              >
                <Icon name="close" className="text-[18px]" />
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className={`text-xl font-extrabold leading-tight ${isObsidian ? 'text-white' : 'text-on-surface'}`}>
              {topCandidate.title}
            </h2>
            {topCandidate.subtitle && (
              <p className={`text-xs font-bold ${isObsidian ? 'text-amber-300' : 'text-primary-ink'}`}>
                {topCandidate.subtitle}
              </p>
            )}
            <p className={`text-xs md:text-sm leading-relaxed pt-1 ${isObsidian ? 'text-stone-300' : 'text-on-surface-variant'}`}>
              {topCandidate.body}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            {topCandidate.ctaLabel && (
              <button
                type="button"
                onClick={handlePrimaryCta}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-extrabold shadow-sm transition-colors ${tone.cta}`}
              >
                {topCandidate.ctaLabel}
              </button>
            )}
            {topCandidate.dismissible && topCandidate.secondaryCtaLabel && (
              <button
                type="button"
                onClick={dismiss}
                className={`py-3 px-4 rounded-xl border text-xs font-bold transition-colors ${
                  isObsidian
                    ? 'border-stone-600 text-stone-200 hover:bg-stone-800'
                    : 'border-outline-variant/50 text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {topCandidate.secondaryCtaLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
