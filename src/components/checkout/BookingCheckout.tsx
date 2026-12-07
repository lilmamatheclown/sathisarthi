import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookingDraft, PaymentConfig } from '../../types/sathi';
import { compressImageFileToDataUrl } from '../../utils/imageUpload';
import { buildUpiPaymentUri, DEFAULT_PAYMENT_CONFIG } from '../../utils/marketplaceConfig';
import { triggerHaptic } from '../../motion/haptics';
import { useMotionCapabilities } from '../../motion/MotionProvider';
import { MOTION_DURATION, MOTION_EASE_OUT } from '../../motion/motionTokens';
import { Icon } from '../common/Icon';
import { QrCodeSvg } from '../common/QrCodeSvg';
import { SafeImage } from '../common/SafeImage';

interface BookingCheckoutProps {
  draft: BookingDraft;
  paymentConfig?: PaymentConfig;
  onBackToProfile: () => void;
  onCompleteEscrow: (
    draft: BookingDraft,
    paymentMethodLabel: string,
    paymentProofRef?: string,
    receiptUrl?: string
  ) => Promise<void> | void;
}

export const BookingCheckout: React.FC<BookingCheckoutProps> = ({
  draft,
  paymentConfig = DEFAULT_PAYMENT_CONFIG,
  onBackToProfile,
  onCompleteEscrow,
}) => {
  const { prefersReducedMotion } = useMotionCapabilities();
  const submitLockRef = useRef(false);
  const showUpiOrQrTab = paymentConfig.upiEnabled || paymentConfig.qrEnabled;
  const availableTabs = useMemo(() => {
    const tabs: {
      id: 'upi' | 'card' | 'netbanking' | 'bank_transfer' | 'pay_at_venue';
      label: string;
      icon: string;
    }[] = [];
    if (showUpiOrQrTab) {
      tabs.push({
        id: 'upi',
        label:
          paymentConfig.qrEnabled && paymentConfig.upiEnabled
            ? 'UPI & QR Scan'
            : paymentConfig.qrEnabled
              ? 'Scan Payment QR'
              : 'UPI VPA',
        icon: 'qr_code_2',
      });
    }
    if (paymentConfig.cardEnabled) {
      tabs.push({ id: 'card', label: 'Cards', icon: 'credit_card' });
    }
    if (paymentConfig.netbankingEnabled) {
      tabs.push({ id: 'netbanking', label: 'NetBanking', icon: 'account_balance' });
    }
    if (paymentConfig.bankTransferEnabled) {
      tabs.push({ id: 'bank_transfer', label: 'NEFT / Bank', icon: 'account_balance_wallet' });
    }
    if (paymentConfig.payAtVenueEnabled) {
      tabs.push({ id: 'pay_at_venue', label: 'Pay at Venue', icon: 'storefront' });
    }
    if (tabs.length === 0) {
      tabs.push({ id: 'upi', label: 'UPI / QR', icon: 'qr_code_2' });
    }
    return tabs;
  }, [
    showUpiOrQrTab,
    paymentConfig.qrEnabled,
    paymentConfig.upiEnabled,
    paymentConfig.cardEnabled,
    paymentConfig.netbankingEnabled,
    paymentConfig.bankTransferEnabled,
    paymentConfig.payAtVenueEnabled,
  ]);

  const [paymentTab, setPaymentTab] = useState<
    'upi' | 'card' | 'netbanking' | 'bank_transfer' | 'pay_at_venue'
  >(availableTabs[0]?.id || 'upi');
  const [upiId, setUpiId] = useState('aarav.s@okicici');
  const [upiVerified, setUpiVerified] = useState(false);
  const [utrReference, setUtrReference] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [vpaCopied, setVpaCopied] = useState(false);
  const [cardLast4, setCardLast4] = useState('4242');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [platonicConsent, setPlatonicConsent] = useState(true);
  const [publicVenueConsent, setPublicVenueConsent] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  useEffect(() => {
    if (!availableTabs.some((t) => t.id === paymentTab)) {
      setPaymentTab(availableTabs[0]?.id || 'upi');
    }
  }, [availableTabs, paymentTab]);

  const upiUri = useMemo(
    () =>
      buildUpiPaymentUri({
        vpa: paymentConfig.upiMerchantId,
        merchantName: paymentConfig.upiMerchantName,
        amountInr: draft.totalEscrow,
        note: `Yaarova ${draft.companion.name} ${draft.durationHours}h`,
      }),
    [paymentConfig.upiMerchantId, paymentConfig.upiMerchantName, draft.totalEscrow, draft.companion.name, draft.durationHours]
  );

  const handleVerifyUpi = () => {
    if (!upiId.includes('@') || upiId.length < 5) {
      setErrorMsg('Enter a valid UPI VPA handle (example: name@okicici).');
      setUpiVerified(false);
      return;
    }
    setErrorMsg('');
    setUpiVerified(true);
  };

  const handleCopyMerchantVpa = () => {
    navigator.clipboard?.writeText(paymentConfig.upiMerchantId).catch(() => {});
    setVpaCopied(true);
    setTimeout(() => setVpaCopied(false), 2000);
  };

  const handleConfirmBooking = async () => {
    if (submitLockRef.current || isAuthorizing) return;

    if (!platonicConsent || !publicVenueConsent) {
      triggerHaptic('warning');
      setErrorMsg(
        'Both the Strictly Platonic Commitment and Public Venue Protocol agreements are mandatory.'
      );
      return;
    }
    if (paymentTab === 'upi' && paymentConfig.upiEnabled && !upiId.includes('@')) {
      triggerHaptic('warning');
      setErrorMsg('Please enter a valid UPI ID before submitting your booking request.');
      return;
    }
    if (
      (paymentTab === 'upi' || paymentTab === 'bank_transfer') &&
      paymentConfig.requirePaymentProofRef &&
      utrReference.trim().length < 6
    ) {
      triggerHaptic('warning');
      setErrorMsg(
        'Please enter the 6+ character UTR / Transaction Reference ID after completing payment.'
      );
      return;
    }

    submitLockRef.current = true;
    setErrorMsg('');
    setIsAuthorizing(true);

    const utrSuffix = utrReference.trim() ? ` • UTR:${utrReference.trim()}` : '';
    const methodLabel =
      paymentTab === 'upi'
        ? `${paymentConfig.qrEnabled ? 'UPI/QR' : 'UPI'} (${
            paymentConfig.upiEnabled ? upiId : paymentConfig.upiMerchantId
          }${utrSuffix})`
        : paymentTab === 'card'
          ? `Card •••• ${cardLast4}${utrSuffix}`
          : paymentTab === 'bank_transfer'
            ? `NEFT / IMPS Bank Transfer${utrSuffix}`
            : paymentTab === 'pay_at_venue'
              ? `Pay at Public Venue${utrSuffix}`
              : `${selectedBank} NetBanking${utrSuffix}`;

    try {
      await onCompleteEscrow(
        draft,
        methodLabel,
        utrReference.trim() || undefined,
        receiptUrl || undefined
      );
      triggerHaptic('success');
    } catch (err) {
      triggerHaptic('warning');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to confirm booking slot.');
    } finally {
      submitLockRef.current = false;
      setIsAuthorizing(false);
    }
  };

  return (
    <div className="w-full max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-6 pb-24 md:pb-16 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToProfile}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface hover:text-primary-ink self-start"
        >
          <Icon name="arrow_back" className="text-[16px]" />
          Modify Venue or Time
        </button>

        <div className="flex items-center gap-3 text-xs font-bold">
          <div className="hidden sm:flex items-center gap-1.5" aria-hidden="true">
            <span className="w-6 h-1.5 rounded-full bg-tertiary" />
            <span className="w-6 h-1.5 rounded-full bg-primary" />
          </div>
          <span className="text-tertiary-ink">
            Step 2 of 2 · Public Venue Escrow · Free Refund 4h Prior
          </span>
        </div>
      </div>

      {/* Admin-Configured Booking Settlement Disclosure */}
      <div className="rounded-2xl bg-[#fff8eb] dark:bg-amber-950/45 border border-amber-300 dark:border-amber-700/50 px-4 py-3 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
        <Icon name="info" className="text-amber-700 dark:text-amber-300 text-[18px] shrink-0 mt-0.5" />
        <div>
          <strong>Protected Booking Settlement:</strong>{' '}
          {paymentConfig.escrowBannerText ||
            'Booking amounts are tracked digitally in platform ledgers (Sandbox, Manual UPI Verification, or Razorpay when enabled) until hangout completion. Direct cash exchange is prohibited.'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-5">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-extrabold text-on-surface">
                Confirm &amp; Pay Safely via UPI / QR
              </h1>
              <p className="text-xs text-on-surface-variant mt-1">
                {paymentConfig.paymentInstructions ||
                  'Select UPI QR, Card, or NetBanking below. Cash exchanges at the venue are never needed.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 bg-surface-container-low p-1.5 rounded-2xl">
              {availableTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPaymentTab(tab.id)}
                  className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    paymentTab === tab.id
                      ? 'bg-surface-container-lowest text-primary-ink shadow-sm border border-outline-variant/35'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Icon name={tab.icon} className="text-[17px] shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={paymentTab}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: MOTION_DURATION.small, ease: MOTION_EASE_OUT }}
              >
            {paymentTab === 'upi' && (
              <div className="space-y-4">
                {paymentConfig.qrEnabled &&
                (paymentConfig.upiMerchantId.trim().length > 0 ||
                  paymentConfig.qrImageUrl.trim().length > 0) ? (
                  <div
                    data-testid="checkout-payment-qr-card"
                    className="rounded-2xl border border-primary/30 bg-primary-fixed/20 dark:bg-[#231816] p-4 flex flex-col sm:flex-row items-center gap-5"
                  >
                    <div className="shrink-0 flex flex-col items-center gap-1.5">
                      <QrCodeSvg
                        value={upiUri}
                        customImageUrl={paymentConfig.qrImageUrl}
                        size={168}
                        alt={`Scan to pay ${paymentConfig.upiMerchantName || 'Yaarova'}`}
                      />
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-tertiary-ink">
                        ₹{draft.totalEscrow.toLocaleString('en-IN')} Exact Amount
                      </span>
                    </div>

                    <div className="flex-1 space-y-2.5 text-center sm:text-left">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-tertiary text-white text-[10px] font-extrabold uppercase">
                          Merchant QR (Manual Verification)
                        </span>
                        <h3 className="text-sm font-extrabold text-on-surface mt-1.5">
                          {paymentConfig.upiMerchantName || 'Yaarova Platform Payment'}
                        </h3>
                        <p className="text-xs text-on-surface-variant mt-0.5">
                          {paymentConfig.qrCaption}
                        </p>
                      </div>

                      {paymentConfig.upiMerchantId.trim().length > 0 && (
                        <>
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <code
                              data-testid="checkout-merchant-vpa"
                              className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-xs font-bold text-primary-ink select-all"
                            >
                              {paymentConfig.upiMerchantId}
                            </code>
                            <button
                              type="button"
                              onClick={handleCopyMerchantVpa}
                              className="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container border border-outline-variant/50 text-[11px] font-bold text-on-surface inline-flex items-center gap-1"
                            >
                              <Icon name={vpaCopied ? 'check' : 'content_copy'} className="text-[14px]" />
                              {vpaCopied ? 'Copied' : 'Copy UPI ID'}
                            </button>
                          </div>

                          <div className="pt-1">
                            <a
                              href={upiUri}
                              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-tertiary-ink hover:underline"
                            >
                              <Icon name="open_in_new" className="text-[14px]" />
                              Open directly in GPay / PhonePe / Paytm app
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ) : paymentConfig.qrEnabled ? (
                  <div className="rounded-2xl border border-amber-300/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-xs text-on-surface-variant">
                    Merchant UPI VPA / QR has not yet been published by the platform operator. You may submit a Sandbox booking order or use Razorpay Checkout when enabled.
                  </div>
                ) : null}

                {paymentConfig.upiEnabled && (
                  <>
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
                        Your UPI Virtual Payment Address (VPA)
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
                  </>
                )}

                {(paymentConfig.qrEnabled || paymentConfig.requirePaymentProofRef) && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1.5">
                        UPI UTR / Transaction Reference{' '}
                        {paymentConfig.requirePaymentProofRef ? '(Required)' : '(Optional)'}
                      </label>
                      <input
                        type="text"
                        value={utrReference}
                        onChange={(e) => setUtrReference(e.target.value)}
                        placeholder="e.g., 432918273645"
                        className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold text-on-surface tabular-nums"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/60 text-[11px] text-amber-950 dark:text-amber-100">
                      <span>
                        Manual QR transfers remain <strong>Pending Verification</strong> until Admin confirms the UTR.
                      </span>
                      <label className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 font-bold cursor-pointer">
                        {uploadingReceipt
                          ? 'Uploading...'
                          : receiptUrl
                            ? 'Receipt Attached ✓'
                            : 'Upload Payment Screenshot (Optional)'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setUploadingReceipt(true);
                            try {
                              const url = await compressImageFileToDataUrl(f);
                              setReceiptUrl(url);
                            } catch {
                              setErrorMsg('Unable to process receipt screenshot image.');
                            } finally {
                              setUploadingReceipt(false);
                              e.target.value = '';
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                )}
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

            {paymentTab === 'bank_transfer' && (
              <div className="space-y-3 rounded-2xl border border-outline-variant/50 bg-surface-container-low p-4">
                <div className="text-xs font-extrabold text-on-surface">
                  Direct IMPS / NEFT Booking Transfer Details
                </div>
                <p className="text-xs text-primary-ink font-bold select-all">
                  {paymentConfig.bankAccountDetails || 'Manual bank transfer details are currently unconfigured by the platform operator.'}
                </p>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">
                    IMPS / NEFT UTR Reference {paymentConfig.requirePaymentProofRef ? '(Required)' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    value={utrReference}
                    onChange={(e) => setUtrReference(e.target.value)}
                    placeholder="Enter 12-digit IMPS / UTR number"
                    className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3.5 py-2 text-xs font-semibold tabular-nums"
                  />
                </div>
              </div>
            )}

            {paymentTab === 'pay_at_venue' && (
              <div className="rounded-2xl border border-tertiary/35 bg-tertiary-fixed/25 p-4 text-xs text-on-surface space-y-1.5">
                <div className="font-extrabold text-tertiary-ink">
                  Verified Public Venue Hold (Pay via Yaarova Desk at Arrival)
                </div>
                <p className="text-on-surface-variant leading-relaxed">
                  Your time slot is locked upon confirmation. Complete digital payment at the verified public venue arrival check-in. Zero off-platform cash tipping permitted.
                </p>
              </div>
            )}
              </motion.div>
            </AnimatePresence>
          </section>

          <section className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 shadow-xs space-y-3.5">
            <h2 className="text-sm font-extrabold text-on-surface flex items-center gap-2">
              <Icon name="gavel" className="text-primary-ink text-[18px]" />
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

            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  role="alert"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: MOTION_DURATION.micro, ease: MOTION_EASE_OUT }}
                  className="p-3 rounded-xl bg-error-container text-on-error-container text-xs font-bold flex items-center gap-2"
                >
                  <Icon name="error" className="text-[16px]" />
                  {errorMsg}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>

        <aside className="lg:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/50 p-6 shadow-md space-y-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto sathi-scrollbar">
          <div className="flex items-center gap-3.5 pb-4 border-b border-outline-variant/30">
            <SafeImage
              src={draft.companion.avatar}
              alt={draft.companion.name}
              fallbackText={draft.companion.name}
              className="w-16 h-16 rounded-2xl object-cover object-[50%_38%] border border-outline-variant/40"
            />
            <div>
              <div className="text-xs font-bold text-tertiary-ink uppercase tracking-wider">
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
              <span className="font-bold text-primary-ink text-right">{draft.venueName}</span>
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
              <span className="text-on-surface-variant">
                GST ({paymentConfig.gstPercent}% on platform fee)
              </span>
              <span className="font-bold tabular-nums">₹{draft.gstFee}</span>
            </div>
            <div className="pt-2 border-t border-outline-variant/40 flex justify-between items-center">
              <span className="font-extrabold text-on-surface">Total Booking Amount</span>
              <span className="text-xl font-extrabold text-primary-ink tabular-nums">
                ₹{draft.totalEscrow.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={isAuthorizing}
            onClick={handleConfirmBooking}
            className="sathi-press w-full py-3.5 rounded-2xl bg-primary hover:bg-primary-container text-white text-sm font-extrabold shadow-md transition-colors flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-70"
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
