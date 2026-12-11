import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language].pwa;

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#141920] px-3.5 py-2 text-xs font-medium text-[#111419] dark:text-[#F2F4F7] hover:border-[#F95738]/50 hover:text-[#F95738] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        {t.installApp}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#141920] px-3.5 py-2 text-xs font-medium text-[#111419] dark:text-[#F2F4F7] hover:border-[#F95738]/50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Share className="h-3.5 w-3.5" aria-hidden="true" />
          {t.installIOS}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#12161C] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-lg font-semibold text-[#111419] dark:text-[#F2F4F7]">
                  {t.iosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.closeAria}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li>
                  {t.iosStep1Pre} <strong>{t.iosStep1Bold}</strong> {t.iosStep1Post}
                </li>
                <li>
                  {t.iosStep2Pre} <strong>{t.iosStep2Bold}</strong>
                  {t.iosStep2Post}
                </li>
                <li>{t.iosStep3}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-lg bg-[#F95738] py-2.5 text-sm font-medium text-white hover:bg-[#e1492c] transition-colors"
              >
                {t.gotIt}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const language = useTrainingStore((s) => s.language);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-[#181E27] px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
      <span>{UI_COPY[language].pwa.offlineBanner}</span>
    </div>
  );
};
