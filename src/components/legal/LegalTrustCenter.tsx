import React, { useState } from 'react';
import { sathiApi } from '../../api/client';
import { DEFAULT_LEGAL_IDENTITY, type LegalIdentityConfig } from '../../../shared/legalConfig';
import { buildAllLegalDocuments, formatIdentityField } from '../../data/legalDocuments';
import { AppRoute, LegalDocKey, PaymentConfig } from '../../types/sathi';
import { DEFAULT_PAYMENT_CONFIG } from '../../utils/marketplaceConfig';
import { Icon } from '../common/Icon';
import { SathiSelect } from '../common/SathiSelect';

interface LegalTrustCenterProps {
  activeDoc: LegalDocKey;
  legalIdentity?: LegalIdentityConfig;
  paymentConfig?: PaymentConfig;
  paymentMode?: 'live' | 'sandbox';
  onSelectDoc: (doc: LegalDocKey) => void;
  onNavigate: (route: AppRoute) => void;
  onToast?: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

const DOC_ORDER: LegalDocKey[] = [
  'terms',
  'privacy',
  'cancellation-refund-policy',
  'disclaimer',
  'community-guidelines',
  'contact',
  'companion-terms',
];

export const LegalTrustCenter: React.FC<LegalTrustCenterProps> = ({
  activeDoc,
  legalIdentity = DEFAULT_LEGAL_IDENTITY,
  paymentConfig = DEFAULT_PAYMENT_CONFIG,
  paymentMode = 'sandbox',
  onSelectDoc,
  onNavigate,
  onToast,
}) => {
  const docs = buildAllLegalDocuments({
    identity: legalIdentity,
    paymentConfig,
    paymentMode,
  });
  const doc = docs[activeDoc] || docs.terms;

  // Inline contact / grievance form on /contact
  const [ticketCategory, setTicketCategory] = useState('General Inquiry / Support');
  const [bookingRef, setBookingRef] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ticketDesc.trim().length < 10) {
      onToast?.('Please enter at least 10 characters describing your inquiry or grievance.', 'terracotta');
      return;
    }
    setSubmitting(true);
    try {
      const res = await sathiApi.createTicket({
        category: ticketCategory,
        bookingRef: bookingRef.trim() || undefined,
        description: ticketDesc.trim(),
      });
      setSubmittedRef(res.ticket.id);
      setTicketDesc('');
      setBookingRef('');
      onToast?.(`Support & Grievance ticket ${res.ticket.id} logged cleanly.`, 'teal');
    } catch (err) {
      onToast?.(err instanceof Error ? err.message : 'Unable to submit ticket.', 'terracotta');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-16 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary-ink"
        >
          <Icon name="arrow_back" className="text-[16px]" />
          Back to Marketplace Home
        </button>

        <div className="text-[11px] font-bold text-on-surface-variant flex flex-wrap items-center gap-2">
          <span>Effective: {legalIdentity.effectiveDate}</span>
          <span>·</span>
          <span>Last Updated: {legalIdentity.lastUpdatedDate}</span>
          <span>·</span>
          <span
            className={`px-2 py-0.5 rounded-full font-extrabold ${
              paymentMode === 'live'
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200'
            }`}
          >
            {paymentMode === 'live' ? 'Live Gateway Active' : 'Sandbox / Manual Verification Mode'}
          </span>
        </div>
      </div>

      {/* 7-Page Legal & Trust Center Navigation Strip */}
      <nav
        aria-label="Legal and Compliance Documents"
        className="flex sm:flex-wrap items-center gap-1.5 bg-surface-container-lowest p-2 rounded-2xl border border-outline-variant/45 overflow-x-auto no-scrollbar shadow-xs"
      >
        {DOC_ORDER.map((key) => {
          const item = docs[key];
          const isActive = activeDoc === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectDoc(key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </nav>

      {/* Operator Legal Identity Disclosure Notice */}
      {!legalIdentity.isConfigured && (
        <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-950/45 border border-amber-300/70 dark:border-amber-700/50 px-4 py-3 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
          <Icon name="info" className="text-amber-700 dark:text-amber-300 text-[18px] shrink-0 mt-0.5" />
          <div>
            <strong>Pre-Commercial Compliance Transparency Notice:</strong> Registered legal entity, corporate address, GSTIN (if applicable), support email, and statutory Grievance Officer contact fields are currently pending operator configuration. SathiSarthi intentionally withholds unverified sample addresses or placeholder names rather than displaying inaccurate corporate claims.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Legal Document Body */}
        <article className="lg:col-span-8 bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-6 sm:p-8 space-y-6 shadow-xs">
          <header className="space-y-2 pb-4 border-b border-outline-variant/35">
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-tertiary-ink">
              <Icon name="policy" className="text-[15px]" />
              <span>SathiSarthi Legal &amp; Trust Center · {doc.path}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-on-surface">
              {doc.title}
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              {doc.subtitle}
            </p>
          </header>

          {/* Key Takeaways Box */}
          <div className="rounded-2xl bg-surface-container-low/80 border border-outline-variant/40 p-4 space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-primary-ink">
              Key Plain-English Commitments
            </div>
            <ul className="space-y-1.5 text-xs text-on-surface">
              {doc.summaryPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <Icon name="check_circle" filled className="text-tertiary-ink text-[15px] mt-0.5 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Structured Sections */}
          <div className="space-y-6">
            {doc.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="space-y-2.5 scroll-mt-24">
                <h2 className="text-base font-extrabold text-on-surface">{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {p}
                  </p>
                ))}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="space-y-1.5 pl-4 list-disc text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {sec.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>

        {/* Right Sticky Column: Verified Identity Card + Contact Ticket / Quick Links */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-5 space-y-3 shadow-xs text-xs">
            <div className="font-extrabold text-sm text-on-surface flex items-center gap-2">
              <Icon name="verified_user" className="text-tertiary-ink text-[18px]" />
              <span>Verified Operator Summary</span>
            </div>
            <dl className="space-y-2 text-[11px]">
              <div>
                <dt className="font-bold text-on-surface-variant uppercase">Brand &amp; Website</dt>
                <dd className="font-semibold text-on-surface">
                  {legalIdentity.brandName} · {legalIdentity.websiteUrl}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-on-surface-variant uppercase">Legal Entity</dt>
                <dd className="font-semibold text-on-surface">
                  {formatIdentityField(
                    legalIdentity.legalEntityName
                      ? `${legalIdentity.legalEntityName}${legalIdentity.legalEntityType ? ` (${legalIdentity.legalEntityType})` : ''}`
                      : '',
                    'Pending Business Configuration'
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-on-surface-variant uppercase">Registered / Business Address</dt>
                <dd className="font-semibold text-on-surface">
                  {formatIdentityField(legalIdentity.registeredAddress, 'Pending Verified Address')}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-on-surface-variant uppercase">Support &amp; Refund Email</dt>
                <dd className="font-semibold text-primary-ink">
                  {formatIdentityField(legalIdentity.supportEmail, 'Pending Support Email')}
                  {legalIdentity.refundEmail && legalIdentity.refundEmail !== legalIdentity.supportEmail
                    ? ` · Refunds: ${legalIdentity.refundEmail}`
                    : ''}
                </dd>
              </div>
              <div>
                <dt className="font-bold text-on-surface-variant uppercase">Grievance &amp; Privacy Officer</dt>
                <dd className="font-semibold text-on-surface">
                  {formatIdentityField(
                    legalIdentity.grievanceOfficerName
                      ? `${legalIdentity.grievanceOfficerName} (${legalIdentity.grievanceOfficerEmail})`
                      : '',
                    'Pending Officer Configuration'
                  )}
                </dd>
              </div>
              {legalIdentity.gstin && (
                <div>
                  <dt className="font-bold text-on-surface-variant uppercase">GSTIN</dt>
                  <dd className="font-mono font-bold text-on-surface">{legalIdentity.gstin}</dd>
                </div>
              )}
            </dl>
          </div>

          {activeDoc === 'contact' ? (
            <form
              onSubmit={handleContactSubmit}
              className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-5 space-y-3.5 shadow-xs"
            >
              <h2 className="text-sm font-extrabold text-on-surface">
                Submit Tracked Support / Grievance Ticket
              </h2>
              {submittedRef && (
                <div className="p-3 rounded-2xl bg-tertiary-fixed/50 text-on-tertiary-fixed text-xs font-bold">
                  Ticket {submittedRef} logged cleanly. Check status or follow up anytime via Dashboard.
                </div>
              )}
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Category
                </label>
                <SathiSelect
                  ariaLabel="Contact Ticket Category"
                  value={ticketCategory}
                  onChange={setTicketCategory}
                  options={[
                    { value: 'General Inquiry / Support', label: 'General Inquiry / Support' },
                    { value: 'Cancellation & Refund Dispute', label: 'Cancellation & Refund Dispute' },
                    { value: 'Privacy / DPDP Data Request', label: 'Privacy / DPDP Data Request' },
                    { value: 'Safety / Boundary Complaint', label: 'Safety / Boundary Complaint' },
                    { value: 'Companion Host Appeal', label: 'Companion Host Appeal' },
                  ]}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Booking / Order ID (Optional)
                </label>
                <input
                  type="text"
                  value={bookingRef}
                  onChange={(e) => setBookingRef(e.target.value)}
                  placeholder="STH-JP-8842 / ord_..."
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-1">
                  Details
                </label>
                <textarea
                  required
                  rows={4}
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  placeholder="Describe your refund, privacy, booking, or grievance inquiry clearly..."
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2 text-xs font-semibold"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold disabled:opacity-60"
              >
                {submitting ? 'Submitting Ticket...' : 'Submit Grievance / Support Ticket'}
              </button>
            </form>
          ) : (
            <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/45 p-5 space-y-3 shadow-xs text-xs">
              <div className="font-extrabold text-sm text-on-surface">
                Quick Actions
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => onSelectDoc('contact')}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-primary text-white font-extrabold flex items-center justify-between"
                >
                  <span>Contact Grievance &amp; Support</span>
                  <Icon name="arrow_forward" className="text-[15px]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('delete-account')}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-on-surface font-bold flex items-center justify-between"
                >
                  <span>DPDP Account Deletion</span>
                  <Icon name="arrow_forward" className="text-[15px]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('sitemap')}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-on-surface font-bold flex items-center justify-between"
                >
                  <span>Visual Role Sitemap</span>
                  <Icon name="arrow_forward" className="text-[15px]" />
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
