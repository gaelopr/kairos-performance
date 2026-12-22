import type {
  AppLanguage,
  BootstrapPayload,
  KairoAuraId,
  KairoHatId,
  KairoSkinId,
  Pillar,
} from '../../types/domain.ts';
import { normalizeKairoShopState } from '../gamification/kairoShop.ts';
import { computeXpSummary, normalizeGamificationState } from '../gamification/xpAndQuests.ts';
import { todayIso } from '../utils/format.ts';
import { shiftIsoDay } from './streak.ts';

export type WeeklyThemeId =
  | 'forest_sunrise'
  | 'alpine_meadow'
  | 'sakura_twilight'
  | 'aurora_ridge';

export type ShareAspect = 'story' | 'post';
export type ShareTimeframe = 'weekly' | 'daily';

export interface WeeklyShareThemeSpec {
  id: WeeklyThemeId;
  imageUrl: string;
  canvasTheme: 'forest' | 'alpine' | 'sakura' | 'aurora';
  fallbackGradient: string;
  canvasGradStops: [string, string, string];
  accentHex: string;
  secondaryHex: string;
}

export const WEEKLY_SHARE_THEMES: WeeklyShareThemeSpec[] = [
  {
    id: 'forest_sunrise',
    imageUrl: '/src/assets/images/weekly_forest_sunrise_1796857838425.jpg',
    canvasTheme: 'forest',
    fallbackGradient: 'linear-gradient(160deg, #0B2620 0%, #103A2E 52%, #071311 100%)',
    canvasGradStops: ['#0B2620', '#134033', '#081210'],
    accentHex: '#2CC295',
    secondaryHex: '#FBBF24',
  },
  {
    id: 'alpine_meadow',
    imageUrl: '/src/assets/images/weekly_alpine_meadow_1796857839300.jpg',
    canvasTheme: 'alpine',
    fallbackGradient: 'linear-gradient(160deg, #102032 0%, #1C354C 52%, #0B121D 100%)',
    canvasGradStops: ['#122236', '#1F3A52', '#0B111C'],
    accentHex: '#38BDF8',
    secondaryHex: '#FCD34D',
  },
  {
    id: 'sakura_twilight',
    imageUrl: '/src/assets/images/weekly_sakura_twilight_1796857838586.jpg',
    canvasTheme: 'sakura',
    fallbackGradient: 'linear-gradient(160deg, #24132C 0%, #371B3E 52%, #110B1B 100%)',
    canvasGradStops: ['#261430', '#3B1E44', '#100A19'],
    accentHex: '#F472B6',
    secondaryHex: '#FDE047',
  },
  {
    id: 'aurora_ridge',
    imageUrl: '/src/assets/images/weekly_aurora_ridge_1796857838578.jpg',
    canvasTheme: 'aurora',
    fallbackGradient: 'linear-gradient(160deg, #0D162C 0%, #14363C 52%, #090C18 100%)',
    canvasGradStops: ['#0D162C', '#14383F', '#080B16'],
    accentHex: '#34D399',
    secondaryHex: '#A78BFA',
  },
];

export function getWeeklyShareTheme(id: WeeklyThemeId): WeeklyShareThemeSpec {
  return WEEKLY_SHARE_THEMES.find((item) => item.id === id) ?? WEEKLY_SHARE_THEMES[0]!;
}

export interface WeeklyDayProgress {
  iso: string;
  shortLabel: string;
  active: boolean;
  frozen: boolean;
  score: number;
}

export interface WeeklyPillarProgress {
  id: Pillar;
  pct: number;
  activeCount: number;
  color: string;
}

export interface WeeklyProgressSnapshot {
  weekStartIso: string;
  weekEndIso: string;
  dateRangeLabel: string;
  days: WeeklyDayProgress[];
  activeDaysCount: number;
  consistencyPct: number;
  workoutsCount: number;
  workoutMinutes: number;
  focusHours: number;
  focusMinutes: number;
  habitsCount: number;
  tasksCompletedCount: number;
  avgCalories: number;
  avgProteinG: number;
  nutritionDaysLogged: number;
  overallGoalPct: number;
  pillars: WeeklyPillarProgress[];
  streakDays: number;
  bestStreak: number;
  level: number;
  totalXp: number;
  kairo: {
    skinId: KairoSkinId;
    hatId: KairoHatId;
    auraId: KairoAuraId;
  };
}

function computeGoalPct(currentValue: number, targetValue: number): number {
  if (!Number.isFinite(targetValue) || targetValue <= 0) return 0;
  return Math.max(0, Math.min(100, (currentValue / targetValue) * 100));
}

function formatRangeShort(startIso: string, endIso: string, locale = 'en'): string {
  try {
    const [sy, sm, sd] = startIso.split('-').map(Number);
    const [ey, em, ed] = endIso.split('-').map(Number);
    const sDate = new Date(Date.UTC(sy || 1970, (sm || 1) - 1, sd || 1));
    const eDate = new Date(Date.UTC(ey || 1970, (em || 1) - 1, ed || 1));
    const fmt = new Intl.DateTimeFormat(locale, {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    return `${fmt.format(sDate)} – ${fmt.format(eDate)}`;
  } catch {
    return `${startIso} – ${endIso}`;
  }
}

export function computeWeeklyProgressSnapshot(
  data: BootstrapPayload,
  timezone?: string,
  locale: AppLanguage = 'en'
): WeeklyProgressSnapshot {
  const weekEndIso = todayIso(timezone);
  const weekStartIso = shiftIsoDay(weekEndIso, -6);

  const inWindow = (iso: string | null | undefined): boolean =>
    Boolean(iso && iso >= weekStartIso && iso <= weekEndIso);

  const workoutsInWeek = data.workouts.filter((w) => inWindow(w.performedOn));
  const workoutsCount = workoutsInWeek.length;
  const workoutMinutes = Math.round(
    workoutsInWeek.reduce((sum, w) => sum + (Number(w.durationMinutes) || 0), 0)
  );

  const workMinutes = data.workSessions
    .filter((s) => inWindow(s.sessionDate))
    .reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0);
  const studyMinutes = data.studySessions
    .filter((s) => inWindow(s.sessionDate))
    .reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0);
  const readingMinutes = data.readingSessions
    .filter((s) => inWindow(s.sessionDate))
    .reduce((sum, s) => sum + (Number(s.durationMinutes) || 0), 0);
  const focusMinutes = Math.round(workMinutes + studyMinutes + readingMinutes);
  const focusHours = Math.round((focusMinutes / 60) * 10) / 10;

  const habitsInWeek = data.habitCompletions.filter((h) => inWindow(h.completedOn));
  const habitsCount = habitsInWeek.length;

  const tasksCompletedCount = data.tasks.filter(
    (task) => task.completed && (!task.dueDate || inWindow(task.dueDate))
  ).length;

  const nutritionInWeek = data.nutritionEntries.filter((n) => inWindow(n.loggedOn));
  const nutritionByDay = new Map<string, { calories: number; protein: number }>();
  for (const entry of nutritionInWeek) {
    const prev = nutritionByDay.get(entry.loggedOn) ?? { calories: 0, protein: 0 };
    prev.calories += Number(entry.calories) || 0;
    prev.protein += Number(entry.proteinG) || 0;
    nutritionByDay.set(entry.loggedOn, prev);
  }
  const nutritionDaysLogged = nutritionByDay.size;
  let totalCal = 0;
  let totalProt = 0;
  nutritionByDay.forEach((day) => {
    totalCal += day.calories;
    totalProt += day.protein;
  });
  const avgCalories = nutritionDaysLogged > 0 ? Math.round(totalCal / nutritionDaysLogged) : 0;
  const avgProteinG = nutritionDaysLogged > 0 ? Math.round(totalProt / nutritionDaysLogged) : 0;

  // Map streak calendar activity if present
  const calendarMap = new Map(
    (data.streakSummary.calendarActivity ?? []).map((item) => [item.date, item])
  );

  const days: WeeklyDayProgress[] = Array.from({ length: 7 }, (_, idx) => {
    const iso = shiftIsoDay(weekStartIso, idx);
    const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
    let shortLabel = iso.slice(8, 10);
    try {
      shortLabel = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(locale || 'en', {
        weekday: 'narrow',
        timeZone: 'UTC',
      });
    } catch {
      // fallback to day digits
    }

    const calAct = calendarMap.get(iso);
    const hasNutrition = calAct ? calAct.nutritionDone : nutritionByDay.has(iso);
    const hasWorkout = calAct
      ? calAct.workoutDone
      : workoutsInWeek.some((w) => w.performedOn === iso);
    const hasFocusOrHabit =
      habitsInWeek.some((h) => h.completedOn === iso) ||
      data.workSessions.some((s) => s.sessionDate === iso) ||
      data.studySessions.some((s) => s.sessionDate === iso) ||
      Boolean(calAct && (calAct.tasksDone || calAct.habitCount > 0));

    const score = (hasNutrition ? 1 : 0) + (hasWorkout ? 1 : 0) + (hasFocusOrHabit ? 1 : 0);
    const isFrozen = data.streakSummary.freezeUsedOn === iso;
    const isStreakCovered =
      data.streakSummary.currentStreak > 0 &&
      data.streakSummary.lastActiveDate !== null &&
      iso <= data.streakSummary.lastActiveDate &&
      iso >= shiftIsoDay(data.streakSummary.lastActiveDate, -(data.streakSummary.currentStreak - 1));

    const active = score > 0 || isStreakCovered || (iso === weekEndIso && data.streakSummary.todayGoalsCompleted > 0);
    return {
      iso,
      shortLabel,
      active,
      frozen: isFrozen,
      score: Math.max(score, active ? 1 : 0),
    };
  });

  const activeDaysCount = days.filter((d) => d.active || d.frozen).length;
  const consistencyPct = Math.round((activeDaysCount / 7) * 100);

  // Compute pillar goal completion percentages
  const activeGoals = data.goals.filter(
    (g) =>
      g.status === 'active' &&
      (g.pillar === 'economic' || g.pillar === 'physical' || g.pillar === 'mental')
  );
  const overallGoalPct =
    activeGoals.length > 0
      ? Math.round(
          activeGoals.reduce((sum, g) => sum + computeGoalPct(g.currentValue, g.targetValue), 0) /
            activeGoals.length
        )
      : consistencyPct;

  const pillarConfigs: Array<{ id: Pillar; color: string }> = [
    { id: 'economic', color: '#2CC295' },
    { id: 'physical', color: '#38BDF8' },
    { id: 'mental', color: '#FBBF24' },
  ];

  const pillars: WeeklyPillarProgress[] = pillarConfigs.map((cfg) => {
    const list = activeGoals.filter((g) => g.pillar === cfg.id);
    if (list.length > 0) {
      return {
        id: cfg.id,
        pct: Math.round(
          list.reduce((sum, g) => sum + computeGoalPct(g.currentValue, g.targetValue), 0) /
            list.length
        ),
        activeCount: list.length,
        color: cfg.color,
      };
    }
    // Derive real weekly activity fallback if user has no explicit goals in this pillar yet
    const fallbackPct =
      cfg.id === 'physical'
        ? Math.min(100, Math.round((workoutsCount / Math.max(1, data.preferences.weeklyWorkoutTarget || 3)) * 100))
        : cfg.id === 'mental'
          ? Math.min(100, Math.round(((focusMinutes / 60) / Math.max(1, (data.preferences.weeklyStudyTargetHours || 5))) * 100))
          : consistencyPct;
    return {
      id: cfg.id,
      pct: fallbackPct,
      activeCount: 0,
      color: cfg.color,
    };
  });

  const gamification = normalizeGamificationState(data.preferences?.gamificationState);
  const xpSummary = computeXpSummary(data, locale);
  const kairoShop = normalizeKairoShopState(gamification.kairoShop);

  return {
    weekStartIso,
    weekEndIso,
    dateRangeLabel: formatRangeShort(weekStartIso, weekEndIso, locale),
    days,
    activeDaysCount,
    consistencyPct,
    workoutsCount,
    workoutMinutes,
    focusHours,
    focusMinutes,
    habitsCount,
    tasksCompletedCount,
    avgCalories,
    avgProteinG,
    nutritionDaysLogged,
    overallGoalPct,
    pillars,
    streakDays: data.streakSummary.currentStreak,
    bestStreak: data.streakSummary.longestStreak,
    level: xpSummary.level,
    totalXp: xpSummary.totalXp,
    kairo: {
      skinId: kairoShop.equippedSkin,
      hatId: kairoShop.equippedHat,
      auraId: kairoShop.equippedAura,
    },
  };
}
