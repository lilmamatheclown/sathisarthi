import React, { useEffect, useMemo, useState } from 'react';
import { AdminPopup, AppRoute, CityHub, PopupThemeTone, UserSession } from '../../types/sathi';
import {
  buildWhatsAppShareUrl,
  evaluateActivePopups,
  safeHttpOrRelativeUrl,
} from '../../utils/marketplaceConfig';
import { AccessibleModal } from './AccessibleModal';
import { DraggableBottomSheet } from './DraggableBottomSheet';
import { Icon } from './Icon';
import { SafeImage } from './SafeImage';
import { parseLocationToRoute } from '../../utils/seoManager';

interface AdminPopupHostProps {
  popups: AdminPopup[];
  activeRoute: AppRoute;
  selectedCity: CityHub;
  userSession: UserSession;
  whatsappBusinessNumber?: string;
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
  return parseLocationToRoute(target).route;
}

export const AdminPopupHost: React.FC<AdminPopupHostProps> = ({
  popups,
  activeRoute,
  selectedCity,
  userSession,
  whatsappBusinessNumber = '',
  onNavigate,
  onOpenAuth,
}) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [readyPopupId, setReadyPopupId] = useState<string | null>(null);
  const [promoCopied, setPromoCopied] = useState(false);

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

    if (topCandidate.triggerMode === 'scroll_50') {
      const handleScroll = () => {
        const doc = document.documentElement;
        const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
        if (window.scrollY / maxScroll >= 0.45) {
          setReadyPopupId(topCandidate.id);
        }
      };
      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
      return () => window.removeEventListener('scroll', handleScroll);
    }

    // exit_intent: top viewport mouse leave on desktop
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
  const safeAccent = /^#[0-9a-fA-F]{3,8}$/.test(topCandidate.accentColor || '')
    ? topCandidate.accentColor
    : undefined;
  const maxWidthClass =
    topCandidate.maxWidth === 'sm'
      ? 'max-w-sm'
      : topCandidate.maxWidth === 'lg'
        ? 'max-w-2xl'
        : 'max-w-lg';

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
    } else if (topCandidate.ctaActionType === 'whatsapp') {
      const waUrl = buildWhatsAppShareUrl(
        whatsappBusinessNumber,
        topCandidate.ctaTarget || `${topCandidate.title} — ${topCandidate.body}`
      );
      window.open(waUrl, '_blank', 'noopener,noreferrer');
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
        <div className="w-full max-w-[1680px] mx-auto px-2 sm:px-4 flex flex-wrap items-center justify-between gap-3">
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
  const bodyContent = (
    <div
      style={safeAccent ? { borderColor: safeAccent } : undefined}
      className={`w-full overflow-hidden ${tone.surface}`}
    >
      {safeImg && (
        <div className="aspect-[16/9] max-h-52 w-full overflow-hidden relative bg-surface-container">
          <SafeImage
            src={safeImg}
            alt={topCandidate.title}
            fallbackText={topCandidate.title}
            className="w-full h-full object-cover object-center"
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
          {topCandidate.promoCode && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(topCandidate.promoCode || '').catch(() => {});
                  setPromoCopied(true);
                  window.setTimeout(() => setPromoCopied(false), 1800);
                }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-dashed border-primary/50 bg-primary-fixed/35 text-xs font-extrabold text-primary-ink"
              >
                <span>Code: {topCandidate.promoCode}</span>
                <Icon name={promoCopied ? 'check' : 'content_copy'} className="text-[14px]" />
                <span className="text-[10px] font-bold">{promoCopied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          {topCandidate.ctaLabel && (
            <button
              type="button"
              onClick={handlePrimaryCta}
              style={safeAccent ? { backgroundColor: safeAccent } : undefined}
              className={`sathi-press flex-1 py-3 px-4 rounded-xl text-xs font-extrabold shadow-sm transition-colors ${tone.cta}`}
            >
              {topCandidate.ctaLabel}
            </button>
          )}
          {topCandidate.dismissible && topCandidate.secondaryCtaLabel && (
            <button
              type="button"
              onClick={dismiss}
              className={`sathi-press py-3 px-4 rounded-xl border text-xs font-bold transition-colors ${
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
  );

  if (isSheet) {
    return (
      <DraggableBottomSheet
        open={true}
        onClose={topCandidate.dismissible ? dismiss : () => {}}
        ariaLabel={topCandidate.title}
        desktopVariant="sheet"
        maxWidthClassName="max-w-xl"
        backdropClassName={topCandidate.showBackdrop === false ? 'pointer-events-none bg-transparent' : 'bg-black/55 backdrop-blur-xs'}
        testId="admin-popup-active"
        className={tone.surface}
      >
        {bodyContent}
      </DraggableBottomSheet>
    );
  }

  return (
    <AccessibleModal
      open={true}
      onClose={topCandidate.dismissible ? dismiss : () => {}}
      ariaLabel={topCandidate.title}
      maxWidthClassName={maxWidthClass}
      backdropClassName={topCandidate.showBackdrop === false ? 'pointer-events-none bg-transparent' : 'bg-black/55 backdrop-blur-xs'}
      closeOnBackdropClick={topCandidate.dismissible !== false}
      testId="admin-popup-active"
      className={tone.surface}
    >
      {bodyContent}
    </AccessibleModal>
  );
};
