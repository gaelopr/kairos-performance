import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Gift, Loader2, Lock, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { computeDailyQuests } from '../../lib/gamification/xpAndQuests.ts';
import { EASE_ORGANIC_BREATHE, EASE_OUT_EXPO, staggerDelay } from '../../lib/motion/presets.ts';
import { todayIso } from '../../lib/utils/format.ts';
import { triggerQuickAddSheet } from '../mobile/QuickAddSheet.tsx';
import { getPlanEntitlements } from '../../lib/billing/plans.ts';
import type { NavView } from '../layout/NavView.ts';
import type { WorkspacePatch } from '../../types/domain.ts';

interface DailyQuestsCardProps {
  onNavigate?: (view: NavView) => void;
}

export const DailyQuestsCard: React.FC<DailyQuestsCardProps> = ({ onNavigate }) => {
  const { data, applyWorkspacePatch } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const dq = t.core.gamification.dailyQuests;
  const today = todayIso(timezone);
  const canUseQuickLog = getPlanEntitlements(data?.profile.planTier).quickLogAccess;

  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  const summary = useMemo(
    () => computeDailyQuests(data, today, language),
    [data, today, language]
  );

  if (!data) return null;

  const handleOpenChest = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!summary.canClaimChest || claiming) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setClaiming(true);
    setClaimError(null);
    try {
      const res = await apiRequest<{
        alreadyClaimed: boolean;
        rewardXp: number;
        grantedShield: boolean;
        workspacePatch: WorkspacePatch;
      }>('/api/gamification/claim-quest', {
        method: 'POST',
        body: JSON.stringify({ date: today }),
      });
      applyWorkspacePatch(res.workspacePatch);
      if (!res.alreadyClaimed) {
        celebrate({
          xp: res.rewardXp || 100,
          confetti: true,
          confettiPalette: 'gold',
          sound: 'chest',
          mood: 'chest',
          label: dq.chestOpenedTitle,
          sublabel: res.grantedShield ? dq.shieldAdded : dq.allQuestsDone,
          originX: rect.left + rect.width / 2,
          originY: rect.top,
        });
      }
    } catch (err: any) {
      setClaimError(err?.message || dq.openChestError);
    } finally {
      setClaiming(false);
    }
  };

  const handleQuestQuickAction = (questId: string) => {
    if (questId === 'daily_fuel') {
      if (canUseQuickLog || !onNavigate) {
        triggerQuickAddSheet('nutrition');
      } else {
        onNavigate('physical');
      }
    } else if (questId === 'daily_momentum') {
      if (canUseQuickLog || !onNavigate) {
        triggerQuickAddSheet('menu');
      } else {
        onNavigate('economic');
      }
    }
  };

  const overallPct = Math.round((summary.completedCount / summary.totalCount) * 100);

  return (
    <section
      aria-label={dq.ariaLabel}
      className="bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-2xl p-4 sm:p-5 space-y-4"
      style={{ boxShadow: 'var(--pe-card-shadow)' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {dq.title}
            </h2>
            <span className="text-xs font-mono font-semibold text-teal-deep dark:text-teal-muted tabular-nums">
              {summary.completedCount}/{summary.totalCount}
            </span>
          </div>
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft">
            {dq.subtitleTemplate.replace('{xp}', String(summary.chestRewardXp))}
          </p>
        </div>

        {/* Interactive Reward Chest CTA */}
        <motion.button
          type="button"
          disabled={!summary.canClaimChest || claiming}
          onClick={handleOpenChest}
          animate={summary.canClaimChest ? { scale: [1, 1.03, 1] } : { scale: 1 }}
          transition={
            summary.canClaimChest
              ? { duration: 1.8, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }
              : undefined
          }
          className={`min-h-[46px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all ${
            summary.chestClaimed
              ? 'bg-[#E8F5F0] text-teal-deep border border-teal-deep/30 dark:bg-[#13251E] dark:text-teal-muted dark:border-teal-muted/30'
              : summary.canClaimChest
                ? 'bg-[#D97706] text-white hover:bg-[#B45309] dark:bg-[#FBBF24] dark:text-navy dark:hover:bg-[#F59E0B] shadow-md cursor-pointer active:scale-[0.97]'
                : 'bg-[#F2F0EB] text-[#6F6F6A] border border-[#E4E2DC] dark:bg-navy dark:text-gray-soft dark:border-[#27272A]'
          }`}
        >
          {claiming ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : summary.chestClaimed ? (
            <Check className="w-4 h-4" />
          ) : summary.canClaimChest ? (
            <Gift className="w-4 h-4" />
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
          <span>
            {summary.chestClaimed
              ? dq.chestClaimed.replace('{xp}', String(summary.chestRewardXp))
              : summary.canClaimChest
                ? dq.openChest.replace('{xp}', String(summary.chestRewardXp))
                : dq.chestLocked.replace('{pct}', String(overallPct))}
          </span>
        </motion.button>
      </div>

      {claimError && (
        <div className="p-2.5 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#261F13] dark:text-[#FBBF24] text-xs">
          {claimError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {summary.quests.map((quest, idx) => {
          const canQuickTap = !quest.completed && quest.id !== 'daily_discipline';
          return (
            <motion.div
              key={quest.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.34,
                delay: staggerDelay(idx, 0.055, 3),
                ease: EASE_OUT_EXPO,
              }}
              className={`p-3.5 rounded-xl border transition-colors duration-200 flex flex-col justify-between gap-2.5 ${
                quest.completed
                  ? 'border-teal-deep/35 bg-[#E8F5F0]/55 dark:border-teal-muted/35 dark:bg-[#13251E]/60'
                  : 'border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-navy'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#161615] dark:text-ivory truncate">
                    {quest.title}
                  </div>
                  <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft mt-0.5 leading-snug">
                    {quest.subtitle}
                  </div>
                </div>
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                    quest.completed
                      ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
                      : 'border-[#D4D2CA] dark:border-[#3F3F46] text-[#6F6F6A] dark:text-gray-soft'
                  }`}
                >
                  {quest.completed ? <Check className="w-3.5 h-3.5" /> : <Sparkles className="w-3 h-3" />}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-[#6F6F6A] dark:text-gray-soft">
                    {quest.current}/{quest.target}
                  </span>
                  <div className="flex items-center gap-2">
                    {canQuickTap && (
                      <button
                        type="button"
                        onClick={() => handleQuestQuickAction(quest.id)}
                        className="font-sans font-semibold text-teal-deep dark:text-teal-muted hover:underline min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center"
                      >
                        {dq.logCta}
                      </button>
                    )}
                    <span className="font-semibold text-[#D97706] dark:text-[#FBBF24]">
                      +{quest.rewardXp} XP
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E4E2DC] dark:bg-[#27272A] overflow-hidden">
                  <div
                    className={`w-full h-full rounded-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                      quest.completed ? 'bg-teal-deep dark:bg-teal-muted' : 'bg-[#D97706] dark:bg-[#FBBF24]'
                    }`}
                    style={{ transform: `scaleX(${Math.max(0, Math.min(100, quest.percent)) / 100})` }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
