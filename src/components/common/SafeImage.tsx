import React, { useState } from 'react';
import { Icon } from './Icon';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackText?: string;
  fallbackIcon?: string;
  tone?: 'terracotta' | 'teal' | 'sand';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackText,
  fallbackIcon = 'person',
  tone = 'terracotta',
}) => {
  const [hasError, setHasError] = useState(false);

  const initials = fallbackText
    ? fallbackText
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('')
    : '';

  const toneClasses =
    tone === 'teal'
      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
      : tone === 'sand'
        ? 'bg-surface-container-high text-on-surface-variant'
        : 'bg-primary-fixed text-on-primary-fixed';

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center select-none font-bold ${toneClasses} ${className}`}
      >
        {initials ? (
          <span className="tracking-tight text-sm">{initials}</span>
        ) : (
          <Icon name={fallbackIcon} className="text-[22px]" />
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
