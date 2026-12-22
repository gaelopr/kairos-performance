import React, { useEffect, useRef, useState } from 'react';
import { Crown, Sparkles, Timer, X } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import {
  ensureAdSenseScriptLoaded,
  getAdConfigStatus,
  INTERSTITIAL_SKIP_SECONDS,
  resolveAdSenseSlot,
} from '../../lib/ads/adConfig.ts';

interface InterstitialAdModalProps {
  open: boolean;
  onClose: () => void;
}

export const InterstitialAdModal: React.FC<InterstitialAdModalProps> = ({ open, onClose }) => {
  const { t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const adT = t.monetizationLegal.ads;

  const [secondsLeft, setSecondsLeft] = useState(INTERSTITIAL_SKIP_SECONDS);
  const insRef = useRef<HTMLModElement | null>(null);

  const adConfig = getAdConfigStatus();
  const slotId = resolveAdSenseSlot('interstitial', adConfig);
  const hasAdSense = adConfig.webAdsenseReady && Boolean(slotId);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(INTERSTITIAL_SKIP_SECONDS);

    let frameId: number | null = null;
    if (hasAdSense) {
      ensureAdSenseScriptLoaded(adConfig.adsenseClientId);
      frameId = window.requestAnimationFrame(() => {
        const insEl = insRef.current;
        if (!insEl || insEl.getAttribute('data-adsbygoogle-status')) return;
        try {
          window.adsbygoogle = window.adsbygoogle || [];
          window.adsbygoogle.push({});
        } catch {
          // Ignore adblocker push failures
        }
      });
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      window.clearInterval(timer);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [open, hasAdSense, adConfig.adsenseClientId, slotId]);

  useEffect(() => {
    if (!open || secondsLeft > 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, secondsLeft, onClose]);

  if (!open) return null;

  const canSkip = secondsLeft === 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={adT.interstitialAria}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-t-3xl sm:rounded-2xl shadow-2xl pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-0 max-h-[90dvh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
              {adT.interstitialTag}
            </div>
            <h3 className="font-display text-base font-bold text-[#161615] dark:text-ivory truncate">
              {adT.interstitialTitle}
            </h3>
          </div>

          <button
            type="button"
            disabled={!canSkip}
            onClick={onClose}
            aria-label={canSkip ? adT.close : adT.skipInSeconds.replace('{seconds}', String(secondsLeft))}
            className="min-h-[44px] px-3 py-1.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] text-xs font-mono font-semibold text-[#161615] dark:text-ivory inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {canSkip ? (
              <>
                <X className="w-4 h-4" />
                <span>{adT.continueBtn}</span>
              </>
            ) : (
              <>
                <Timer className="w-3.5 h-3.5 text-[#6F6F6A] dark:text-gray-soft" />
                <span className="tabular-nums">
                  {adT.skipInSeconds.replace('{seconds}', String(secondsLeft))}
                </span>
              </>
            )}
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy p-4 min-h-[190px] flex flex-col justify-center">
            {hasAdSense ? (
              <ins
                ref={insRef}
                key={`interstitial-${slotId}`}
                className="adsbygoogle block w-full min-h-[170px]"
                data-ad-client={adConfig.adsenseClientId}
                data-ad-slot={slotId}
                data-ad-format="auto"
                data-full-width-responsive="true"
              />
            ) : (
              <div className="text-center space-y-3 py-2">
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#161615] text-[#FDE047] dark:bg-ivory dark:text-navy">
                  <Crown className="w-5 h-5" />
                </div>
                <div className="space-y-1 max-w-sm mx-auto">
                  <div className="font-display text-sm font-bold text-[#161615] dark:text-ivory">
                    {adT.proAdFreeTitle}
                  </div>
                  <p className="text-xs text-[#6F6F6A] dark:text-gray-soft leading-relaxed">
                    {adT.proAdFreeDesc}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                openPaywall('general');
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] hover:bg-[#EFECE6] dark:border-[#27272A] dark:bg-navy dark:hover:bg-[#232329] text-xs font-semibold text-[#161615] dark:text-ivory inline-flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-deep dark:text-amber-accent" />
              <span>{adT.removeAdsPro}</span>
            </button>

            <button
              type="button"
              disabled={!canSkip}
              onClick={onClose}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25A882] text-xs font-semibold disabled:opacity-50"
            >
              {canSkip
                ? adT.continueBtn
                : adT.skipInSeconds.replace('{seconds}', String(secondsLeft))}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
