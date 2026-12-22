import React, { useEffect, useRef, useState } from 'react';
import { Award, Crown, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import {
  AD_REWARD_XP,
  type AdPlacement,
  ensureAdSenseScriptLoaded,
  getAdConfigStatus,
  getDailyAdRewardProgress,
  isUserPremium,
  resolveAdRewardDateKey,
  resolveAdSenseSlot,
} from '../../lib/ads/adConfig.ts';
import { RewardedAdModal } from './RewardedAdModal.tsx';

interface AdBannerSlotProps {
  placement: AdPlacement;
  slotId?: string;
  format?: 'auto' | 'horizontal' | 'rectangle';
  compact?: boolean;
  className?: string;
}

export const AdBannerSlot: React.FC<AdBannerSlotProps> = ({
  placement,
  slotId: overrideSlotId,
  format,
  compact = false,
  className = '',
}) => {
  const { data } = useAuth();
  const { t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const adT = t.monetizationLegal.ads;

  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const insRef = useRef<HTMLModElement | null>(null);

  const isPremium = isUserPremium(data);
  const adConfig = getAdConfigStatus();
  const slotId = resolveAdSenseSlot(placement, adConfig, overrideSlotId);
  const hasAdSense = adConfig.webAdsenseReady && Boolean(slotId);

  useEffect(() => {
    if (!data || isPremium || !hasAdSense) return;
    ensureAdSenseScriptLoaded(adConfig.adsenseClientId);

    const frameId = window.requestAnimationFrame(() => {
      const insEl = insRef.current;
      if (!insEl || insEl.getAttribute('data-adsbygoogle-status')) return;
      try {
        window.adsbygoogle = window.adsbygoogle || [];
        window.adsbygoogle.push({});
      } catch {
        // Adblockers or restricted environments can reject push silently
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [data, isPremium, hasAdSense, adConfig.adsenseClientId, placement, slotId]);

  if (!data || isPremium) {
    return null;
  }

  const adDayKey = resolveAdRewardDateKey(data.profile);
  const quota = getDailyAdRewardProgress(data.preferences?.gamificationState, adDayKey);

  return (
    <>
      <aside
        aria-label={adT.ariaPlacement}
        className={`rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-white/95 dark:bg-[#18181B]/95 ${
          compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
        } space-y-3 ${className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#6F6F6A] dark:text-gray-soft">
            <span className="font-semibold text-[#161615] dark:text-ivory">
              {adT.sponsored}
            </span>
            <span aria-hidden="true">·</span>
            <span>{adT.freeTierSupported}</span>
          </div>

          <button
            type="button"
            onClick={() => openPaywall('general')}
            className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold text-[#B45309] dark:text-[#FBBF24] hover:bg-amber-50 dark:hover:bg-[#261F13] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Crown className="w-3.5 h-3.5 shrink-0" />
            <span>{adT.removeAdsPro}</span>
          </button>
        </div>

        {hasAdSense ? (
          <div className="rounded-xl overflow-hidden bg-[#F8F7F4] dark:bg-navy border border-[#E4E2DC] dark:border-[#27272A] min-h-[90px] flex items-center justify-center">
            <ins
              ref={insRef}
              key={`${placement}-${slotId}`}
              className="adsbygoogle block w-full min-h-[90px]"
              data-ad-client={adConfig.adsenseClientId}
              data-ad-slot={slotId}
              data-ad-format={format ?? (compact ? 'horizontal' : 'auto')}
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div className="rounded-xl bg-[#F8F7F4] dark:bg-navy border border-[#E4E2DC] dark:border-[#27272A] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs sm:text-sm font-semibold text-[#161615] dark:text-ivory flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
                <span>{adT.boostBannerTitle}</span>
              </div>
              <p className="text-xs text-[#6F6F6A] dark:text-gray-soft">
                {adT.boostBannerDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {quota.remainingToday > 0 && (
                <button
                  type="button"
                  onClick={() => setRewardModalOpen(true)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25A882] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Award className="w-4 h-4 shrink-0" />
                  <span>
                    {adT.watchAdBtn
                      .replace('{xp}', String(AD_REWARD_XP))
                      .replace('{remaining}', String(quota.remainingToday))
                      .replace('{limit}', String(quota.limit))}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => openPaywall('general')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#EFECE6] dark:border-[#27272A] dark:bg-[#18181B] dark:text-ivory dark:hover:bg-[#27272A] text-xs font-semibold whitespace-nowrap"
              >
                {adT.tryProBtn}
              </button>
            </div>
          </div>
        )}

        {hasAdSense && quota.remainingToday > 0 && (
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums">
              {adT.dailyRewardsLeft
                .replace('{remaining}', String(quota.remainingToday))
                .replace('{limit}', String(quota.limit))}
            </span>
            <button
              type="button"
              onClick={() => setRewardModalOpen(true)}
              className="min-h-[44px] sm:min-h-[36px] px-3 py-1 rounded-lg bg-[#E8F5F0] text-teal-deep dark:bg-[#13251E] dark:text-teal-muted text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Award className="w-3.5 h-3.5" />
              <span>{adT.freeXpShort.replace('{xp}', String(AD_REWARD_XP))}</span>
            </button>
          </div>
        )}
      </aside>

      <RewardedAdModal
        open={rewardModalOpen}
        placement={placement}
        onClose={() => setRewardModalOpen(false)}
      />
    </>
  );
};

export const AdSenseBanner = AdBannerSlot;
