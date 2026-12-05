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
            ? 'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-3 py-1.5 text-xs font-semibold text-[#1b2a6b] transition-colors hover:bg-[#f7c8d9] whitespace-nowrap shrink-0 dark:border-[#394592] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2c3880]'
            : 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#f2c4d6] bg-[#fbdce7] px-4 py-2 text-sm font-semibold text-[#1b2a6b] transition-colors hover:bg-[#f7c8d9] whitespace-nowrap shrink-0 dark:border-[#394592] dark:bg-[#232d6b] dark:text-[#f7a9c8] dark:hover:bg-[#2c3880]'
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0a1030]/60 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Install People Link Android & Mobile App"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#efd0de] bg-white p-6 text-[#0f1a3a] shadow-xl dark:border-[#2a3478] dark:bg-[#141c4a] dark:text-[#fdeef3]">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/People_Link_Community_Service_Logo_b14afb35.png"
                  alt="People Link App Icon"
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 rounded-xl border border-[#efd0de] object-cover dark:border-[#2a3478]"
                />
                <div>
                  <h3 className="text-base font-bold">Install People Link App</h3>
                  <p className="text-xs text-[#525c8a] dark:text-[#b5bce0]">
                    Lightweight offline-ready Android & desktop app
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#525c8a] hover:bg-[#fbdce7] dark:text-[#b5bce0] dark:hover:bg-[#232d6b]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm text-[#354070] dark:text-[#d9dff7]">
                <li>1. Tap the Share button in Safari at the bottom or top of your screen.</li>
                <li>2. Scroll down and tap Add to Home Screen.</li>
                <li>3. Tap Add to launch Akshaya Jana Sahaya in standalone mode.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-sm text-[#354070] dark:text-[#d9dff7]">
                <li>1. Open this portal in Google Chrome or Microsoft Edge on Android or Desktop.</li>
                <li>2. Tap the browser menu (three dots) and choose Install app or Add to Home screen.</li>
                <li>3. The app runs full-screen with cached offline services and direct Android Maps/Call links.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#1b2a6b] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#131e52] dark:bg-[#f7a9c8] dark:text-[#0a1030]"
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
    <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl border border-pink-300 bg-[#d93b75] px-3.5 py-2 text-xs font-semibold text-white shadow-lg sm:bottom-5">
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Offline Mode — Cached services &amp; drafts remain available</span>
    </div>
  );
};
