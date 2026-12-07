import React, { useMemo, useState } from 'react';
import { DEFAULT_LEGAL_IDENTITY, type LegalIdentityConfig } from '../../../shared/legalConfig';
import { sathiApi } from '../../api/client';
import { SUPPORT_FAQS } from '../../data/sathiData';
import { SATHI_VECTORS } from '../../data/vectorIllustrations';
import { AppRoute, OperationsSubTab } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';
import { SathiSelect } from '../common/SathiSelect';

interface SafetyAndSupportHubProps {
  mode: 'how-it-works' | 'safety-support' | 'faq' | 'delete-account';
  legalIdentity?: LegalIdentityConfig;
  onNavigate: (route: AppRoute, opsTab?: OperationsSubTab) => void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const SafetyAndSupportHub: React.FC<SafetyAndSupportHubProps> = ({
  mode,
  legalIdentity = DEFAULT_LEGAL_IDENTITY,
  onNavigate,
  onToast,
}) => {
  const [faqQuery, setFaqQuery] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Escrow & Refund Query');
  const [bookingRef, setBookingRef] = useState('STH-JP-8842');
  const [ticketDescription, setTicketDescription] = useState('');
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Public DPDP Account Deletion Request state (/delete-account for Play Store compliance)
  const [deleteEmail, setDeleteEmail] = useState('');
  const [deletePhone, setDeletePhone] = useState('');
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteRequestId, setDeleteRequestId] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return SUPPORT_FAQS;
    return SUPPORT_FAQS.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    );
  }, [faqQuery]);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketDescription.trim() || ticketDescription.trim().length < 8) {
      onToast(
        'Please add at least 8 characters of detail so our Trust Desk can respond.',
        'terracotta'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await sathiApi.createTicket({
        category: ticketCategory,
        bookingRef: bookingRef.trim() || undefined,
        description: ticketDescription.trim(),
      });
      setSubmittedTicketId(res.ticket.id);
      setTicketDescription('');
      onToast(`Priority Support Ticket ${res.ticket.id} logged with Trust Desk.`, 'teal');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to submit ticket.', 'terracotta');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-14 space-y-8">
      {/* Emergency Banner */}
      <div className="bg-[#fff1ef] dark:bg-[#2a1514] border border-error/30 dark:border-error-ink/40 rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-error text-white flex items-center justify-center shrink-0">
            <Icon name="emergency" filled className="text-[20px]" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-error-ink">
              Immediate Danger? Dial National Police (112) or Women’s Helpline (1091)
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              For live meetup escalations, also tap SOS inside the Live Meetup Hub or call
              Yaarova Trust Desk at +91 (080) 4122-7788.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('operations', 'live-meetups')}
          className="px-4 py-2.5 rounded-xl bg-error text-white text-xs font-extrabold shrink-0"
        >
          Open Live Meetup Hub
        </button>
      </div>

      {/* Public Account Deletion Flow (/delete-account — Play Store & DPDP Compliance) */}
      {mode === 'delete-account' && (
        <section className="bg-surface-container-lowest rounded-3xl border border-error/30 p-6 md:p-8 shadow-xs space-y-5">
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-error-ink">
              DPDP Act 2023 · Google Play Data Deletion Portal
            </span>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-on-surface">
              Request Yaarova Account &amp; Data Deletion
            </h1>
            <p className="text-xs md:text-sm text-on-surface-variant max-w-2xl leading-relaxed">
              Signed-in members can erase their account immediately inside{' '}
              <button
                type="button"
                onClick={() => onNavigate('operations', 'profile')}
                className="font-bold text-primary-ink underline"
              >
                My Profile &amp; Pics
              </button>
              . If you cannot sign in or uninstalled the app, submit a deletion request below using your registered email or +91 phone number.
            </p>
          </div>

          {deleteRequestId ? (
            <div className="p-4 rounded-2xl bg-tertiary-fixed/50 border border-tertiary/30 text-xs font-bold text-on-tertiary-fixed space-y-1">
              <div className="flex items-center gap-1.5">
                <Icon name="check_circle" filled className="text-[16px]" />
                Deletion Request Recorded ({deleteRequestId})
              </div>
              <p className="font-medium">
                {legalIdentity.privacyEmail || legalIdentity.grievanceOfficerEmail
                  ? `Our Privacy & Data Team (${legalIdentity.privacyEmail || legalIdentity.grievanceOfficerEmail}) will review ownership verification and purge non-statutory personal profile records.`
                  : 'Your deletion request has been logged in our database for Admin review and non-statutory personal record removal.'}{' '}
                Booking and payment records required under applicable tax/accounting laws are retained securely or anonymized as required.
              </p>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!deleteEmail.trim() && !deletePhone.trim()) {
                  onToast('Provide your registered email address or phone number.', 'terracotta');
                  return;
                }
                setDeleteSubmitting(true);
                try {
                  const res = await sathiApi.submitPublicDeletionRequest({
                    email: deleteEmail.trim() || undefined,
                    phone: deletePhone.trim() || undefined,
                    reason: deleteReason.trim() || undefined,
                  });
                  setDeleteRequestId(res.requestId);
                  onToast('Account deletion request submitted to Data Protection Desk.', 'teal');
                } catch (err) {
                  onToast(
                    err instanceof Error ? err.message : 'Unable to submit deletion request.',
                    'terracotta'
                  );
                } finally {
                  setDeleteSubmitting(false);
                }
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs max-w-3xl"
            >
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Registered Email
                </label>
                <input
                  type="email"
                  value={deleteEmail}
                  onChange={(e) => setDeleteEmail(e.target.value)}
                  placeholder="you@example.in"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Registered Phone (+91 / E.164)
                </label>
                <input
                  type="tel"
                  value={deletePhone}
                  onChange={(e) => setDeletePhone(e.target.value)}
                  placeholder="+91 98290 44120"
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 font-semibold tabular-nums"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                  Reason / Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  placeholder="Optional reason or confirmation notes..."
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 font-semibold"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={deleteSubmitting}
                  className="px-6 py-3 rounded-xl bg-error text-white text-xs font-extrabold hover:opacity-95 disabled:opacity-50"
                >
                  {deleteSubmitting ? 'Submitting Request...' : 'Submit Permanent Deletion Request'}
                </button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* How It Works Walkthrough (shown prominently in how-it-works or top section) */}
      {mode === 'how-it-works' && (
        <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 md:p-8 shadow-xs space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
                How Yaarova Works · Sirf 4 Simple Steps
              </p>
              <h1 className="font-display text-2xl md:text-4xl leading-tight font-extrabold text-on-surface">
                Rent a Verified Boyfriend or Girlfriend — 100% Public Places Only
              </h1>
              <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed max-w-2xl">
                Akele café, movie, mall shopping ya family wedding jaane ka mood nahi? Book an
                ID-verified Boyfriend or Girlfriend style social companion —{' '}
                <strong className="text-on-surface">
                  sirf genuine dosti, respectful talks aur public hangouts. Zero dating drama,
                  zero matrimony pressure.
                </strong>
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="px-5 py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold flex items-center gap-1.5 transition-colors"
                >
                  <Icon name="explore" className="text-[16px]" />
                  Explore Verified Companions
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('operations', 'verification')}
                  className="px-5 py-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-bold border border-outline-variant/40 transition-colors"
                >
                  Inspect 4-Step KYC &amp; Safety Rules
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-outline-variant/40 bg-surface-container-low aspect-[4/3] flex items-center justify-center">
              <SafeImage
                src={SATHI_VECTORS.platonicPromise}
                alt="Editorial vector illustration of two friendly companions walking side by side past a bookstore and outdoor cafe"
                fallbackText="How Yaarova Works"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                step: '01',
                title: 'Pick Girlfriend or Boyfriend Buddy',
                desc: 'Filter verified companions by language, vibe, city hub, and transparent hourly INR rate.',
                icon: 'users',
              },
              {
                step: '02',
                title: 'Choose a Public Café or Mall',
                desc: 'Book cafes, cinemas, bazaars, or wedding halls only — private rooms are never allowed.',
                icon: 'storefront',
              },
              {
                step: '03',
                title: 'Pay Safely via UPI / QR Escrow',
                desc: 'Pay inside Yaarova with GST invoice — free refund if cancelled at least 4 hours prior.',
                icon: 'lock',
              },
              {
                step: '04',
                title: 'Check-In & Enjoy Company',
                desc: 'Phone numbers stay masked. Live GPS arrival check-in & 1-tap SOS protect both of you.',
                icon: 'radar',
              },
            ].map((card) => (
              <div
                key={card.step}
                className="bg-surface-container-low rounded-2xl border border-outline-variant/35 p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold text-primary-ink tabular-nums">
                    STEP {card.step}
                  </span>
                  <Icon name={card.icon} className="text-tertiary-ink text-[20px]" />
                </div>
                <h3 className="text-sm font-extrabold text-on-surface">{card.title}</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Searchable FAQ + Quick-Help Topics + Support Ticket Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Searchable FAQs & Quick-Help */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-extrabold text-on-surface">
              Trust, Escrow & Grievance Help Center
            </h2>

            <div className="relative">
              <Icon
                name="search"
                className="absolute left-3.5 top-3 text-outline text-[18px]"
              />
              <input
                type="text"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search escrow refunds, DigiLocker KYC, or boundary rules..."
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low pl-10 pr-4 py-2.5 text-xs font-medium"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                'Escrow & Refund Query',
                'Boundary Violation Report',
                'DigiLocker KYC Help',
                'Venue Safety Escalation',
              ].map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setTicketCategory(topic)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                    ticketCategory === topic
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40'
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-2">
              {filteredFaqs.map((faq) => (
                <div
                  key={faq.q}
                  className="bg-surface-container-low/70 rounded-2xl border border-outline-variant/30 p-4 space-y-1.5"
                >
                  <h3 className="text-xs font-extrabold text-on-surface">{faq.q}</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Statutory Grievance Officer Card */}
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-tertiary-ink text-xs font-extrabold uppercase tracking-wider">
              <Icon name="policy" className="text-[18px]" />
              Statutory Redressal (IT Rules 2021 & DPDP Act 2023)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-surface-container-low rounded-2xl p-4 space-y-1">
                <div className="font-extrabold text-on-surface">
                  {legalIdentity.grievanceOfficerName || 'Pending Operator Configuration'}
                </div>
                <div className="text-primary-ink font-semibold">
                  {legalIdentity.grievanceOfficerDesignation || 'Grievance Officer'}
                </div>
                <p className="text-on-surface-variant">
                  {legalIdentity.grievanceOfficerEmail
                    ? `Grievance Email: ${legalIdentity.grievanceOfficerEmail}`
                    : 'Grievance Officer email is pending configuration by the platform operator.'}
                </p>
              </div>
              <div className="bg-surface-container-low rounded-2xl p-4 space-y-1">
                <div className="font-extrabold text-on-surface">
                  {legalIdentity.legalEntityName || 'Operator Identity Pending'}
                </div>
                <div className="text-tertiary-ink font-semibold">
                  Registered Address &amp; Support Desk
                </div>
                <p className="text-on-surface-variant">
                  {legalIdentity.registeredAddress || 'Registered business address pending operator configuration.'}
                  {legalIdentity.supportEmail ? ` • ${legalIdentity.supportEmail}` : ''}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right 5 Cols: Priority Support Ticket Form */}
        <section className="lg:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-on-surface">
            Submit a Priority Trust Desk Ticket
          </h2>

          {submittedTicketId && (
            <div className="p-4 rounded-2xl bg-tertiary-fixed/60 border border-tertiary/30 text-xs font-bold text-on-tertiary-fixed space-y-1">
              <div className="flex items-center gap-1.5">
                <Icon name="check_circle" filled className="text-[16px]" />
                Ticket {submittedTicketId} Logged
              </div>
              <p className="font-medium">
                Your ticket has been recorded in the platform support queue for Admin review. See Contact &amp; Grievance Desk for escalation channels.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmitTicket} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Category
              </label>
              <SathiSelect
                ariaLabel="Ticket Category"
                value={ticketCategory}
                onChange={setTicketCategory}
                options={[
                  { value: 'Escrow & Refund Query', label: 'Escrow & Refund Query', icon: 'payments', iconClassName: 'text-amber-600 dark:text-amber-400' },
                  { value: 'Boundary Violation Report', label: 'Boundary Violation Report', icon: 'flag', iconClassName: 'text-error-ink' },
                  { value: 'DigiLocker KYC Help', label: 'Identity KYC Verification Help', icon: 'verified_user', iconClassName: 'text-sky-600 dark:text-sky-400' },
                  { value: 'Venue Safety Escalation', label: 'Venue Safety Escalation', icon: 'shield_lock', iconClassName: 'text-emerald-600 dark:text-emerald-400' },
                ]}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Booking Reference (Optional)
              </label>
              <input
                type="text"
                value={bookingRef}
                onChange={(e) => setBookingRef(e.target.value)}
                className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3 py-2.5 text-xs font-semibold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
                Describe Your Issue or Escalation
              </label>
              <textarea
                rows={4}
                value={ticketDescription}
                onChange={(e) => setTicketDescription(e.target.value)}
                placeholder="Include venue name, meetup time, or escrow details..."
                className="w-full rounded-2xl border border-outline-variant/50 bg-surface-container-low p-3 text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold transition-colors"
            >
              Log Priority Safety Ticket
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
