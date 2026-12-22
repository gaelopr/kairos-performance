import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Crown, Flame, Palette, ShieldCheck, Snowflake, Sparkles, Swords, Trophy, X } from 'lucide-react';
import { EASE_OUT_EXPO, staggerDelay } from '../../lib/motion/presets.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { HOME_TABS_COPY } from '../../lib/dashboard/homeTabs.ts';
import { formatCountdown, useFocusTimer } from '../../lib/focus/focusTimer.ts';
import { getAvailableShopPoints } from '../../lib/gamification/kairoShop.ts';
import { playCelebrationSound, triggerHapticFeedback } from '../../lib/gamification/soundAndHaptics.ts';
import { normalizeGamificationState } from '../../lib/gamification/xpAndQuests.ts';
import { shiftIsoDay } from '../../lib/retention/streak.ts';
import { todayIso } from '../../lib/utils/format.ts';
import {
  KairoMascot,
  type KairoMood,
  type KairoReactionKind,
} from '../gamification/KairoMascot.tsx';
import { StreakCounterEffect } from './StreakCounterEffect.tsx';
import type { IncomingNudgeItem, StreakSummary } from '../../types/domain.ts';

interface StreakHeaderProps {
  streak: StreakSummary;
  incomingNudges?: IncomingNudgeItem[];
  onAckNudges?: () => void;
}

function getLocalHourInTimezone(timezone?: string): number {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: timezone || undefined,
    }).format(new Date());
    const parsed = Number.parseInt(formatted, 10);
    return Number.isFinite(parsed) ? parsed % 24 : new Date().getHours();
  } catch {
    return new Date().getHours();
  }
}

export const StreakHeader: React.FC<StreakHeaderProps> = ({
  streak,
  incomingNudges = [],
  onAckNudges,
}) => {
  const { data } = useAuth();
  const { accessibility, language, timezone, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { xpSummary, soundEnabled, hapticsEnabled, mascotPulse, celebrate } = useConfetti();
  const focusTimer = useFocusTimer();
  const [freezeOpen, setFreezeOpen] = useState(false);
  const [tapTipIndex, setTapTipIndex] = useState(0);
  const [acceptingDuel, setAcceptingDuel] = useState(false);
  const [duelToast, setDuelToast] = useState<string | null>(null);
  const [tapState, setTapState] = useState<{
    key: number;
    mood: KairoMood;
    caption: string;
  } | null>(null);
  const [localReaction, setLocalReaction] = useState<{
    key: number;
    kind: KairoReactionKind;
  }>({ key: 0, kind: 'xp' });
  const tapTimerRef = useRef<number | null>(null);
  const prevFocusStatusRef = useRef(focusTimer.status);
  const prevLockedRef = useRef(streak.todayGoalsCompleted >= 2);
  const lastPulseIdRef = useRef<number | null>(null);

  const sh = t.core.retention.streakHeader;
  const kairoCopy = HOME_TABS_COPY[language] || HOME_TABS_COPY.en;
  const shopCopy = t.core.gamification.shop;
  const levelPrefix = t.core.shell.levelPrefix;
  const isPro = data?.profile.planTier === 'pro';

  const today = todayIso(timezone);
  const lockedToday = streak.todayGoalsCompleted >= 2;
  const remainingForToday = Math.max(0, 2 - streak.todayGoalsCompleted);
  const gamification = normalizeGamificationState(data?.preferences?.gamificationState);
  const availableShopPoints = getAvailableShopPoints(xpSummary.totalXp, gamification);
  const totalFreezeCount = (streak.freezeAvailableThisWeek ? 1 : 0) + gamification.extraFreezeShields;

  const localHour = getLocalHourInTimezone(timezone);
  const isNightWindDown = localHour >= 22 || localHour < 5;

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  useEffect(() => {
    if (mascotPulse && mascotPulse.id !== lastPulseIdRef.current) {
      lastPulseIdRef.current = mascotPulse.id;
      setLocalReaction((prev) => ({ key: prev.key + 1, kind: mascotPulse.reaction }));
    }
  }, [mascotPulse]);

  useEffect(() => {
    if (focusTimer.status === 'running' && prevFocusStatusRef.current !== 'running') {
      setLocalReaction((prev) => ({ key: prev.key + 1, kind: 'focus' }));
    }
    prevFocusStatusRef.current = focusTimer.status;
  }, [focusTimer.status]);

  useEffect(() => {
    if (lockedToday && !prevLockedRef.current) {
      setLocalReaction((prev) => ({ key: prev.key + 1, kind: 'streak' }));
    }
    prevLockedRef.current = lockedToday;
  }, [lockedToday]);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  const baselineCompanion = useMemo<{ mood: KairoMood; statusLabel: string }>(() => {
    if (focusTimer.status === 'running') {
      return {
        mood: 'focus',
        statusLabel: `${sh.mascotMoodFocus} · ${formatCountdown(focusTimer.remainingSeconds)}`,
      };
    }
    if (streak.todayGoalsCompleted >= 3 || (lockedToday && streak.currentStreak >= 14)) {
      return { mood: 'crown', statusLabel: sh.mascotMoodCrown };
    }
    if (lockedToday) {
      return { mood: 'fire', statusLabel: sh.mascotMoodFire };
    }
    if (streak.freezeUsedOn === today || freezeOpen) {
      return { mood: 'shield', statusLabel: sh.mascotMoodShield };
    }
    if (isNightWindDown) {
      return { mood: 'sleepy', statusLabel: sh.mascotMoodSleepy };
    }
    return { mood: 'happy', statusLabel: sh.mascotMoodHappy };
  }, [
    focusTimer.remainingSeconds,
    focusTimer.status,
    freezeOpen,
    isNightWindDown,
    lockedToday,
    sh.mascotMoodCrown,
    sh.mascotMoodFire,
    sh.mascotMoodFocus,
    sh.mascotMoodHappy,
    sh.mascotMoodShield,
    sh.mascotMoodSleepy,
    streak.currentStreak,
    streak.freezeUsedOn,
    streak.todayGoalsCompleted,
    today,
  ]);

  const activeCompanionMood: KairoMood = tapState
    ? tapState.mood
    : mascotPulse
      ? mascotPulse.mood
      : baselineCompanion.mood;

  const activeCompanionLabel: string = tapState
    ? tapState.caption
    : mascotPulse
      ? mascotPulse.label || sh.mascotMoodExcited
      : baselineCompanion.statusLabel;

  const contextualTip = useMemo(() => {
    const tips = kairoCopy.kairoDailyTips;
    if (tapState) {
      return tips.tapCycle[tapTipIndex % tips.tapCycle.length] ?? tips.morning;
    }
    if (focusTimer.status === 'running') return tips.focusing;
    if (lockedToday) return tips.locked;
    if (streak.todayGoalsCompleted === 1) return tips.almostLocked;
    if (isNightWindDown) return tips.night;
    return tips.morning;
  }, [
    focusTimer.status,
    isNightWindDown,
    kairoCopy.kairoDailyTips,
    lockedToday,
    streak.todayGoalsCompleted,
    tapState,
    tapTipIndex,
  ]);

  const handleMascotTap = () => {
    const nextMood: KairoMood =
      focusTimer.status === 'running'
        ? 'focus'
        : streak.todayGoalsCompleted >= 3
          ? 'crown'
          : 'excited';
    const nextTip =
      kairoCopy.kairoDailyTips.tapCycle[
        (tapTipIndex + 1) % kairoCopy.kairoDailyTips.tapCycle.length
      ] ?? sh.mascotTapCheer;
    const nextCaption =
      focusTimer.status === 'running'
        ? `${sh.mascotMoodFocus} · ${formatCountdown(focusTimer.remainingSeconds)}`
        : nextTip;

    setTapTipIndex((idx) => idx + 1);
    setLocalReaction((prev) => ({ key: prev.key + 1, kind: 'tap' }));
    setTapState((prev) => ({
      key: (prev?.key ?? 0) + 1,
      mood: nextMood,
      caption: nextCaption,
    }));
    playCelebrationSound('xp', soundEnabled);
    triggerHapticFeedback('xp', hapticsEnabled && !reducedMotion);

    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      setTapState(null);
    }, 3200);
  };

  const firstNudge = incomingNudges[0];
  const isDuelNudge = Boolean(firstNudge?.message.startsWith(kairoCopy.duel.prefixTag));
  const cleanNudgeMessage = firstNudge
    ? isDuelNudge
      ? firstNudge.message.slice(kairoCopy.duel.prefixTag.length).trim()
      : firstNudge.message
    : '';

  const handleAcceptDuel = async () => {
    if (!firstNudge || acceptingDuel) return;
    setAcceptingDuel(true);
    try {
      await apiRequest('/api/social/nudge', {
        method: 'POST',
        body: JSON.stringify({
          toUserId: firstNudge.fromUserId,
          message: `${kairoCopy.duel.prefixTag} ${kairoCopy.duel.duelAcceptedToast}`,
        }),
      });
      celebrate({
        xp: 15,
        mood: 'fire',
        sound: 'goal',
        label: kairoCopy.duel.duelAcceptedToast,
      });
      setDuelToast(kairoCopy.duel.duelAcceptedToast);
      window.setTimeout(() => setDuelToast(null), 3200);
      onAckNudges?.();
    } catch {
      onAckNudges?.();
    } finally {
      setAcceptingDuel(false);
    }
  };

  const weekStrip = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const iso = shiftIsoDay(today, idx - 6);
      const isFrozen = streak.freezeUsedOn === iso;
      const isToday = iso === today;
      const isActive =
        (isToday && lockedToday) ||
        (!isToday &&
          !isFrozen &&
          streak.currentStreak > 0 &&
          streak.lastActiveDate !== null &&
          iso <= streak.lastActiveDate &&
          iso >= shiftIsoDay(streak.lastActiveDate, -(streak.currentStreak - 1)));

      const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
      const label = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(language || 'en', {
        weekday: 'narrow',
        timeZone: 'UTC',
      });
      return { iso, label, isFrozen, isActive, isToday };
    });
  }, [language, lockedToday, streak.currentStreak, streak.freezeUsedOn, streak.lastActiveDate, today]);

  const goalItems = [
    {
      id: 'nutrition',
      label: sh.nutrition,
      done: streak.todayNutritionDone,
    },
    {
      id: 'workout',
      label: sh.workout,
      done: streak.todayWorkoutDone,
    },
    {
      id: 'tasks',
      label: sh.tasks,
      done: streak.todayTasksDone,
    },
  ];

  return (
    <div className="space-y-3">
      {firstNudge && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-teal-deep/10 dark:bg-teal-muted/10 border border-teal-deep/30 dark:border-teal-muted/30">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            {isDuelNudge ? (
              <Swords className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5 sm:mt-0" />
            )}
            <div className="min-w-0 text-xs sm:text-sm text-[#161615] dark:text-ivory">
              <span className="font-semibold">
                {firstNudge.fromName} (@{firstNudge.fromUsername})
              </span>
              {isDuelNudge && (
                <span className="ml-1.5 text-[11px] font-semibold text-teal-deep dark:text-teal-muted">
                  · {kairoCopy.duel.incomingLabel}
                </span>
              )}
              <span className="text-[#6F6F6A] dark:text-[#A1A1AA]"> · </span>
              <span>“{cleanNudgeMessage || kairoCopy.duel.incomingLabel}”</span>
              {incomingNudges.length > 1 && (
                <span className="text-xs text-[#6F6F6A] dark:text-[#A1A1AA] ml-1.5 tabular-nums">
                  (+{incomingNudges.length - 1} {sh.more})
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isDuelNudge && (
              <button
                type="button"
                disabled={acceptingDuel}
                onClick={() => void handleAcceptDuel()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold shrink-0 whitespace-nowrap disabled:opacity-60"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>{kairoCopy.duel.acceptDuelBtn}</span>
              </button>
            )}
            {onAckNudges && (
              <button
                type="button"
                onClick={onAckNudges}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg bg-teal-deep text-white dark:bg-teal-muted dark:text-navy text-xs font-semibold shrink-0 whitespace-nowrap"
              >
                <span>{sh.thanksCta}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {duelToast && (
        <div className="px-4 py-2.5 rounded-xl bg-teal-deep/10 dark:bg-teal-muted/10 border border-teal-deep/30 dark:border-teal-muted/30 text-xs font-semibold text-teal-deep dark:text-teal-muted flex items-center gap-2">
          <Swords className="w-3.5 h-3.5 shrink-0" />
          <span>{duelToast}</span>
        </div>
      )}

      <div
        className="relative overflow-hidden bg-[var(--pe-surface)] border border-[var(--pe-border)] backdrop-blur-xs rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 space-y-3 transition-colors duration-200"
        style={{ boxShadow: 'var(--pe-card-shadow)' }}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Interactive Reactive Kairo + Streak Counter + Freeze Shield */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleMascotTap}
                aria-label={`${sh.mascotAria}: ${activeCompanionLabel}`}
                title={activeCompanionLabel}
                className="min-h-[56px] min-w-[56px] rounded-2xl p-0.5 flex items-center justify-center transition-transform duration-150 hover:scale-[1.04] active:scale-[0.95] cursor-pointer"
              >
                <KairoMascot
                  mood={activeCompanionMood}
                  size="lg"
                  reaction={localReaction.kind}
                  reactionKey={localReaction.key}
                />
              </button>
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <StreakCounterEffect
                    value={streak.currentStreak}
                    lockedToday={lockedToday}
                    reducedMotion={reducedMotion}
                    pulseKey={localReaction.kind === 'streak' ? localReaction.key : 0}
                  />
                  <span className="text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
                    {streak.currentStreak === 1 ? sh.dayStreakSingular : sh.dayStreakPlural}
                  </span>
                </div>
                <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums flex items-center gap-1.5 whitespace-nowrap">
                  <span>
                    {sh.bestLabel} {streak.longestStreak}d
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`truncate max-w-[165px] transition-colors duration-150 ${
                      activeCompanionMood === 'focus'
                        ? 'text-[#2563EB] dark:text-[#60A5FA] font-medium'
                        : activeCompanionMood === 'fire' ||
                            activeCompanionMood === 'crown' ||
                            activeCompanionMood === 'excited'
                          ? 'text-teal-deep dark:text-teal-muted font-medium'
                          : activeCompanionMood === 'shield'
                            ? 'text-[#0284C7] dark:text-[#38BDF8] font-medium'
                            : ''
                    }`}
                  >
                    {activeCompanionLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="h-8 w-px bg-[#E4E2DC] dark:bg-[#27272A] hidden sm:block" />

            {/* Interactive Freeze Shield Button */}
            <button
              type="button"
              onClick={() => {
                const next = !freezeOpen;
                setFreezeOpen(next);
                setLocalReaction((prev) => ({ key: prev.key + 1, kind: 'xp' }));
                if (next) playCelebrationSound('freeze', soundEnabled);
              }}
              aria-expanded={freezeOpen}
              className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-left flex items-center gap-2 transition-colors ${
                freezeOpen
                  ? 'border-[#0284C7]/45 bg-[#F0F9FF] dark:border-[#38BDF8]/35 dark:bg-[#0C2131]'
                  : 'border-transparent hover:bg-[var(--pe-inset)] hover:border-[var(--pe-border)]'
              }`}
            >
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  totalFreezeCount > 0
                    ? 'text-[#0284C7] dark:text-[#38BDF8]'
                    : 'text-[#6F6F6A] dark:text-gray-soft'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#161615] dark:text-ivory flex items-center gap-1.5 whitespace-nowrap">
                  <span>
                    {totalFreezeCount} {totalFreezeCount === 1 ? sh.shieldSingular : sh.shieldPlural}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#6F6F6A] transition-transform ${
                      freezeOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>
                <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums whitespace-nowrap">
                  {streak.freezeAvailableThisWeek
                    ? sh.autoProtection
                    : `${sh.usedOn} ${streak.freezeUsedOn ?? ''}`}
                </div>
              </div>
            </button>

            {/* Interactive Kairo Customization Shop Trigger */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('kairos:open-kairo-shop'))}
              className="min-h-[44px] px-2.5 py-1.5 rounded-xl border border-transparent hover:bg-[var(--pe-inset)] hover:border-[var(--pe-border)] text-left flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Palette className="w-4 h-4 shrink-0 text-teal-deep dark:text-teal-muted" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#161615] dark:text-ivory whitespace-nowrap">
                  {shopCopy.openShopBtn}
                </div>
                <div className="font-mono text-[11px] font-medium text-teal-deep dark:text-teal-muted tabular-nums whitespace-nowrap">
                  {availableShopPoints.toLocaleString()} pts
                </div>
              </div>
            </button>

            <div className="h-8 w-px bg-[#E4E2DC] dark:bg-[#27272A] hidden md:block" />

            {/* Live Level & XP Bar */}
            <div className="min-w-[165px] flex-1 sm:flex-initial">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#161615] dark:text-ivory inline-flex items-center gap-1 whitespace-nowrap">
                  <Trophy className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
                  <span>
                    {levelPrefix} {xpSummary.level} · {xpSummary.levelTitle}
                  </span>
                </span>
                <span className="font-mono text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums inline-flex items-center gap-1.5">
                  {isPro ? (
                    <span className="text-teal-deep dark:text-teal-muted font-semibold">
                      +25% XP
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openPaywall('pro_boost')}
                      className="min-h-[44px] sm:min-h-[36px] px-2 sm:px-1.5 text-[#B45309] dark:text-[#FBBF24] hover:underline font-semibold inline-flex items-center gap-0.5"
                    >
                      <Crown className="w-3 h-3" />
                      <span>+25%</span>
                    </button>
                  )}
                  <span>
                    {xpSummary.currentLevelXp}/{xpSummary.nextLevelXp} XP
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#ECEAE4] dark:bg-[#27272A] overflow-hidden relative">
                <div
                  className="relative w-full h-full rounded-full bg-gradient-to-r from-[#0D7A5F] via-[#149B76] to-[#2CC295] origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform overflow-hidden"
                  style={{ transform: `scaleX(${Math.max(0, Math.min(100, xpSummary.progressPct)) / 100})` }}
                >
                  {!reducedMotion && localReaction.key > 0 && xpSummary.progressPct > 6 && (
                    <motion.span
                      key={`xp_sweep_${localReaction.key}`}
                      aria-hidden="true"
                      initial={{ x: '-120%', opacity: 0.9 }}
                      animate={{ x: '220%', opacity: 0 }}
                      transition={{ duration: 0.72, ease: EASE_OUT_EXPO }}
                      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 2-of-3 Daily Streak Lock */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E4E2DC] dark:border-[#27272A]">
            <div className="text-xs text-[#6F6F6A] dark:text-gray-soft tabular-nums whitespace-nowrap">
              {lockedToday ? (
                <span className="font-semibold text-teal-deep dark:text-teal-muted">
                  {sh.streakLocked} ({streak.todayGoalsCompleted}/3)
                </span>
              ) : (
                <span>
                  {sh.todayProgressLeft
                    .replace('{done}', String(streak.todayGoalsCompleted))
                    .replace('{left}', String(remainingForToday))}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs">
              {goalItems.map((item) => (
                <div
                  key={item.id}
                  className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
                    item.done
                      ? 'text-teal-deep dark:text-teal-muted'
                      : 'text-[#6F6F6A] dark:text-gray-soft'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border ${
                      item.done
                        ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
                        : 'border-[#C9C6BE] dark:border-[#3F3F46]'
                    }`}
                  >
                    {item.done && <Check className="w-3 h-3" />}
                  </span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Kairo Daily Speech Bubble */}
        <button
          type="button"
          onClick={handleMascotTap}
          className="relative z-10 w-full px-3 py-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] hover:border-teal-deep/40 dark:hover:border-teal-muted/40 flex items-center justify-between gap-2 text-left transition-colors"
        >
          <span className="text-[11px] sm:text-xs text-[var(--pe-text-secondary)] truncate">
            <span className="font-semibold text-teal-deep dark:text-teal-muted mr-1.5">Kairo:</span>
            {contextualTip}
          </span>
          <Sparkles className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0 opacity-75" />
        </button>

        {/* Expandable Streak Freeze & 7-Day Shield Strip */}
        <AnimatePresence initial={false}>
          {freezeOpen && (
            <motion.div
              key="freeze-drawer"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: reducedMotion ? 0.08 : 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 max-w-md">
                <div className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] inline-flex items-center gap-1.5">
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>{sh.freezeActiveTitle}</span>
                </div>
                <p className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                  {sh.freezeActiveDesc
                    .replace('{extra}', String(gamification.extraFreezeShields))
                    .replace('{max}', String(isPro ? 5 : 3))}
                </p>
                {!isPro && (
                  <button
                    type="button"
                    onClick={() => openPaywall('pro_boost')}
                    className="min-h-[44px] sm:min-h-0 px-1 sm:px-0 text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24] hover:underline inline-flex items-center gap-1"
                  >
                    <Crown className="w-3 h-3" />
                    <span>{sh.expandShieldsPro}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-7 sm:flex items-center gap-1.5 w-full sm:w-auto">
                {weekStrip.map((day, idx) => (
                  <motion.div
                    key={day.iso}
                    title={day.iso}
                    initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.24,
                      delay: staggerDelay(idx, 0.035, 7),
                      ease: EASE_OUT_EXPO,
                    }}
                    className={`min-w-0 sm:w-9 h-11 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                      day.isFrozen
                        ? 'border-[#0284C7] bg-[#E0F2FE] text-[#0369A1] dark:border-[#38BDF8]/60 dark:bg-[#0C2131] dark:text-[#38BDF8]'
                        : day.isActive
                          ? 'border-amber-500/50 bg-amber-50 text-amber-600 dark:border-amber-400/50 dark:bg-amber-950/30 dark:text-amber-400'
                          : day.isToday
                            ? 'border-[#161615] bg-[#F2F0EB] text-[#161615] dark:border-ivory dark:bg-[#27272A] dark:text-ivory'
                            : 'border-[#E4E2DC] bg-[#F8F7F4] text-gray-soft dark:border-[#27272A] dark:bg-navy'
                    }`}
                  >
                    <span>{day.label}</span>
                    {day.isFrozen ? (
                      <Snowflake className="w-3.5 h-3.5" />
                    ) : day.isActive ? (
                      <Flame className="w-3.5 h-3.5" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-40" />
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
