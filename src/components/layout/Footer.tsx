import React from 'react';
import { DEFAULT_LEGAL_IDENTITY, type LegalIdentityConfig } from '../../../shared/legalConfig';
import { AppRoute, CityHub, LegalDocKey, OperationsSubTab } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { BrandLogo } from '../common/BrandLogo';

interface FooterProps {
  legalIdentity?: LegalIdentityConfig;
  onNavigate: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onSelectCityPage: (city: CityHub) => void;
  onSelectLegal: (doc: LegalDocKey) => void;
  onOpenShortcutsHelp?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  legalIdentity = DEFAULT_LEGAL_IDENTITY,
  onNavigate,
  onSelectCityPage,
  onSelectLegal,
  onOpenShortcutsHelp,
}) => {
  return (
    <footer className="relative overflow-hidden bg-surface-container-low border-t border-outline-variant/40 mt-16 pb-24 md:pb-10">
      {/* Responsive Atmospheric Background Image Layer (Portrait + Landscape optimized, minimal opacity + protective shade) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
      >
        <img
          src="/assets/images/sathi-footer-bg.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center opacity-[0.075] dark:opacity-[0.09] transition-opacity duration-300"
        />
        {/* Gentle ambient tint */}
        <div className="absolute inset-0 bg-surface-container-low/45 dark:bg-[#141312]/65" />
        {/* Vertical top/bottom edge melt so borders stay seamless */}
        <div className="absolute inset-0 bg-gradient-to-b from-surface-container-low/95 via-surface-container-low/40 to-surface-container-low/95" />
        {/* Horizontal scrim protecting left charter text and right navigation columns */}
        <div className="absolute inset-0 bg-gradient-to-r from-surface-container-low/85 via-surface-container-low/25 to-surface-container-low/80" />
      </div>

      <div className="relative z-10 w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-outline-variant/30">
          {/* Col 1: Brand & Charter */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5 group">
              <BrandLogo size="md" animated />
              <div>
                <span className="text-lg font-extrabold text-primary-ink">Yaarova</span>
                <span className="text-xs text-outline font-semibold ml-1.5">
                  Apni Vibe. Apne Log.
                </span>
              </div>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed max-w-md">
              India’s verified Rent a Boyfriend &amp; Girlfriend social hangout platform — for
              coffee, movies, city walks, bazaar shopping, and wedding plus-ones in 100%
              public venues only. Zero dating confusion, zero matrimony pressure.
            </p>
            <p className="text-[11px] font-bold text-tertiary-ink flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
              <span className="inline-flex items-center gap-1">
                <Icon name="verified_user" filled className="text-[14px]" />
                18+ KYC Mandatory
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Icon name="storefront" className="text-[14px]" />
                Public Venues Only
              </span>
            </p>
          </div>

          {/* Col 2: Platform & City Guides */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-on-surface mb-3">
              Cities & Platform
            </h4>
            <ul className="space-y-2 text-xs font-medium text-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Browse All Companions
                </button>
              </li>
              {(['Jaipur', 'Delhi NCR', 'Bengaluru', 'Mumbai'] as CityHub[]).map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => onSelectCityPage(c)}
                    className="hover:text-primary-ink transition-colors"
                  >
                    Companions in {c}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-primary-ink transition-colors"
                >
                  About Yaarova &amp; Our Charter
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('venues')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Safe Public Venues Directory
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('lgbtq')}
                  className="hover:opacity-85 transition-opacity font-extrabold text-left"
                >
                  <span className="sathi-rainbow-text">🏳️‍🌈 LGBTQ+ Safe Circle</span>{' '}
                  <span className="text-on-surface-variant font-semibold">(Gay, Lesbian &amp; Queer)</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('blog')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Yaarova Journal (Blog)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('docs')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Role Handbook &amp; Diagrams
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('sitemap')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Visual Platform Sitemap
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Policies */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-on-surface mb-3">
              Legal & Trust Center
            </h4>
            <ul className="space-y-2 text-xs font-medium text-on-surface-variant">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('terms')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('privacy')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Privacy Policy (DPDP)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('cancellation-refund-policy')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Cancellation &amp; Refunds
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('disclaimer')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Platform Disclaimer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('community-guidelines')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Community Guidelines
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('companion-terms')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Companion / Host Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('contact')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Contact &amp; Grievance Desk
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('delete-account')}
                  className="hover:text-error-ink transition-colors"
                >
                  Delete Account &amp; Data
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: National Helplines & Officer */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-on-surface mb-3">
              Safety &amp; Grievance Desk
            </h4>
            <div className="space-y-2 text-xs text-on-surface-variant">
              <p className="tabular-nums font-semibold text-on-surface">
                Police: 112 • Women: 1091 • Cyber: 1930
              </p>
              <p className="tabular-nums">
                Support Phone:{' '}
                <span className="font-semibold text-on-surface">
                  {legalIdentity.supportPhone || 'Not yet published'}
                </span>
              </p>
              <p className="text-[11px] leading-relaxed">
                Grievance Officer:{' '}
                <span className="font-semibold text-on-surface">
                  {legalIdentity.grievanceOfficerName || 'Pending Operator Configuration'}
                </span>
                {legalIdentity.grievanceOfficerEmail ? (
                  <>
                    {' '}•{' '}
                    <span className="font-semibold">{legalIdentity.grievanceOfficerEmail}</span>
                  </>
                ) : null}
              </p>
              <div className="flex flex-col items-start gap-1">
                <button
                  type="button"
                  onClick={() => onSelectLegal('contact')}
                  className="text-xs font-bold text-primary-ink hover:underline"
                >
                  Contact &amp; Grievance Portal →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('safety-support')}
                  className="text-xs font-bold text-tertiary-ink hover:underline"
                >
                  Safety Charter &amp; FAQ →
                </button>
                {onOpenShortcutsHelp && (
                  <button
                    type="button"
                    onClick={onOpenShortcutsHelp}
                    className="hidden lg:inline-flex items-center gap-1 text-xs font-bold text-on-surface-variant hover:text-primary-ink"
                  >
                    <span>Keyboard Shortcuts</span>
                    <kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant/45 font-mono text-[10px]">?</kbd>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-on-surface-variant">
          <p>
            © 2026{' '}
            {legalIdentity.legalEntityName || `${legalIdentity.brandName} Platform (Operator Details Pending)`}{' '}
            • Strictly Platonic Social Companionship Only • Public Venues Mandatory
          </p>
          <p className="font-medium">
            Verification badges describe checks performed; no platform badge guarantees personal safety.
          </p>
        </div>
      </div>
    </footer>
  );
};
