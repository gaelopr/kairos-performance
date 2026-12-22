import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  checkStandaloneDisplay,
  detectClientPlatform,
  type DetectedClientPlatform,
  type MobileTargetPlatform,
} from '../lib/pwa/platformDetection.ts';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let capturedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptSubscribers = new Set<(ev: BeforeInstallPromptEvent | null) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    capturedDeferredPrompt = e as BeforeInstallPromptEvent;
    promptSubscribers.forEach((cb) => cb(capturedDeferredPrompt));
  });

  window.addEventListener('appinstalled', () => {
    capturedDeferredPrompt = null;
    promptSubscribers.forEach((cb) => cb(null));
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => capturedDeferredPrompt
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return checkStandaloneDisplay(
      window.matchMedia?.('(display-mode: standalone)')?.matches ?? false,
      (window.navigator as unknown as { standalone?: boolean }).standalone,
      Capacitor.isNativePlatform()
    );
  });

  const [envInfo] = useState(() => {
    if (typeof window === 'undefined') {
      return detectClientPlatform('');
    }
    return detectClientPlatform(
      window.navigator.userAgent || '',
      window.navigator.platform || '',
      window.navigator.maxTouchPoints || 0
    );
  });

  useEffect(() => {
    const syncStandalone = () => {
      setIsInstalled(
        checkStandaloneDisplay(
          window.matchMedia?.('(display-mode: standalone)')?.matches ?? false,
          (window.navigator as unknown as { standalone?: boolean }).standalone,
          Capacitor.isNativePlatform()
        )
      );
    };
    syncStandalone();

    const subscriber = (ev: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(ev);
    };
    promptSubscribers.add(subscriber);
    if (capturedDeferredPrompt && !deferredPrompt) {
      setDeferredPrompt(capturedDeferredPrompt);
    }

    const handleAppInstalled = () => {
      capturedDeferredPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    mediaQuery?.addEventListener?.('change', syncStandalone);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      promptSubscribers.delete(subscriber);
      mediaQuery?.removeEventListener?.('change', syncStandalone);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [deferredPrompt]);

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const activePrompt = deferredPrompt ?? capturedDeferredPrompt;
    if (!activePrompt) return 'unavailable';
    await activePrompt.prompt();
    const { outcome } = await activePrompt.userChoice;
    if (outcome === 'accepted') {
      capturedDeferredPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      return 'accepted';
    }
    return 'dismissed';
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    platform: envInfo.platform as DetectedClientPlatform,
    recommendedTarget: envInfo.recommendedTarget as MobileTargetPlatform,
    isIOS: envInfo.isIOS,
    isAndroid: envInfo.isAndroid,
    isSafariOnIOS: envInfo.isSafariOnIOS,
    isInAppBrowser: envInfo.isInAppBrowser,
    install,
  };
}
