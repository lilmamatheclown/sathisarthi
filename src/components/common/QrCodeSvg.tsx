import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { safeHttpOrRelativeUrl } from '../../utils/marketplaceConfig';

interface QrCodeSvgProps {
  value: string;
  customImageUrl?: string;
  size?: number;
  alt?: string;
  className?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  customImageUrl,
  size = 188,
  alt = 'UPI Payment QR Code',
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const safeCustom = customImageUrl ? safeHttpOrRelativeUrl(customImageUrl, true) : '';

  useEffect(() => {
    if (safeCustom || !value) return;
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#181412',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [value, size, safeCustom]);

  if (safeCustom) {
    return (
      <img
        src={safeCustom}
        alt={alt}
        width={size}
        height={size}
        className={`rounded-2xl bg-white p-2 border border-outline-variant/40 object-contain shadow-xs ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  if (!dataUrl) {
    return (
      <div
        className={`rounded-2xl bg-white border border-outline-variant/40 flex items-center justify-center text-[11px] font-semibold text-neutral-500 ${className}`}
        style={{ width: size, height: size }}
      >
        Generating QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      className={`rounded-2xl bg-white p-2 border border-outline-variant/40 object-contain shadow-xs ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
