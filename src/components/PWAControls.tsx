import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';
import { buttonClass } from './ui';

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
        className={buttonClass('outline')}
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
          className={buttonClass('outline')}
        >
          <Share className="h-3.5 w-3.5" aria-hidden="true" />
          {t.installIOS}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm border border-rule-strong bg-sheet text-ink p-6 shadow-2xl text-left">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-xl font-medium">
                  {t.iosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.closeAria}
                  className={buttonClass('icon')}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-ink-soft list-decimal pl-5">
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
                className={buttonClass('primary', 'mt-6 w-full')}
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
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2.5 border border-rule-strong border-l-4 border-l-ochre bg-sheet px-3.5 py-2 text-xs font-semibold text-ink shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-ochre shrink-0" aria-hidden="true" />
      <span>{UI_COPY[language].pwa.offlineBanner}</span>
    </div>
  );
};
