import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import {
  isUserPremium,
  readInterstitialHistory,
  recordInterstitialShown,
  resolveAdRewardDateKey,
  shouldTriggerPeriodicInterstitial,
} from '../../lib/ads/adConfig.ts';
import { tryShowNativeInterstitialAd } from '../../lib/ads/admobBridge.ts';
import { useFocusTimer } from '../../lib/focus/focusTimer.ts';
import type { NavView } from '../layout/NavView.ts';
import { InterstitialAdModal } from './InterstitialAdModal.tsx';

interface PeriodicAdControllerProps {
  activeView: NavView;
}

export const PeriodicAdController: React.FC<PeriodicAdControllerProps> = ({ activeView }) => {
  const { data } = useAuth();
  const { paywallOpen } = useBilling();
  const focusTimer = useFocusTimer();

  const [modalOpen, setModalOpen] = useState(false);

  const sessionStartedAtRef = useRef<number>(Date.now());
  const prevViewRef = useRef<NavView>(activeView);
  const navCountRef = useRef<number>(0);

  useEffect(() => {
    if (prevViewRef.current === activeView) return;
    prevViewRef.current = activeView;

    if (!data || activeView === 'settings') return;

    navCountRef.current += 1;
    const nowMs = Date.now();
    const dateKey = resolveAdRewardDateKey(data.profile);
    const history = readInterstitialHistory(dateKey);

    const allowed = shouldTriggerPeriodicInterstitial({
      isPremium: isUserPremium(data),
      onboardingCompleted: Boolean(data.profile?.onboardingCompleted),
      navigationCount: navCountRef.current,
      sessionStartedAtMs: sessionStartedAtRef.current,
      nowMs,
      dateKey,
      focusTimerRunning: focusTimer.status === 'running',
      hasBlockingOverlay: paywallOpen || modalOpen,
      history,
    });

    if (!allowed) return;

    recordInterstitialShown(dateKey, nowMs);
    let cancelled = false;
    void tryShowNativeInterstitialAd().then((shownNatively) => {
      if (!cancelled && !shownNatively) {
        setModalOpen(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeView, data, focusTimer.status, modalOpen, paywallOpen]);

  return <InterstitialAdModal open={modalOpen} onClose={() => setModalOpen(false)} />;
};
