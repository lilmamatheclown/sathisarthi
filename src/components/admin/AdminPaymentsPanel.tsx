import React, { useEffect, useState } from 'react';
import { sathiApi } from '../../api/client';
import { PaymentConfig } from '../../types/sathi';
import { buildUpiPaymentUri, DEFAULT_PAYMENT_CONFIG, fileToCompressedDataUrl } from '../../utils/marketplaceConfig';
import { Icon } from '../common/Icon';
import { SathiInlineLoader } from '../common/BrandLogo';
import { QrCodeSvg } from '../common/QrCodeSvg';

interface AdminPaymentsPanelProps {
  onConfigSaved: () => Promise<void> | void;
  onToast: (msg: string, tone?: 'teal' | 'terracotta') => void;
}

export const AdminPaymentsPanel: React.FC<AdminPaymentsPanelProps> = ({
  onConfigSaved,
  onToast,
}) => {
  const [config, setConfig] = useState<PaymentConfig>(DEFAULT_PAYMENT_CONFIG);
  const [notifyUsers, setNotifyUsers] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    sathiApi
      .getAdminPaymentConfig()
      .then((res) => setConfig(res.paymentConfig))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await sathiApi.saveAdminPaymentConfig({
        ...config,
        notifyUsers,
      });
      setConfig(res.paymentConfig);
      await onConfigSaved();
      onToast(
        notifyUsers
          ? 'Payment QR & checkout config saved + users notified!'
          : 'Payment QR & checkout config saved live.',
        'teal'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to save payment settings.', 'terracotta');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 flex items-center justify-center">
        <SathiInlineLoader label="Loading payment & QR configuration..." compact />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSave}
        className="lg:col-span-7 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-5 shadow-xs"
      >
        <div>
          <h2 className="text-base font-extrabold text-on-surface flex items-center gap-2">
            <Icon name="qr_code_2" className="text-primary-ink text-[20px]" />
            Payment QR, Checkout Methods & Escrow Rules
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Changes sync immediately to every user’s Booking Checkout & Quote Calculator.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {[
            { key: 'qrEnabled' as const, label: 'Payment QR' },
            { key: 'upiEnabled' as const, label: 'UPI VPA Input' },
            { key: 'cardEnabled' as const, label: 'Credit/Debit Card' },
            { key: 'netbankingEnabled' as const, label: 'NetBanking' },
            { key: 'bankTransferEnabled' as const, label: 'NEFT / Bank Transfer' },
            { key: 'payAtVenueEnabled' as const, label: 'Pay at Venue Hold' },
          ].map((opt) => (
            <label
              key={opt.key}
              className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                config[opt.key]
                  ? 'bg-tertiary-fixed/40 border-tertiary/40 text-on-tertiary-fixed'
                  : 'bg-surface-container-low border-outline-variant/40 text-on-surface-variant'
              }`}
            >
              <input
                type="checkbox"
                checked={config[opt.key]}
                onChange={(e) => setConfig({ ...config, [opt.key]: e.target.checked })}
                className="rounded text-tertiary"
              />
              {opt.label}
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Merchant UPI ID (VPA)
            </label>
            <input
              type="text"
              required
              value={config.upiMerchantId}
              onChange={(e) => setConfig({ ...config, upiMerchantId: e.target.value })}
              placeholder="sathitrust@okicici"
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Merchant Display Name
            </label>
            <input
              type="text"
              required
              value={config.upiMerchantName}
              onChange={(e) => setConfig({ ...config, upiMerchantName: e.target.value })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant">
              Custom QR Code Image (URL or Upload Screenshot — blank auto-generates dynamic UPI QR)
            </label>
            <label className="text-[11px] font-extrabold text-primary-ink cursor-pointer hover:underline">
              Upload QR Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const dataUrl = await fileToCompressedDataUrl(file, 512);
                    setConfig((prev) => ({ ...prev, qrImageUrl: dataUrl }));
                    onToast('Custom payment QR image loaded into live preview!', 'teal');
                  } catch (err) {
                    onToast(err instanceof Error ? err.message : 'Unable to read QR image.', 'terracotta');
                  }
                }}
              />
            </label>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={config.qrImageUrl}
              onChange={(e) => setConfig({ ...config, qrImageUrl: e.target.value })}
              placeholder="https://... or upload QR image"
              className="flex-1 rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold"
            />
            {config.qrImageUrl && (
              <button
                type="button"
                onClick={() => setConfig({ ...config, qrImageUrl: '' })}
                className="px-3 py-2 rounded-xl bg-surface-container border border-outline-variant/40 text-xs font-bold"
              >
                Use Dynamic QR
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
            Bank Transfer Account Details (IMPS / NEFT — shown when Bank Transfer is enabled)
          </label>
          <textarea
            rows={2}
            value={config.bankAccountDetails}
            onChange={(e) => setConfig({ ...config, bankAccountDetails: e.target.value })}
            placeholder="A/C Name • Bank Name • A/C No • IFSC"
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Platform Fee (₹)
            </label>
            <input
              type="number"
              min={0}
              max={2000}
              value={config.platformFeeInr}
              onChange={(e) => setConfig({ ...config, platformFeeInr: Number(e.target.value) })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              GST (%) on Fee
            </label>
            <input
              type="number"
              min={0}
              max={28}
              value={config.gstPercent}
              onChange={(e) => setConfig({ ...config, gstPercent: Number(e.target.value) })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
              Min Booking Hours
            </label>
            <input
              type="number"
              min={1}
              max={6}
              value={config.minBookingHours}
              onChange={(e) => setConfig({ ...config, minBookingHours: Number(e.target.value) })}
              className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2.5 text-xs font-semibold tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
            QR Caption
          </label>
          <input
            type="text"
            value={config.qrCaption}
            onChange={(e) => setConfig({ ...config, qrCaption: e.target.value })}
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs font-semibold"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
            Checkout Instructions
          </label>
          <textarea
            rows={2}
            value={config.paymentInstructions}
            onChange={(e) => setConfig({ ...config, paymentInstructions: e.target.value })}
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase text-on-surface-variant mb-1">
            Escrow Disclosure Banner Text
          </label>
          <textarea
            rows={2}
            value={config.escrowBannerText}
            onChange={(e) => setConfig({ ...config, escrowBannerText: e.target.value })}
            className="w-full rounded-xl border border-outline-variant/50 bg-surface-container-low px-3.5 py-2 text-xs"
          />
        </div>

        <div className="space-y-2 pt-1">
          <label className="flex items-center gap-2 text-xs font-bold text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={config.planPaymentsEnabled}
              onChange={(e) =>
                setConfig({ ...config, planPaymentsEnabled: e.target.checked })
              }
              className="rounded text-tertiary"
            />
            Enable Paid Membership Plan Upgrades on Pricing Page
          </label>

          <label className="flex items-center gap-2 text-xs font-bold text-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={config.requirePaymentProofRef}
              onChange={(e) =>
                setConfig({ ...config, requirePaymentProofRef: e.target.checked })
              }
              className="rounded text-primary"
            />
            Require User to Enter UPI UTR / Transaction Reference at Checkout
          </label>

          <label className="flex items-center gap-2 text-xs font-bold text-tertiary-ink cursor-pointer">
            <input
              type="checkbox"
              checked={notifyUsers}
              onChange={(e) => setNotifyUsers(e.target.checked)}
              className="rounded text-tertiary"
            />
            Broadcast In-App & WhatsApp alert to users about updated Payment QR / fees
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
        >
          {saving ? 'Saving Payment Configuration...' : 'Save & Sync Live Checkout Config'}
        </button>
      </form>

      {/* Live Preview */}
      <aside className="lg:col-span-5 bg-surface-container-lowest rounded-3xl border border-outline-variant/40 p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-tertiary-ink">
            Live User Checkout Preview
          </span>
          <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold">
            Sample ₹2,577
          </span>
        </div>

        <div className="rounded-2xl border border-primary/30 bg-primary-fixed/15 p-5 flex flex-col items-center text-center gap-3">
          {config.qrEnabled ? (
            <QrCodeSvg
              value={buildUpiPaymentUri({
                vpa: config.upiMerchantId,
                merchantName: config.upiMerchantName,
                amountInr: 2577,
                note: 'Yaarova Sample Booking',
              })}
              customImageUrl={config.qrImageUrl}
              size={188}
            />
          ) : (
            <div className="w-44 h-44 rounded-2xl bg-surface-container flex items-center justify-center text-xs font-bold text-on-surface-variant">
              QR Payment Disabled
            </div>
          )}
          <div>
            <div className="text-sm font-extrabold text-on-surface">{config.upiMerchantName}</div>
            <div className="text-xs font-bold text-primary-ink mt-0.5">{config.upiMerchantId}</div>
            <p className="text-[11px] text-on-surface-variant mt-1">{config.qrCaption}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 text-xs space-y-1.5">
          <div className="font-bold text-on-surface">Enabled User Payment Tabs:</div>
          <div className="flex flex-wrap gap-1.5">
            {config.qrEnabled && (
              <span className="px-2 py-0.5 rounded bg-tertiary text-white text-[10px] font-bold">
                QR Scan
              </span>
            )}
            {config.upiEnabled && (
              <span className="px-2 py-0.5 rounded bg-primary text-white text-[10px] font-bold">
                UPI Handle
              </span>
            )}
            {config.cardEnabled && (
              <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface text-[10px] font-bold">
                Cards
              </span>
            )}
            {config.netbankingEnabled && (
              <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface text-[10px] font-bold">
                NetBanking
              </span>
            )}
            {config.bankTransferEnabled && (
              <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface text-[10px] font-bold">
                NEFT/IMPS
              </span>
            )}
            {config.payAtVenueEnabled && (
              <span className="px-2 py-0.5 rounded bg-surface-container-high text-on-surface text-[10px] font-bold">
                Pay at Venue
              </span>
            )}
          </div>
          <p className="text-[11px] text-on-surface-variant pt-1">
            Platform Fee: <strong>₹{config.platformFeeInr}</strong> • GST:{' '}
            <strong>{config.gstPercent}%</strong> • Min Hours:{' '}
            <strong>{config.minBookingHours}h</strong>
          </p>
        </div>
      </aside>
    </div>
  );
};
