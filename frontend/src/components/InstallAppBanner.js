import React from 'react';
import { usePWA } from '../context/PWAContext';
import { useLanguage } from '../context/LanguageContext';
import { TEMPLE_INFO } from '../config/templeConfig';
import { DownloadIcon } from './Icons';

export default function InstallAppBanner() {
  const pwa = usePWA();
  const { t } = useLanguage();

  if (!pwa || pwa.isInstalled) {
    return null;
  }

  const {
    isIOS,
    canPromptNatively,
    bannerDismissed,
    showInstructionsModal,
    triggerInstall,
    dismissBanner,
    closeInstructionsModal,
  } = pwa;

  return (
    <>
      {/* Mobile Bottom PWA Install Banner */}
      {!bannerDismissed && (canPromptNatively || isIOS) && (
        <aside className="pwa-install-banner" role="region" aria-label={t('installApp') || 'Install Mobile App'}>
          <div className="pwa-banner-info">
            <img
              src={TEMPLE_INFO.sealImage}
              alt="Kolar Mutt App Icon"
              className="pwa-banner-icon"
            />
            <div className="pwa-banner-text">
              <strong className="pwa-banner-title">{t('installApp') || 'Install Mobile App'}</strong>
              <span className="pwa-banner-sub">
                {t('installAppSub') || 'Add to your home screen for quick Darshan, Panchangam & Seva access.'}
              </span>
            </div>
          </div>

          <div className="pwa-banner-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm pwa-install-cta"
              onClick={triggerInstall}
            >
              <DownloadIcon size={15} />
              <span>{t('installBtn') || 'Install'}</span>
            </button>
            <button
              type="button"
              className="pwa-banner-close"
              onClick={dismissBanner}
              aria-label="Dismiss install prompt"
            >
              ✕
            </button>
          </div>
        </aside>
      )}

      {/* Step-by-step Mobile Install Instructions Modal (iOS / Manual fallback) */}
      {showInstructionsModal && (
        <div
          className="modal-overlay"
          onClick={closeInstructionsModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-modal-title"
          style={{ zIndex: 2500 }}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '460px' }}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={closeInstructionsModal}
              aria-label="Close dialog"
            >
              &times;
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <img
                src="/icon-192.png"
                alt="Kolar Shankara Mutt App"
                style={{ width: '48px', height: '48px', borderRadius: '12px', border: '1px solid var(--border)' }}
              />
              <div>
                <h2 id="pwa-install-modal-title" style={{ margin: 0, fontSize: '1.15rem', color: 'var(--primary)' }}>
                  {t('installApp') || 'Install Mobile App'}
                </h2>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Kolar Sringeri SriShankara Mutt
                </p>
              </div>
            </div>

            {isIOS ? (
              <ol className="pwa-steps-list">
                <li>
                  Tap the <strong>Share</strong> button (square with upward arrow) at the bottom/top bar of Safari.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> in the top-right corner to install the app icon.
                </li>
              </ol>
            ) : (
              <ol className="pwa-steps-list">
                <li>
                  Open this site in <strong>Chrome / Edge / Samsung Internet</strong> on your phone.
                </li>
                <li>
                  Tap the browser menu (<strong>⋮</strong>) in the top-right corner.
                </li>
                <li>
                  Select <strong>Add to Home screen</strong> or <strong>Install app</strong> and confirm.
                </li>
              </ol>
            )}

            <div className="form-actions" style={{ marginTop: '16px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={closeInstructionsModal}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
