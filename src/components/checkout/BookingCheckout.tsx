import React, { useState } from 'react';
import { BookingDraft } from '../../types/sathi';
import { Icon } from '../common/Icon';
import { SafeImage } from '../common/SafeImage';

interface BookingCheckoutProps {
  draft: BookingDraft;
  onBackToProfile: () => void;
  onCompleteEscrow: (draft: BookingDraft, paymentMethodLabel: string) => Promise<void> | void;
}

export const BookingCheckout: React.FC<BookingCheckoutProps> = ({
  draft,
  onBackToProfile,
  onCompleteEscrow,
}) => {
  const [paymentTab, setPaymentTab] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('aarav.s@okicici');
  const [upiVerified, setUpiVerified] = useState(false);
  const [cardLast4, setCardLast4] = useState('4242');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [platonicConsent, setPlatonicConsent] = useState(true);
  const [publicVenueConsent, setPublicVenueConsent] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  const handleVerifyUpi = () => {
    if (!upiId.includes('@') || upiId.length < 5) {
      setErrorMsg('Enter a valid UPI VPA handle (example: name@okicici).');
      setUpiVerified(false);
      return;
    }
    setErrorMsg('');
    setUpiVerified(true);
  };

  const handleConfirmBooking = async () => {
    if (!platonicConsent || !publicVenueConsent) {
      setErrorMsg(
        'Both the Strictly Platonic Commitment and Public Venue Protocol agreements are mandatory.'
      );
      return;
    }
    if (paymentTab === 'upi' && !upiId.includes('@')) {
      setErrorMsg('Please enter a valid UPI ID before submitting your booking request.');
      return;
    }

    setErrorMsg('');
    setIsAuthorizing(true);

    const methodLabel =
      paymentTab === 'upi'
        ? `UPI (${upiId})`
        : paymentTab === 'card'
          ? `Card •••• ${cardLast4}`
          : `${selectedBank} NetBanking`;

    try {
      await onCompleteEscrow(draft, methodLabel);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to confirm booking slot.');
    } finally {
      setIsAuthorizing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 pt-6 pb-24 md:pb-14 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToProfile}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary self-start"
        >
          <Icon name="arrow_back" className="text-[16px]" />
          Modify Venue or Time
        </button>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed">
            Step 2 of 2 • Sandbox Payment Adapter
          </span>
        </div>
      </div>

      {/* Honest Payment Sandbox Disclosure */}
      <div className="rounded-2xl bg-[#fff8eb] border border-amber-300 px-4 py-3 text-xs text-amber-950 flex items-start gap-2.5">
        <Icon name="info" className="text-amber-700 text-[18px] shrink-0 mt-0.5" />
        <div>
          <strong>Sandbox / Test-Mode Disclosure:</strong> Booking totals are calculated
          authoritatively on the server, and this checkout uses the sandbox payment adapter
          (no real funds are debited until live Razorpay/Cashfree credentials & category
          approval are active).
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-5">
            <div>
              <h1 className="text-xl font-extrabold text-on-surface">
                Authorize Booking & Payment Adapter
              </h1>
              <p className="text-xs text-on-surface-variant mt-1">
                Server validates slot concurrency and stores an immutable booking price
                snapshot before confirmation.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-1.5 rounded-2xl">
              {[
                { id: 'upi' as const, label: 'UPI / QR', icon: 'qr_code_2' },
                { id: 'card' as const, label: 'Cards', icon: 'credit_card' },
                { id: 'netbanking' as const, label: 'NetBanking', icon: 'account_balance' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPaymentTab(tab.id)}
                  className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    paymentTab === tab.id
                      ? 'bg-surface-container-lowest text-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Icon name={tab.icon} className="text-[17px]" />
                  {tab.label}
                </button>
              ))}
            </div>

            {paymentTab === 'upi' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'GPay (@okicici)', suffix: '@okicici' },
                    { label: 'PhonePe (@ybl)', suffix: '@ybl' },
                    { label: 'Paytm (@paytm)', suffix: '@paytm' },
                  ].map((app) => (
                    <button
                      key={app.suffix}
                      type="button"
                      onClick={() => {
                        setUpiId(`aarav.s${app.suffix}`);
                        setUpiVerified(true);
                        setErrorMsg('');
                      }}
                      className="px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-xs font-bold text-on-surface"
                    >
                      {app.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                    Enter UPI Virtual Payment Address (VPA)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        setUpiVerified(false);
                      }}
                      placeholder="username@okaxis"
                      className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold text-on-surface"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyUpi}
                      className="px-4 py-2.5 rounded-xl bg-tertiary text-white text-xs font-bold hover:opacity-95"
                    >
                      {upiVerified ? 'Verified ✓' : 'Verify Format'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {paymentTab === 'card' && (
              <div className="space-y-3">
                <input
                  type="text"
                  aria-label="Tokenized card ending digits"
                  defaultValue="4532 •••• •••• 4242"
                  onChange={(e) => setCardLast4(e.target.value.slice(-4) || '4242')}
                  className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold tabular-nums"
                />
              </div>
            )}

            {paymentTab === 'netbanking' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank'].map((bank) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors ${
                      selectedBank === bank
                        ? 'bg-primary text-white border-primary'
                        : 'bg-surface-container-low text-on-surface border-outline-variant/40'
                    }`}
                  >
                    {bank}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-3.5">
            <h2 className="text-sm font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="gavel" className="text-primary text-[18px]" />
              Mandatory Platonic & Safety Consent
            </h2>

            <label className="flex items-start gap-3 p-3 rounded-2xl bg-surface-container-low/80 cursor-pointer">
              <input
                type="checkbox"
                checked={platonicConsent}
                onChange={(e) => setPlatonicConsent(e.target.checked)}
                className="mt-0.5 rounded text-primary focus:ring-primary"
              />
              <span className="text-xs text-on-surface leading-relaxed">
                <strong>Strictly Platonic Code:</strong> I affirm this meetup is strictly
                non-romantic and non-commercial.
              </span>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-2xl bg-surface-container-low/80 cursor-pointer">
              <input
                type="checkbox"
                checked={publicVenueConsent}
                onChange={(e) => setPublicVenueConsent(e.target.checked)}
                className="mt-0.5 rounded text-primary focus:ring-primary"
              />
              <span className="text-xs text-on-surface leading-relaxed">
                <strong>100% Public Venues Only:</strong> Both parties will stay within
                pre-approved public zones.
              </span>
            </label>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-bold flex items-center gap-2">
                <Icon name="error" className="text-[16px]" />
                {errorMsg}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/50 p-6 shadow-md space-y-5 sticky top-24">
          <div className="flex items-center gap-3.5 pb-4 border-b border-outline-variant/30">
            <SafeImage
              src={draft.companion.avatar}
              alt={draft.companion.name}
              fallbackText={draft.companion.name}
              className="w-16 h-16 rounded-2xl object-cover border border-outline-variant/40"
            />
            <div>
              <div className="text-xs font-bold text-tertiary uppercase tracking-wider">
                Tier {draft.companion.vettingTier} Verified Host
              </div>
              <h3 className="text-base font-extrabold text-on-surface">
                {draft.companion.name}
              </h3>
              <p className="text-xs text-on-surface-variant">{draft.activityTitle}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">Date & Start Window</span>
              <span className="font-bold text-on-surface tabular-nums">
                {draft.date} • {draft.startTime}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">Duration</span>
              <span className="font-bold text-on-surface tabular-nums">
                {draft.durationHours} Hours
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-on-surface-variant shrink-0">Public Venue</span>
              <span className="font-bold text-primary text-right">{draft.venueName}</span>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-2xl p-4 space-y-2 border border-outline-variant/30 text-xs">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Companion Honorarium</span>
              <span className="font-bold tabular-nums">
                ₹{draft.baseFee.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Safety & Platform Fee</span>
              <span className="font-bold tabular-nums">₹{draft.platformFee}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">GST (18% on platform fee)</span>
              <span className="font-bold tabular-nums">₹{draft.gstFee}</span>
            </div>
            <div className="pt-2 border-t border-outline-variant/40 flex justify-between items-center">
              <span className="font-extrabold text-on-surface">Total Booking Amount</span>
              <span className="text-xl font-extrabold text-primary tabular-nums">
                ₹{draft.totalEscrow.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={isAuthorizing}
            onClick={handleConfirmBooking}
            className="w-full py-3.5 rounded-2xl bg-primary hover:bg-primary-container text-white text-sm font-extrabold shadow-md transition-colors flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-70"
          >
            <Icon name={isAuthorizing ? 'hourglass_top' : 'verified_user'} className="text-[18px]" />
            {isAuthorizing
              ? 'Verifying Availability & Authorizing...'
              : `Confirm Booking (₹${draft.totalEscrow.toLocaleString('en-IN')})`}
          </button>

          <p className="text-[11px] text-on-surface-variant text-center leading-relaxed">
            Free cancellation up to 4 hours prior to meetup start time.
          </p>
        </aside>
      </div>
    </div>
  );
};
