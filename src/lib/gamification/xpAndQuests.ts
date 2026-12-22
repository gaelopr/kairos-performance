import type { AppLanguage, BootstrapPayload, GamificationState } from '../../types/domain.ts';
import { PRO_XP_MULTIPLIER } from '../billing/plans.ts';
import { getCoreTranslations } from '../i18n/bundles/core.ts';
import { isActualMealEntry } from '../retention/streak.ts';
import { normalizeKairoShopState } from './kairoShop.ts';

export const DEFAULT_GAMIFICATION_STATE: GamificationState = {
  soundEnabled: true,
  hapticsEnabled: true,
  bonusXp: 0,
  claimedQuestDates: [],
  extraFreezeShields: 0,
};

export interface XpSummary {
  totalXp: number;
  proBonusXp: number;
  xpMultiplier: number;
  level: number;
  levelTitle: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
}

export interface DailyQuestItem {
  id: string;
  pillar: 'physical' | 'mental' | 'economic' | 'habits';
  title: string;
  subtitle: string;
  current: number;
  target: number;
  percent: number;
  completed: boolean;
  rewardXp: number;
}

export interface DailyQuestsSummary {
  date: string;
  quests: DailyQuestItem[];
  completedCount: number;
  totalCount: number;
  allCompleted: boolean;
  chestClaimed: boolean;
  canClaimChest: boolean;
  chestRewardXp: number;
}

export function normalizeGamificationState(raw?: Partial<GamificationState> | null): GamificationState {
  const adRewardsRaw = raw?.adRewards;
  const adRewards =
    adRewardsRaw && typeof adRewardsRaw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(adRewardsRaw.date)
      ? {
          date: adRewardsRaw.date,
          count: Math.max(0, Math.min(20, Number(adRewardsRaw.count ?? 0) || 0)),
          ...(typeof adRewardsRaw.lastClaimedAt === 'string'
            ? { lastClaimedAt: adRewardsRaw.lastClaimedAt }
            : {}),
        }
      : undefined;

  const aiScanRaw = raw?.aiScanUnlocks;
  const grantedClamped = Math.max(0, Math.min(10, Math.floor(Number(aiScanRaw?.granted ?? 0) || 0)));
  const usedClamped = Math.max(0, Math.min(grantedClamped, Math.floor(Number(aiScanRaw?.used ?? 0) || 0)));
  const aiScanUnlocks =
    aiScanRaw && typeof aiScanRaw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(aiScanRaw.date)
      ? {
          date: aiScanRaw.date,
          granted: grantedClamped,
          used: usedClamped,
        }
      : undefined;

  const kairoShop = raw?.kairoShop ? normalizeKairoShopState(raw.kairoShop) : undefined;

  return {
    soundEnabled: raw?.soundEnabled ?? true,
    hapticsEnabled: raw?.hapticsEnabled ?? true,
    bonusXp: Math.max(0, Number(raw?.bonusXp ?? 0) || 0),
    claimedQuestDates: Array.isArray(raw?.claimedQuestDates)
      ? raw.claimedQuestDates.filter((d): d is string => typeof d === 'string')
      : [],
    extraFreezeShields: Math.max(0, Math.min(5, Number(raw?.extraFreezeShields ?? 0) || 0)),
    ...(adRewards ? { adRewards } : {}),
    ...(aiScanUnlocks ? { aiScanUnlocks } : {}),
    ...(kairoShop ? { kairoShop } : {}),
  };
}

export function xpRequiredForLevel(level: number): number {
  return 100 + Math.max(0, level - 1) * 45;
}

export function getLevelTitle(level: number, language: AppLanguage): string {
  const titles = getCoreTranslations(language).gamification.levelTitles;
  if (level >= 20) return titles.l20;
  if (level >= 15) return titles.l15;
  if (level >= 10) return titles.l10;
  if (level >= 7) return titles.l7;
  if (level >= 4) return titles.l4;
  if (level >= 2) return titles.l2;
  return titles.l1;
}

export function computeXpSummary(data: BootstrapPayload | null | undefined, language: AppLanguage = 'es'): XpSummary {
  if (!data) {
    return {
      totalXp: 0,
      proBonusXp: 0,
      xpMultiplier: 1,
      level: 1,
      levelTitle: getLevelTitle(1, language),
      currentLevelXp: 0,
      nextLevelXp: xpRequiredForLevel(1),
      progressPct: 0,
    };
  }

  const gamification = normalizeGamificationState(data.preferences?.gamificationState);
  const isPro = data.profile?.planTier === 'pro';
  const xpMultiplier = isPro ? PRO_XP_MULTIPLIER : 1;

  const meta = data.bootstrapMeta;
  const cutoffIso = meta?.cutoffIso;
  const loaded = meta?.loadedDomains;
  const hist = meta?.historicalXpByDomain;

  const useEconomicWindowFilter = Boolean(cutoffIso && loaded && !loaded.economic);
  const usePhysicalWindowFilter = Boolean(cutoffIso && loaded && !loaded.physical);
  const useMentalWindowFilter = Boolean(cutoffIso && loaded && !loaded.mental);

  const visibleHabitCompletions = useMentalWindowFilter
    ? data.habitCompletions.filter((c) => c.completedOn >= cutoffIso!)
    : data.habitCompletions;
  const visibleWorkouts = usePhysicalWindowFilter
    ? data.workouts.filter((w) => w.performedOn >= cutoffIso!)
    : data.workouts;
  const visibleNutrition = usePhysicalWindowFilter
    ? data.nutritionEntries.filter((n) => n.loggedOn >= cutoffIso!)
    : data.nutritionEntries;
  const visibleWork = useMentalWindowFilter
    ? data.workSessions.filter((w) => w.sessionDate >= cutoffIso!)
    : data.workSessions;
  const visibleStudy = useMentalWindowFilter
    ? data.studySessions.filter((s) => s.sessionDate >= cutoffIso!)
    : data.studySessions;
  const visibleReading = useMentalWindowFilter
    ? data.readingSessions.filter((r) => r.sessionDate >= cutoffIso!)
    : data.readingSessions;
  const visibleSleep = useMentalWindowFilter
    ? data.sleepEntries.filter((s) => s.sleepDate >= cutoffIso!)
    : data.sleepEntries;
  const visibleJournal = useMentalWindowFilter
    ? data.journalEntries.filter((j) => j.entryDate >= cutoffIso!)
    : data.journalEntries;
  const visibleTransactions = useEconomicWindowFilter
    ? data.transactions.filter((t) => t.occurredOn >= cutoffIso!)
    : data.transactions;
  const visibleAffirmations = useMentalWindowFilter
    ? (data.dailyAffirmations ?? []).filter((a) => a.affirmationDate >= cutoffIso!)
    : (data.dailyAffirmations ?? []);

  const habitXp = visibleHabitCompletions.length * 15;
  const taskXp = data.tasks.filter((t) => t.completed).length * 20;
  const workoutXp = visibleWorkouts.reduce((sum, w) => {
    const prCount = (w.sets ?? []).filter((s) => s.isPr).length;
    return sum + 45 + prCount * 20;
  }, 0);
  const nutritionXp = visibleNutrition.reduce((sum, n) => {
    if (isActualMealEntry(n)) return sum + 10;
    return sum + 5;
  }, 0);
  const mentalXp =
    visibleWork.length * 25 +
    visibleStudy.length * 25 +
    visibleReading.length * 15 +
    visibleSleep.length * 15 +
    visibleJournal.length * 15 +
    visibleAffirmations.length * 15;
  const economicXp =
    visibleTransactions.length * 10 +
    data.savingsGoals.filter((s) => s.currentAmountCents >= s.targetAmountCents && s.targetAmountCents > 0).length * 75;
  const goalXp =
    data.goals.filter((g) => g.status === 'completed').length * 100 +
    data.milestones.filter((m) => m.completed).length * 25;
  const achievementXp = data.achievements.length * 50;
  const streakBonusXp = (data.streakSummary?.longestStreak ?? 0) * 10;

  const historicalXp = hist
    ? (useEconomicWindowFilter ? hist.economic : 0) +
      (usePhysicalWindowFilter ? hist.physical : 0) +
      (useMentalWindowFilter ? hist.mental + hist.affirmations : 0) +
      hist.tasks
    : 0;

  const baseXp =
    habitXp +
    taskXp +
    workoutXp +
    nutritionXp +
    mentalXp +
    economicXp +
    goalXp +
    achievementXp +
    streakBonusXp +
    historicalXp +
    gamification.bonusXp;

  const proBonusXp = isPro ? Math.round(baseXp * (PRO_XP_MULTIPLIER - 1)) : 0;
  const totalXp = baseXp + proBonusXp;

  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpRequiredForLevel(level) && level < 99) {
    remaining -= xpRequiredForLevel(level);
    level += 1;
  }

  const nextLevelXp = xpRequiredForLevel(level);
  const progressPct = Math.min(100, Math.round((remaining / nextLevelXp) * 100));

  return {
    totalXp,
    proBonusXp,
    xpMultiplier,
    level,
    levelTitle: getLevelTitle(level, language),
    currentLevelXp: remaining,
    nextLevelXp,
    progressPct,
  };
}

export function computeDailyQuests(
  data: BootstrapPayload | null | undefined,
  todayIso: string,
  language: AppLanguage = 'es'
): DailyQuestsSummary {
  const dq = getCoreTranslations(language).gamification.dailyQuests;
  if (!data) {
    return {
      date: todayIso,
      quests: [],
      completedCount: 0,
      totalCount: 3,
      allCompleted: false,
      chestClaimed: false,
      canClaimChest: false,
      chestRewardXp: 100,
    };
  }

  const gamification = normalizeGamificationState(data.preferences?.gamificationState);
  const chestClaimed = gamification.claimedQuestDates.includes(todayIso);

  const todayNutrition = data.nutritionEntries.filter((n) => n.loggedOn === todayIso);
  const todayMeals = todayNutrition.filter((n) => isActualMealEntry(n)).length;
  const todayWater = todayNutrition.reduce((sum, n) => sum + (n.waterMl || 0), 0);
  const fuelScore = Math.min(2, todayMeals + (todayWater >= 500 ? 1 : 0));

  const activeHabitCount = data.habits.filter((h) => h.isActive).length;
  const habitsDoneToday = data.habitCompletions.filter((c) => c.completedOn === todayIso).length;
  const tasksDoneToday = data.tasks.filter((t) => t.completed && (!t.dueDate || t.dueDate === todayIso)).length;
  const disciplineTarget = activeHabitCount >= 2 ? 2 : 1;
  const disciplineCurrent = Math.min(disciplineTarget, habitsDoneToday + tasksDoneToday);

  const workoutToday = data.workouts.filter((w) => w.performedOn === todayIso).length;
  const focusToday =
    data.workSessions.filter((w) => w.sessionDate === todayIso).length +
    data.studySessions.filter((s) => s.sessionDate === todayIso).length +
    data.readingSessions.filter((r) => r.sessionDate === todayIso).length +
    ((data.dailyAffirmations ?? []).some((a) => a.affirmationDate === todayIso) ? 1 : 0);
  const moneyToday = data.transactions.filter((tx) => tx.occurredOn === todayIso).length;
  const momentumCurrent = Math.min(1, workoutToday + focusToday + moneyToday);

  const quests: DailyQuestItem[] = [
    {
      id: 'daily_fuel',
      pillar: 'physical',
      title: dq.fuelTitle,
      subtitle: dq.fuelSubtitle,
      current: fuelScore,
      target: 2,
      percent: Math.round((fuelScore / 2) * 100),
      completed: fuelScore >= 2,
      rewardXp: 25,
    },
    {
      id: 'daily_discipline',
      pillar: 'habits',
      title: dq.disciplineTitle,
      subtitle:
        disciplineTarget === 1
          ? dq.disciplineSubtitleOne
          : dq.disciplineSubtitleMany.replace('{n}', String(disciplineTarget)),
      current: disciplineCurrent,
      target: disciplineTarget,
      percent: Math.round((disciplineCurrent / disciplineTarget) * 100),
      completed: disciplineCurrent >= disciplineTarget,
      rewardXp: 35,
    },
    {
      id: 'daily_momentum',
      pillar: 'mental',
      title: dq.momentumTitle,
      subtitle: dq.momentumSubtitle,
      current: momentumCurrent,
      target: 1,
      percent: momentumCurrent >= 1 ? 100 : 0,
      completed: momentumCurrent >= 1,
      rewardXp: 40,
    },
  ];

  const completedCount = quests.filter((q) => q.completed).length;
  const allCompleted = completedCount === quests.length;
  const isPro = data.profile?.planTier === 'pro';

  return {
    date: todayIso,
    quests,
    completedCount,
    totalCount: quests.length,
    allCompleted,
    chestClaimed,
    canClaimChest: allCompleted && !chestClaimed,
    chestRewardXp: isPro ? 125 : 100,
  };
}
