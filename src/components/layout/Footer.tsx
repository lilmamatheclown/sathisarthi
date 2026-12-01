import React from 'react';
import { AppRoute, CityHub, LegalDocKey, OperationsSubTab } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { BrandLogo } from '../common/BrandLogo';

interface FooterProps {
  onNavigate: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onSelectCityPage: (city: CityHub) => void;
  onSelectLegal: (doc: LegalDocKey) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onSelectCityPage,
  onSelectLegal,
}) => {
  return (
    <footer className="bg-surface-container-low border-t border-outline-variant/40 mt-16 pb-24 md:pb-10">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-outline-variant/30">
          {/* Col 1: Brand & Charter */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5 group">
              <BrandLogo size="md" animated />
              <div>
                <span className="text-lg font-extrabold text-primary-ink">Sathi</span>
                <span className="text-xs text-outline font-semibold ml-1.5">
                  सार्थी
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
                  About Sathi &amp; Our Charter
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
                  onClick={() => onNavigate('blog')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Sathi Journal (Blog)
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Policies */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-on-surface mb-3">
              Legal & Policies
            </h4>
            <ul className="space-y-2 text-xs font-medium text-on-surface-variant">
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
                  onClick={() => onSelectLegal('terms')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('community-guidelines')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Community Charter
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectLegal('cancellation-refund-policy')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Cancellation & Refunds
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="hover:text-primary-ink transition-colors"
                >
                  Admin & Moderation Desk
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: National Helplines & Officer */}
          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-on-surface mb-3">
              Safety & Grievance Desk
            </h4>
            <div className="space-y-2 text-xs text-on-surface-variant">
              <p className="tabular-nums font-semibold text-on-surface">
                Police: 112 • Women: 1091
              </p>
              <p className="tabular-nums">
                Sathi Support: +91 (080) 4122-7788
              </p>
              <p className="text-[11px] leading-relaxed">
                Grievance Officer: Ms. Radhika Menon •{' '}
                <span className="font-semibold">grievance@sathi.in</span>
              </p>
              <button
                type="button"
                onClick={() => onNavigate('safety-support')}
                className="text-xs font-bold text-primary-ink hover:underline"
              >
                Open Grievance & FAQ Center →
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-on-surface-variant">
          <p>
            © 2026 Sathi Technologies Pvt. Ltd. • Strictly Platonic Social Companionship
            Only • Public Venues Mandatory
          </p>
          <p className="font-medium">
            Verification badges describe checks performed; no platform badge guarantees personal safety.
          </p>
        </div>
      </div>
    </footer>
  );
};
