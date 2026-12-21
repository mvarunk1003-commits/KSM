import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const PWAContext = createContext(null);

export function usePWA() {
  return useContext(PWAContext);
}

function detectIsStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function detectIsIOS() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function PWAProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(detectIsStandalone);
  const [isIOS] = useState(detectIsIOS);
  const [showInstructionsModal, setShowInstructionsModal] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return localStorage.getItem('ksm_pwa_banner_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowInstructionsModal(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true);
    try {
      localStorage.setItem('ksm_pwa_banner_dismissed', 'true');
    } catch {
      // ignore storage errors
    }
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setIsInstalled(true);
          setBannerDismissed(true);
        }
      } catch {
        // ignore userChoice errors
      }
      setDeferredPrompt(null);
      return;
    }
    setShowInstructionsModal(true);
  }, [deferredPrompt]);

  const closeInstructionsModal = useCallback(() => {
    setShowInstructionsModal(false);
  }, []);

  const value = {
    isInstalled,
    isIOS,
    canPromptNatively: Boolean(deferredPrompt),
    bannerDismissed,
    showInstructionsModal,
    triggerInstall,
    dismissBanner,
    closeInstructionsModal,
  };

  return <PWAContext.Provider value={value}>{children}</PWAContext.Provider>;
}
