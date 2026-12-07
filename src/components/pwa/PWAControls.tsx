import React, { useEffect, useState } from 'react';
import { AccessibleModal } from '../common/AccessibleModal';
import { Icon } from '../common/Icon';
import { BrandLogo } from '../common/BrandLogo';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallButtonProps {
  variant?: 'header' | 'menu';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (isInstalled) return null;

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={async () => {
          await deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome === 'accepted') {
            setIsInstalled(true);
            setDeferredPrompt(null);
          }
        }}
        className={
          variant === 'menu'
            ? 'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/45 text-xs font-bold text-on-surface transition-colors min-h-[40px] whitespace-nowrap'
            : 'hidden xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant/40 text-xs font-bold text-on-surface transition-colors min-h-[38px] shrink-0 whitespace-nowrap'
        }
      >
        <Icon name="download" className="text-primary-ink text-[16px]" />
        <span className={variant === 'menu' ? '' : 'hidden 2xl:inline'}>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            variant === 'menu'
              ? 'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/45 text-xs font-bold text-on-surface min-h-[40px] whitespace-nowrap'
              : 'hidden xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-bold text-on-surface min-h-[38px] shrink-0 whitespace-nowrap'
          }
        >
          <Icon name="ios_share" className="text-primary-ink text-[16px]" />
          <span className={variant === 'menu' ? '' : 'hidden 2xl:inline'}>Install PWA</span>
        </button>
        <AccessibleModal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          ariaLabel="Install Yaarova on iPhone or iPad"
          maxWidthClassName="max-w-sm"
        >
          <div className="p-6 space-y-3">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <BrandLogo size="sm" />
                <h3 className="text-base font-extrabold text-on-surface">
                  Install Yaarova on iPhone / iPad
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close install instructions"
                onClick={() => setShowIOSGuide(false)}
                className="w-8 h-8 rounded-xl bg-surface-container-low flex items-center justify-center"
              >
                <Icon name="close" className="text-[16px]" />
              </button>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              1. Tap the <strong>Share</strong> icon in Safari toolbar.
              <br />
              2. Scroll down and select <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="sathi-press w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold min-h-[42px]"
            >
              Got It
            </button>
          </div>
        </AccessibleModal>
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-20 md:bottom-6 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg"
    >
      <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
      Offline Mode — Bookings & chat paused until connection returns.
    </div>
  );
};
