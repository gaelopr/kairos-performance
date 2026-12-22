import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle2, Crown, Loader2, PlayCircle, Sparkles, X } from 'lucide-react';
import { DURATION, EASE_OUT_EXPO } from '../../lib/motion/presets.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  AD_REWARD_XP,
  type AdPlacement,
  ensureAdSenseScriptLoaded,
  getAdConfigStatus,
  REWARDED_AD_DURATION_SECONDS,
} from '../../lib/ads/adConfig.ts';
import { tryShowNativeRewardedAd } from '../../lib/ads/admobBridge.ts';
import type { WorkspacePatch } from '../../types/domain.ts';

export type { AdPlacement };

interface RewardedAdModalProps {
  open: boolean;
  placement: AdPlacement;
  rewardType?: 'xp' | 'ai_scan';
  onUnlocked?: () => void;
  onClose: () => void;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  open,
  placement,
  rewardType = 'xp',
  onUnlocked,
  onClose,
}) => {
  const { applyWorkspacePatch } = useAuth();
  const { t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { celebrate } = useConfetti();
  const adT = t.monetizationLegal.ads;

  const [secondsLeft, setSecondsLeft] = useState(REWARDED_AD_DURATION_SECONDS);
  const [claiming, setClaiming] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const insRef = useRef<HTMLModElement | null>(null);

  const adConfig = getAdConfigStatus();
  const slotId = adConfig.adsenseSlotNative || adConfig.adsenseSlotBanner;
  const hasAdSense = adConfig.webAdsenseReady && Boolean(slotId);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(REWARDED_AD_DURATION_SECONDS);
    setClaiming(false);
    setClaimed(false);
    setError(null);

    let cancelled = false;
    void tryShowNativeRewardedAd().then((completedNatively) => {
      if (!cancelled && completedNatively) {
        setSecondsLeft(0);
      }
    });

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
      cancelled = true;
      window.clearInterval(timer);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [open, hasAdSense, adConfig.adsenseClientId, placement, slotId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !claiming) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, claiming, onClose]);

  if (!open) return null;

  const progressPct = Math.round(
    ((REWARDED_AD_DURATION_SECONDS - secondsLeft) / REWARDED_AD_DURATION_SECONDS) * 100
  );
  const canClaim = secondsLeft === 0 && !claiming && !claimed;

  const handleClaim = async () => {
    if (!canClaim) return;
    setClaiming(true);
    setError(null);
    try {
      const res = await apiRequest<{
        rewardXp: number;
        rewardType?: 'xp' | 'ai_scan';
        remainingToday: number;
        dailyLimit: number;
        aiScanRemainingToUnlock?: number;
        workspacePatch: WorkspacePatch;
      }>('/api/ads/reward', {
        method: 'POST',
        body: JSON.stringify({
          placement,
          watchedSeconds: REWARDED_AD_DURATION_SECONDS,
          rewardType,
        }),
      });
      applyWorkspacePatch(res.workspacePatch);
      setClaimed(true);
      const isScanReward = rewardType === 'ai_scan';
      celebrate({
        xp: res.rewardXp || AD_REWARD_XP,
        confetti: true,
        confettiPalette: 'gold',
        sound: 'xp',
        mood: 'happy',
        label: isScanReward
          ? adT.aiScanUnlockedLabel
          : adT.xpEarnedLabel.replace('{xp}', String(res.rewardXp)),
        sublabel: isScanReward
          ? adT.aiScanUnlockedSublabel
              .replace('{xp}', String(res.rewardXp || AD_REWARD_XP))
              .replace('{remaining}', String(res.aiScanRemainingToUnlock ?? 0))
          : adT.rewardsLeftSublabel.replace('{remaining}', String(res.remainingToday)),
      });
      onUnlocked?.();
      onClose();
    } catch (err: any) {
      setError(err?.message || adT.claimError);
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={adT.modalAria}
      onClick={(e) => {
        if (e.target === e.currentTarget && !claiming) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90dvh] pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-0 overflow-y-auto">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#E4E2DC] dark:bg-[#3F3F46]" />
        </div>

        <div className="px-5 py-4 border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-teal-deep/10 dark:bg-teal-muted/15 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-teal-deep dark:text-teal-muted" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
                {adT.modalTag}
              </div>
              <h3 className="font-display text-base font-bold text-[#161615] dark:text-ivory truncate">
                {(rewardType === 'ai_scan' ? adT.aiScanModalTitle : adT.modalTitle).replace('{xp}', String(AD_REWARD_XP))}
              </h3>
            </div>
          </div>

          <button
            type="button"
            disabled={claiming}
            onClick={onClose}
            aria-label={adT.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6F6F6A] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#202024] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Timer bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums">
              <span className="text-[#6F6F6A] dark:text-gray-soft">
                {secondsLeft > 0
                  ? adT.unlockingIn.replace('{seconds}', String(secondsLeft))
                  : adT.rewardReady}
              </span>
              <span className="font-semibold text-teal-deep dark:text-teal-muted">
                {progressPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#ECEAE4] dark:bg-[#27272A] overflow-hidden">
              <motion.div
                className="w-full h-full rounded-full bg-teal-deep dark:bg-teal-muted origin-left"
                initial={false}
                animate={{ scaleX: Math.max(0, Math.min(100, progressPct)) / 100 }}
                transition={{ duration: DURATION.scene, ease: EASE_OUT_EXPO }}
              />
            </div>
          </div>

          {/* Ad Placement Container */}
          <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy p-4 min-h-[160px] flex flex-col justify-center">
            {hasAdSense ? (
              <ins
                ref={insRef}
                key={`modal-${placement}-${slotId}`}
                className="adsbygoogle block w-full min-h-[140px]"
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
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openPaywall('general');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E2DC] bg-white text-xs font-semibold text-[#161615] hover:bg-[#EFECE6] dark:border-[#27272A] dark:bg-[#18181B] dark:text-ivory dark:hover:bg-[#27272A]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
                  <span>{adT.startTrialBtn}</span>
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="p-2.5 rounded-xl border border-red-300 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 text-xs">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={claiming}
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] text-xs font-semibold text-[#6F6F6A] dark:text-gray-soft hover:text-[#161615] dark:hover:text-ivory"
            >
              {adT.cancel}
            </button>
            <button
              type="button"
              disabled={!canClaim}
              onClick={handleClaim}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25A882] text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {claiming ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : secondsLeft === 0 ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <PlayCircle className="w-4 h-4" />
              )}
              <span>
                {secondsLeft > 0
                  ? adT.waitSeconds.replace('{seconds}', String(secondsLeft))
                  : (rewardType === 'ai_scan' ? adT.claimAiScanBtn : adT.claimXpBtn).replace('{xp}', String(AD_REWARD_XP))}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
