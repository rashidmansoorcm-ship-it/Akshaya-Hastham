import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  label?: string;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  label = 'Install App',
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          compact
            ? 'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-3 py-1.5 text-xs font-semibold text-[#831843] backdrop-blur-md transition-colors hover:bg-[#9d174d]/20 whitespace-nowrap shrink-0 dark:border-[#be185d]/45 dark:bg-[#9d174d]/30 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/50'
            : 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#9d174d]/30 bg-[#9d174d]/12 px-4 py-2 text-sm font-semibold text-[#831843] backdrop-blur-md transition-colors hover:bg-[#9d174d]/20 whitespace-nowrap shrink-0 dark:border-[#be185d]/45 dark:bg-[#9d174d]/30 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/50'
        }
      >
        {isAndroid || !isIOS ? (
          <Download className="h-4 w-4 shrink-0" />
        ) : (
          <Smartphone className="h-4 w-4 shrink-0" />
        )}
        <span>{isIOS ? 'Add to iPhone' : label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#060b24]/65 p-4 backdrop-blur-md sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Install People Link Android & Mobile App"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/60 bg-white/80 p-6 text-[#0f1a3a] shadow-2xl backdrop-blur-2xl dark:border-[#be185d]/40 dark:bg-[#0e1640]/85 dark:text-[#fce7f3]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/People_Link_Akshaya_Hastham_Emblem_1__b8fc390c.png"
                  alt="People Link Akshaya Hastham Logo"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-full border border-[#9d174d]/30 bg-white object-cover shadow-sm dark:border-[#be185d]/50"
                />
                <div>
                  <h3 className="text-base font-bold">Install People Link App</h3>
                  <p className="text-xs text-[#4a5585] dark:text-[#c7ccec]">
                    Lightweight offline-ready Android &amp; desktop app
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#9d174d]/20 bg-white/50 text-[#4a5585] backdrop-blur-md hover:bg-[#9d174d]/15 dark:border-[#be185d]/30 dark:bg-white/5 dark:text-[#fbcfe8] dark:hover:bg-[#9d174d]/30"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm text-[#2d3866] dark:text-[#e2d4f0]">
                <li>1. Tap the Share button in Safari at the bottom or top of your screen.</li>
                <li>2. Scroll down and tap Add to Home Screen.</li>
                <li>3. Tap Add to launch Akshaya Jana Sahaya in standalone mode.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-sm text-[#2d3866] dark:text-[#e2d4f0]">
                <li>1. Open this portal in Google Chrome or Microsoft Edge on Android or Desktop.</li>
                <li>2. Tap the browser menu (three dots) and choose Install app or Add to Home screen.</li>
                <li>3. The app runs full-screen with cached offline services and direct Android Maps/Call links.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-gradient-to-r from-[#1b2a6b] to-[#9d174d] px-4 py-2 text-sm font-semibold text-white transition-colors hover:from-[#131e52] hover:to-[#831843] dark:from-[#1e3282] dark:to-[#be185d]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl border border-[#fbcfe8]/40 bg-[#9d174d]/90 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-xl sm:bottom-5">
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Offline Mode — Cached services &amp; drafts remain available</span>
    </div>
  );
};
