import React, { useEffect, useState } from 'react';
import { BrandLogo, SathiInlineLoader } from './BrandLogo';

interface SathiSplashLoaderProps {
  onFinished?: () => void;
}

export const SathiElementLoader: React.FC<{
  size?: number;
  label?: string;
}> = ({ label }) => <SathiInlineLoader label={label} />;

export const SathiSplashLoader: React.FC<SathiSplashLoaderProps> = ({
  onFinished,
}) => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.search.includes('autostart=1')) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!visible) {
      onFinished?.();
      return;
    }

    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, 380);

    const removeTimer = window.setTimeout(() => {
      setVisible(false);
      onFinished?.();
    }, 540);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [visible, onFinished]);

  if (!visible) return null;

  return (
    <div
      data-testid="sathi-splash-loader"
      role="status"
      aria-label="Yaarova launching"
      className={`fixed inset-0 z-[100] bg-surface flex flex-col items-center justify-center px-6 transition-all duration-200 ease-out ${
        exiting ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle dual-tone radial glow harmonizing with Deep Teal (#033D45) & Coral (#F67149) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-72 h-72 rounded-full blur-3xl opacity-25 dark:opacity-20 bg-[radial-gradient(circle_at_35%_45%,#033D45_0%,transparent_60%),radial-gradient(circle_at_68%_55%,#F67149_0%,transparent_60%)]"
      />

      <div className="relative flex flex-col items-center text-center space-y-4 max-w-xs w-full sathi-splash-reveal">
        {/* Official Yaarova Emblem + Whisper-thin Dual-Arc Orbital Shimmer */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-[#033D45]/10 dark:border-white/10"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[2.5px] border-transparent border-t-[#F67149] border-l-[#033D45] sathi-orbit-spin"
          />
          <BrandLogo size="xl" className="shadow-lg sathi-emblem-breathe" />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2">
            <span className="font-display text-2xl font-extrabold tracking-tight text-primary-ink">
              Yaarova
            </span>
            <span className="font-display text-base font-bold text-outline">
              यारोवा
            </span>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-tertiary-ink">
            Strictly Platonic · Public Venues Only
          </p>
        </div>

        {/* Ultra-fast GPU Hairline Progress */}
        <div className="w-36 h-1 rounded-full bg-surface-container-high overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-[#033D45] via-[#a83223] to-[#F67149] sathi-splash-bar" />
        </div>

        <button
          type="button"
          onClick={() => {
            setExiting(true);
            window.setTimeout(() => {
              setVisible(false);
              onFinished?.();
            }, 100);
          }}
          className="text-[11px] font-bold text-on-surface-variant hover:text-primary-ink py-1 px-3 rounded-lg transition-colors"
        >
          Skip
        </button>
      </div>
    </div>
  );
};
