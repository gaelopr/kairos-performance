import React from 'react';
import { Award, X } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { findBadgeDefinition } from '../../lib/achievements/badges.ts';

interface AchievementUnlockBannerProps {
  badgeKeys: string[];
  onDismiss: () => void;
  onViewBadges?: () => void;
}

export const AchievementUnlockBanner: React.FC<AchievementUnlockBannerProps> = ({
  badgeKeys,
  onDismiss,
  onViewBadges,
}) => {
  const { language, t } = useAppPreferences();
  const at = t.physical.achievements;

  if (badgeKeys.length === 0) return null;

  const titles = badgeKeys
    .map((key) => {
      const def = findBadgeDefinition(key);
      return def ? def.titles[language] || def.titles.en : key;
    })
    .join(' · ');

  return (
    <div
      role="status"
      aria-live="polite"
      className="p-4 rounded-2xl border border-[#B45309]/40 bg-amber-50 dark:border-[#FBBF24]/45 dark:bg-[#1D1910] flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-[#FBBF24]/15 flex items-center justify-center shrink-0">
          <Award className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24]" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">{at.newlyUnlockedBanner}</div>
          <div className="font-display text-sm font-bold text-[#161615] dark:text-[#F4F4F5] truncate">{titles}</div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {onViewBadges && (
          <button
            type="button"
            onClick={onViewBadges}
            className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-[#B45309] text-white hover:bg-[#92400E] dark:bg-[#FBBF24] dark:text-[#111113] text-xs font-bold dark:hover:bg-[#F59E0B] whitespace-nowrap"
          >
            {at.viewBadges}
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B6A64] hover:text-[#161615] hover:bg-amber-100 dark:text-[#8E8E98] dark:hover:text-[#F4F4F5] dark:hover:bg-[#262115]"
          aria-label={t.physical.closeBtn}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
