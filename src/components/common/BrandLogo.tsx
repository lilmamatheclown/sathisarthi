import React, { useEffect, useState } from 'react';

export interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  showSurface?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<BrandLogoProps['size']>, { box: string; img: string; radius: string }> = {
  xs: { box: 'w-7 h-7 p-1', img: 'w-full h-full', radius: 'rounded-lg' },
  sm: { box: 'w-8 h-8 p-1', img: 'w-full h-full', radius: 'rounded-xl' },
  md: { box: 'w-9 h-9 md:w-10 md:h-10 p-1', img: 'w-full h-full', radius: 'rounded-xl' },
  lg: { box: 'w-12 h-12 p-1.5', img: 'w-full h-full', radius: 'rounded-2xl' },
  xl: { box: 'w-16 h-16 p-2', img: 'w-full h-full', radius: 'rounded-2xl' },
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  animated = false,
  showSurface = true,
  className = '',
}) => {
  const [src, setSrc] = useState('/sathisarthi.svg');
  const dims = SIZE_MAP[size];

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden select-none ${dims.box} ${dims.radius} ${
        showSurface
          ? 'bg-[#fffdf9] dark:bg-[#fcf8f3] border border-[#e0bfba]/70 dark:border-white/25 shadow-xs'
          : ''
      } ${
        animated
          ? 'transition-transform duration-200 ease-out group-hover:scale-[1.06] group-active:scale-95'
          : ''
      } ${className}`}
    >
      <img
        src={src}
        alt="Sathi (सार्थी) emblem"
        loading="eager"
        decoding="async"
        onError={() => {
          if (src !== '/sathisarthi.png') setSrc('/sathisarthi.png');
        }}
        className={`${dims.img} object-contain pointer-events-none`}
      />
    </span>
  );
};

export const SathiInlineLoader: React.FC<{
  label?: string;
  compact?: boolean;
  className?: string;
}> = ({ label = 'Loading Sathi...', compact = false, className = '' }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center ${compact ? 'gap-2.5' : 'flex-col justify-center gap-3 py-6'} ${className}`}
    >
      <div className={`relative flex items-center justify-center ${compact ? 'w-9 h-9' : 'w-14 h-14'}`}>
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#F67149] border-r-[#033D45] sathi-orbit-spin"
        />
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#033D45]/10 to-[#F67149]/15"
        />
        <span className="relative z-10 flex items-center justify-center rounded-full bg-[#fffdf9] dark:bg-[#fcf8f3] p-1 shadow-xs w-[72%] h-[72%]">
          <img
            src="/sathisarthi.svg"
            alt=""
            className="w-full h-full object-contain sathi-emblem-breathe"
          />
        </span>
      </div>
      {label && (
        <span className="text-xs font-bold tracking-tight text-on-surface-variant">
          {label}
        </span>
      )}
    </div>
  );
};

export const BrandSplashLoader: React.FC<{
  onDone?: () => void;
}> = ({ onDone }) => {
  const [phase, setPhase] = useState<'active' | 'exiting' | 'gone'>('active');

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const holdMs = reduced ? 60 : 380;
    const fadeMs = reduced ? 60 : 180;

    const exitTimer = window.setTimeout(() => setPhase('exiting'), holdMs);
    const doneTimer = window.setTimeout(() => {
      setPhase('gone');
      onDone?.();
    }, holdMs + fadeMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  if (phase === 'gone') return null;

  return (
    <div
      role="status"
      aria-label="Loading Sathi"
      data-testid="sathi-splash-loader"
      onClick={() => {
        setPhase('gone');
        onDone?.();
      }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-surface text-on-surface transition-all duration-200 ease-out ${
        phase === 'exiting' ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle dual-tone radial atmosphere matching logo (#033D45 teal & #F67149 coral) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-25 dark:opacity-20 bg-[radial-gradient(circle_at_35%_45%,#033D45_0%,transparent_60%),radial-gradient(circle_at_68%_55%,#F67149_0%,transparent_60%)]"
      />

      <div className="relative flex flex-col items-center gap-4 sathi-splash-reveal">
        {/* Emblem + Whisper-thin Orbital Ring */}
        <div className="relative w-20 h-20 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[2px] border-[#033D45]/12 dark:border-white/10"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[2.5px] border-transparent border-t-[#F67149] border-l-[#033D45] sathi-orbit-spin"
          />
          <span className="relative z-10 w-16 h-16 rounded-2xl bg-[#fffdf9] dark:bg-[#fcf8f3] border border-[#e0bfba]/60 shadow-lg p-2.5 flex items-center justify-center">
            <img
              src="/sathisarthi.svg"
              alt="Sathi (सार्थी)"
              className="w-full h-full object-contain sathi-emblem-breathe"
            />
          </span>
        </div>

        {/* Crisp Typographic Lockup */}
        <div className="text-center space-y-0.5">
          <div className="flex items-center justify-center gap-1.5">
            <span className="font-display text-2xl font-extrabold tracking-tight text-primary-ink">
              Sathi
            </span>
            <span className="text-sm font-bold text-outline">सार्थी</span>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-tertiary-ink">
            Strictly Platonic · Public Venues
          </p>
        </div>

        {/* Fast Hairline Progress Sweep */}
        <div className="w-32 h-1 rounded-full bg-surface-container-high overflow-hidden">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#033D45] via-[#a83223] to-[#F67149] sathi-splash-bar" />
        </div>
      </div>
    </div>
  );
};
