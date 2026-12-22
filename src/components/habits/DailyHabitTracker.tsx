import React, { useMemo, useState } from 'react';
import { Check, Crown, Flame, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { ApiError } from '../../lib/api.ts';
import {
  applyCreatedHabit,
  applyDeletedHabit,
  applyToggledHabit,
  createHabitRequest,
  deleteHabitRequest,
  toggleHabitRequest,
} from '../../lib/habits/habitActions.ts';
import { FREE_MAX_HABITS_TOTAL, getPlanEntitlements } from '../../lib/billing/plans.ts';
import { shiftIsoDate } from '../../lib/utils/day.ts';
import { todayIso } from '../../lib/utils/format.ts';
import type {
  AppLanguage,
  HabitCompletionItem,
  HabitItem,
} from '../../types/domain.ts';
import { EmptyBlock, Panel, ProgressBar, SectionTitle } from '../ui/Primitives.tsx';
import { AchievementUnlockBanner } from '../physical/AchievementUnlockBanner.tsx';

export type PillarKey = 'economic' | 'physical' | 'mental';

interface DailyHabitTrackerProps {
  initialPillarFilter?: 'all' | PillarKey;
  compact?: boolean;
  onOpenPillar?: (pillar: PillarKey) => void;
}

interface PillarTemplate {
  pillar: PillarKey;
  frequencyTargetPerWeek: number;
  names: Record<AppLanguage, string>;
}

const STARTER_TEMPLATES: PillarTemplate[] = [
  {
    pillar: 'economic',
    frequencyTargetPerWeek: 7,
    names: {
      en: 'Log expenses & avoid impulse spending',
      es: 'Registrar gastos y cero compras impulsivas',
      pt: 'Registrar gastos e evitar compras por impulso',
      fr: 'Noter les dépenses et éviter les achats impulsifs',
      de: 'Ausgaben erfassen & Impulskäufe vermeiden',
      it: 'Registrare spese ed evitare acquisti impulsivi',
    },
  },
  {
    pillar: 'economic',
    frequencyTargetPerWeek: 5,
    names: {
      en: 'Review cashflow & transfer to savings',
      es: 'Revisar flujo de caja y apartar ahorro',
      pt: 'Revisar fluxo de caixa e poupança',
      fr: 'Vérifier la trésorerie et épargner',
      de: 'Cashflow prüfen & Sparrate überweisen',
      it: 'Controllare cashflow e risparmi',
    },
  },
  {
    pillar: 'physical',
    frequencyTargetPerWeek: 7,
    names: {
      en: 'Drink 2.5L water & hit daily protein',
      es: 'Tomar 2.5L de agua y cumplir proteína',
      pt: 'Beber 2.5L de água e bater proteína',
      fr: 'Boire 2,5L d’eau et atteindre les protéines',
      de: '2,5L Wasser trinken & Proteinziel erreichen',
      it: 'Bere 2,5L d’acqua e raggiungere le proteine',
    },
  },
  {
    pillar: 'physical',
    frequencyTargetPerWeek: 6,
    names: {
      en: '8,000+ steps or 30m strength training',
      es: '8,000+ pasos o 30m de entrenamiento',
      pt: '8.000+ passos ou 30m de treino',
      fr: '8 000+ pas ou 30m d’entraînement',
      de: '8.000+ Schritte oder 30 Min. Training',
      it: '8.000+ passi o 30m di allenamento',
    },
  },
  {
    pillar: 'mental',
    frequencyTargetPerWeek: 7,
    names: {
      en: 'Read 20 pages & write daily reflection',
      es: 'Leer 20 páginas y escribir reflexión diaria',
      pt: 'Ler 20 páginas e escrever reflexão diária',
      fr: 'Lire 20 pages et écrire une réflexion',
      de: '20 Seiten lesen & Tagesreflexion schreiben',
      it: 'Leggere 20 pagine e scrivere riflessione',
    },
  },
  {
    pillar: 'mental',
    frequencyTargetPerWeek: 5,
    names: {
      en: '60m distraction-free deep work block',
      es: 'Bloque de 60m de trabajo profundo sin distracciones',
      pt: 'Bloco de 60m de foco profundo sem distrações',
      fr: 'Bloc de 60m de travail profond sans distraction',
      de: '60 Min. fokussiertes Deep Work ohne Ablenkung',
      it: 'Blocco da 60m di lavoro profondo senza distrazioni',
    },
  },
];

const PILLAR_META: Record<
  PillarKey,
  { textClass: string; activeBgClass: string; barHex: string }
> = {
  economic: {
    textClass: 'text-[#15803D] dark:text-[#4ADE80]',
    activeBgClass: 'bg-[#15803D] border-[#15803D] text-white dark:bg-[#4ADE80] dark:border-[#4ADE80] dark:text-navy',
    barHex: 'var(--pe-accent-emerald)',
  },
  physical: {
    textClass: 'text-teal-deep dark:text-teal-muted',
    activeBgClass: 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy',
    barHex: 'var(--pe-accent-teal)',
  },
  mental: {
    textClass: 'text-[#2563EB] dark:text-[#60A5FA]',
    activeBgClass: 'bg-[#2563EB] border-[#2563EB] text-white dark:bg-[#60A5FA] dark:border-[#60A5FA] dark:text-navy',
    barHex: 'var(--pe-accent-blue)',
  },
};

function formatDayShort(
  iso: string,
  today: string,
  lang: string,
  todayWord: string
): { weekday: string; dayNum: string } {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.toLocaleDateString(lang || 'en', { weekday: 'short', timeZone: 'UTC' });
  return {
    weekday: iso === today ? todayWord : weekday,
    dayNum: String(d),
  };
}

function calculateHabitStreak(
  habitId: number,
  completions: HabitCompletionItem[],
  referenceDate: string
): number {
  const dateSet = new Set(
    completions.filter((c) => c.habitId === habitId).map((c) => c.completedOn)
  );
  let cursor = referenceDate;
  if (!dateSet.has(cursor)) {
    const yesterday = shiftIsoDate(referenceDate, -1);
    if (!dateSet.has(yesterday)) return 0;
    cursor = yesterday;
  }
  let streak = 0;
  while (dateSet.has(cursor) && streak < 365) {
    streak++;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

function calculateConsistencyStreak(
  habitIds: Set<number>,
  completions: HabitCompletionItem[],
  referenceDate: string
): number {
  if (habitIds.size === 0) return 0;
  const activeDates = new Set(
    completions.filter((c) => habitIds.has(c.habitId)).map((c) => c.completedOn)
  );
  let cursor = referenceDate;
  if (!activeDates.has(cursor)) {
    const yesterday = shiftIsoDate(referenceDate, -1);
    if (!activeDates.has(yesterday)) return 0;
    cursor = yesterday;
  }
  let streak = 0;
  while (activeDates.has(cursor) && streak < 365) {
    streak++;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

export const DailyHabitTracker: React.FC<DailyHabitTrackerProps> = ({
  initialPillarFilter = 'all',
  compact = false,
  onOpenPillar,
}) => {
  const { data, setData } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { celebrate } = useConfetti();
  const dh = t.dailyHabits;
  const ps = t.physicalSuite;
  const today = todayIso(timezone);
  const entitlements = getPlanEntitlements(data?.profile.planTier);

  const [pillarFilter, setPillarFilter] = useState<'all' | PillarKey>(initialPillarFilter);
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [showWeeklyGrid, setShowWeeklyGrid] = useState<boolean>(!compact);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPillar, setNewPillar] = useState<PillarKey>(
    initialPillarFilter === 'all' ? 'economic' : initialPillarFilter
  );
  const [newTarget, setNewTarget] = useState<number>(5);
  const [savingHabit, setSavingHabit] = useState(false);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [newlyUnlockedKeys, setNewlyUnlockedKeys] = useState<string[]>([]);

  const last7Days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => shiftIsoDate(today, i - 6)),
    [today]
  );

  const activeHabits = useMemo(() => {
    return (data?.habits ?? []).filter((h) => h.isActive);
  }, [data?.habits]);

  const completions = data?.habitCompletions ?? [];

  const pillarStats = useMemo(() => {
    const pillars: PillarKey[] = ['economic', 'physical', 'mental'];
    const result = {} as Record<
      PillarKey,
      {
        habits: HabitItem[];
        doneOnSelected: number;
        weeklyDone: number;
        weeklyExpected: number;
        weeklyPct: number;
        streak: number;
      }
    >;
    for (const p of pillars) {
      const pHabits = activeHabits.filter((h) => h.pillar === p);
      const ids = new Set(pHabits.map((h) => h.id));
      const doneOnSelected = pHabits.filter((h) =>
        completions.some((c) => c.habitId === h.id && c.completedOn === selectedDate)
      ).length;
      const weeklyExpected = pHabits.reduce((sum, h) => sum + h.frequencyTargetPerWeek, 0);
      const weeklyDone = pHabits.reduce(
        (sum, h) =>
          sum +
          last7Days.filter((d) =>
            completions.some((c) => c.habitId === h.id && c.completedOn === d)
          ).length,
        0
      );
      result[p] = {
        habits: pHabits,
        doneOnSelected,
        weeklyDone,
        weeklyExpected,
        weeklyPct: weeklyExpected > 0 ? Math.min(100, Math.round((weeklyDone / weeklyExpected) * 100)) : 0,
        streak: calculateConsistencyStreak(ids, completions, today),
      };
    }
    return result;
  }, [activeHabits, completions, last7Days, selectedDate, today]);

  const scopedHabits = useMemo(() => {
    if (pillarFilter === 'all') return activeHabits;
    return activeHabits.filter((h) => h.pillar === pillarFilter);
  }, [activeHabits, pillarFilter]);

  const scopeSummary = useMemo(() => {
    const ids = new Set(scopedHabits.map((h) => h.id));
    const doneOnSelected = scopedHabits.filter((h) =>
      completions.some((c) => c.habitId === h.id && c.completedOn === selectedDate)
    ).length;
    const weeklyExpected = scopedHabits.reduce((sum, h) => sum + h.frequencyTargetPerWeek, 0);
    const weeklyDone = scopedHabits.reduce(
      (sum, h) =>
        sum +
        last7Days.filter((d) =>
          completions.some((c) => c.habitId === h.id && c.completedOn === d)
        ).length,
      0
    );
    const weeklyPct =
      weeklyExpected > 0 ? Math.min(100, Math.round((weeklyDone / weeklyExpected) * 100)) : 0;
    const consistencyStreak = calculateConsistencyStreak(ids, completions, today);
    const bestHabitStreak = scopedHabits.reduce(
      (max, h) => Math.max(max, calculateHabitStreak(h.id, completions, today)),
      0
    );
    return {
      doneOnSelected,
      total: scopedHabits.length,
      weeklyDone,
      weeklyExpected,
      weeklyPct,
      consistencyStreak,
      bestHabitStreak,
    };
  }, [completions, last7Days, scopedHabits, selectedDate, today]);

  if (!data) return null;

  const getPillarLabel = (p: PillarKey) => {
    if (p === 'economic') return dh.economic;
    if (p === 'physical') return dh.physical;
    return dh.mental;
  };

  const isAtHabitLimit = !entitlements.isPro && activeHabits.length >= FREE_MAX_HABITS_TOTAL;

  const createHabit = async (
    name: string,
    pillar: PillarKey,
    frequencyTargetPerWeek: number
  ): Promise<boolean> => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    if (isAtHabitLimit) {
      openPaywall('limits');
      return false;
    }
    setSavingHabit(true);
    setErrorMsg(null);
    try {
      const created = await createHabitRequest({
        pillar,
        name: trimmed,
        frequencyTargetPerWeek: Math.max(1, Math.min(7, frequencyTargetPerWeek)),
      });
      setData((prev) => applyCreatedHabit(prev, created));
      return true;
    } catch (err: any) {
      const isProRequired =
        (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) ||
        err?.code === 'PRO_REQUIRED';
      if (isProRequired) {
        openPaywall('limits');
        return false;
      }
      setErrorMsg(err?.message || 'Unable to create habit.');
      return false;
    } finally {
      setSavingHabit(false);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = await createHabit(newName, newPillar, newTarget);
    if (created) {
      setNewName('');
      setShowAddForm(false);
    }
  };

  const handleLoadStarters = async () => {
    if (isAtHabitLimit) {
      openPaywall('limits');
      return;
    }
    const targetPillars: PillarKey[] =
      pillarFilter === 'all' ? ['economic', 'physical', 'mental'] : [pillarFilter];
    const existingSet = new Set(
      activeHabits.map((h) => `${h.pillar}:${h.name.trim().toLowerCase()}`)
    );
    const missing = STARTER_TEMPLATES.filter((tpl) => {
      if (!targetPillars.includes(tpl.pillar)) return false;
      const label = tpl.names[language] || tpl.names.en;
      return !existingSet.has(`${tpl.pillar}:${label.trim().toLowerCase()}`);
    });
    if (missing.length === 0) return;

    const remainingSlots = entitlements.isPro
      ? missing.length
      : Math.max(0, FREE_MAX_HABITS_TOTAL - activeHabits.length);
    const batch = missing.slice(0, remainingSlots);
    if (batch.length === 0) {
      openPaywall('limits');
      return;
    }

    setSavingHabit(true);
    setErrorMsg(null);
    const createdList: HabitItem[] = [];
    try {
      for (const tpl of batch) {
        const label = tpl.names[language] || tpl.names.en;
        const created = await createHabitRequest({
          pillar: tpl.pillar,
          name: label,
          frequencyTargetPerWeek: tpl.frequencyTargetPerWeek,
        });
        createdList.push(created);
      }
    } catch (err: any) {
      const isProRequired =
        (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) ||
        err?.code === 'PRO_REQUIRED';
      if (isProRequired) {
        openPaywall('limits');
      } else {
        setErrorMsg(err?.message || 'Unable to load starter habits.');
      }
    } finally {
      if (createdList.length > 0) {
        setData((prev) =>
          prev ? { ...prev, habits: [...prev.habits, ...createdList] } : prev
        );
      }
      setSavingHabit(false);
    }
  };

  const toggleHabitDay = async (
    habitId: number,
    dateIso: string,
    event?: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = event?.currentTarget?.getBoundingClientRect();
    const key = `${habitId}-${dateIso}`;
    setTogglingKey(key);
    setErrorMsg(null);
    try {
      const res = await toggleHabitRequest(habitId, { completedOn: dateIso, notes: '' });

      const nextCompletions =
        res.completed && res.completion
          ? [res.completion, ...completions]
          : completions.filter((c) => !(c.habitId === habitId && c.completedOn === dateIso));

      setData((prev) => applyToggledHabit(prev, habitId, dateIso, res));

      if (res.completed) {
        const doneAfter = activeHabits.filter((h) =>
          nextCompletions.some((c) => c.habitId === h.id && c.completedOn === dateIso)
        ).length;
        const completedAllForDay = activeHabits.length > 0 && doneAfter === activeHabits.length;
        const unlockedBadge = Boolean(res.newlyUnlocked && res.newlyUnlocked.length > 0);
        const shouldBurst = completedAllForDay || unlockedBadge;

        celebrate({
          xp: 15,
          confetti: shouldBurst,
          confettiPalette: unlockedBadge ? 'gold' : 'default',
          sound: shouldBurst ? 'goal' : 'habit',
          mood: unlockedBadge ? 'crown' : completedAllForDay ? 'fire' : 'happy',
          label: unlockedBadge
            ? ps.page.newBadgeUnlocked
            : completedAllForDay
              ? ps.habits.allDailyHabitsComplete
              : undefined,
          originX: rect ? rect.left + rect.width / 2 : undefined,
          originY: rect ? rect.top : undefined,
        });
      }

      if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
        setNewlyUnlockedKeys(res.newlyUnlocked);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to update habit completion.');
    } finally {
      setTogglingKey(null);
    }
  };

  const handleDeleteHabit = async (habitId: number) => {
    setErrorMsg(null);
    try {
      await deleteHabitRequest(habitId);
      setData((prev) => applyDeletedHabit(prev, habitId));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to delete habit.');
    }
  };

  const visiblePillars: PillarKey[] =
    pillarFilter === 'all' ? ['economic', 'physical', 'mental'] : [pillarFilter];
  const existingNamesSet = new Set(
    activeHabits.map((h) => `${h.pillar}:${h.name.trim().toLowerCase()}`)
  );

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      <SectionTitle
        title={dh.title}
        subtitle={dh.subtitle}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            {!compact && (
              <div className="flex items-center gap-1 p-1 bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A] rounded-lg">
                {(
                  [
                    { id: 'all', label: dh.allPillars },
                    { id: 'economic', label: dh.economic },
                    { id: 'physical', label: dh.physical },
                    { id: 'mental', label: dh.mental },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setPillarFilter(opt.id);
                      if (opt.id !== 'all') setNewPillar(opt.id);
                    }}
                    className={`min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      pillarFilter === opt.id
                        ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy'
                        : 'text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
            {compact && scopedHabits.length > 0 && (
              <button
                type="button"
                onClick={() => setShowWeeklyGrid((v) => !v)}
                className={`min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  showWeeklyGrid
                    ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                    : 'border-[#E4E2DC] bg-[#F2F0EB] text-[#5C5B56] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#A1A1AA] dark:hover:text-ivory'
                }`}
              >
                {showWeeklyGrid ? ps.habits.todayOnlyBtn : ps.habits.grid7dBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowTemplates((v) => !v)}
              className="min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B45309] dark:text-[#FBBF24]" />
              {dh.templatesBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!showAddForm && isAtHabitLimit) {
                  openPaywall('limits');
                  return;
                }
                setShowAddForm((v) => !v);
              }}
              className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0B664F] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#24AD84] text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1"
            >
              {isAtHabitLimit ? (
                <Crown className="w-3.5 h-3.5 text-[#FBBF24] dark:text-navy" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              {dh.addHabit.replace(/^\+\s*/, '')}
              {!entitlements.isPro && (
                <span className="font-mono text-[10px] opacity-90 ml-0.5 tabular-nums">
                  ({activeHabits.length}/{FREE_MAX_HABITS_TOTAL})
                </span>
              )}
            </button>
          </div>
        }
      />

      {!entitlements.isPro && isAtHabitLimit && (
        <div className="px-3.5 py-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums">
            {ps.habits.freePlanLimitPrefix} {activeHabits.length}/{FREE_MAX_HABITS_TOTAL} {ps.habits.freePlanActiveHabitsSuffix}
          </span>
          <button
            type="button"
            onClick={() => openPaywall('limits')}
            className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 font-semibold text-teal-deep dark:text-teal-muted hover:underline"
          >
            <Crown className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
            <span>{ps.habits.unlimitedHabitsPro}</span>
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-lg border border-[#B45309]/45 bg-amber-50 text-xs text-[#92400E] dark:border-[#FBBF24]/45 dark:bg-[#261F13] dark:text-[#FBBF24]">
          {errorMsg}
        </div>
      )}

      <AchievementUnlockBanner
        badgeKeys={newlyUnlockedKeys}
        onDismiss={() => setNewlyUnlockedKeys([])}
      />

      {/* Weekly Consistency Streak KPI Row + Optional 7-Day Selector */}
      {showWeeklyGrid ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 grid grid-cols-3 gap-3 p-4 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417]">
            <div className="min-w-0">
              <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft truncate">{dh.weeklyConsistency}</div>
              <div className="font-display text-xl sm:text-2xl font-bold text-teal-deep dark:text-teal-muted tabular-nums mt-0.5">
                {scopeSummary.weeklyPct}%
              </div>
              <div className="text-[11px] font-mono text-[#6B6A64] dark:text-gray-soft tabular-nums">
                {scopeSummary.weeklyDone}/{scopeSummary.weeklyExpected}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft truncate">{dh.activeStreak}</div>
              <div className="font-display text-xl sm:text-2xl font-bold text-[#B45309] dark:text-[#FBBF24] tabular-nums mt-0.5 inline-flex items-center gap-1">
                <Flame className="w-4 h-4 shrink-0" />
                {scopeSummary.consistencyStreak}
                {dh.daysUnit}
              </div>
              <div className="text-[11px] font-mono text-[#6B6A64] dark:text-gray-soft tabular-nums truncate">
                {dh.bestHabitStreak}: {scopeSummary.bestHabitStreak}
                {dh.daysUnit}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft truncate">{dh.todayCheckoffs}</div>
              <div className="font-display text-xl sm:text-2xl font-bold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                {scopeSummary.doneOnSelected}/{scopeSummary.total}
              </div>
              <div className="text-[11px] font-mono text-[#6B6A64] dark:text-gray-soft tabular-nums truncate">
                {selectedDate === today ? formatDayShort(today, today, language, ps.common.todayWord).weekday : selectedDate.slice(5)}
              </div>
            </div>
            <div className="col-span-3 pt-1">
              <ProgressBar percent={scopeSummary.weeklyPct} colorHex="var(--pe-accent-teal)" />
            </div>
          </div>

          {/* 7-Day Consistency Streak Strip */}
          <div className="lg:col-span-7 p-4 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417] flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#161615] dark:text-ivory">{dh.weekStripLabel}</span>
              {!compact && (
                <div className="hidden sm:flex items-center gap-3 text-[11px] text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums">
                  {(['economic', 'physical', 'mental'] as const).map((p, idx) => (
                    <React.Fragment key={p}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>
                        <span className={`font-sans font-semibold ${PILLAR_META[p].textClass}`}>
                          {getPillarLabel(p)}
                        </span>{' '}
                        {pillarStats[p].weeklyPct}% ({pillarStats[p].streak}
                        {dh.daysUnit})
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {last7Days.map((iso) => {
                const p = formatDayShort(iso, today, language, ps.common.todayWord);
                const isSelected = iso === selectedDate;
                const doneCount = scopedHabits.filter((h) =>
                  completions.some((c) => c.habitId === h.id && c.completedOn === iso)
                ).length;
                const allDone = scopedHabits.length > 0 && doneCount === scopedHabits.length;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setSelectedDate(iso)}
                    className={`min-h-[56px] px-1.5 py-1.5 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-colors ${
                      isSelected
                        ? 'bg-[#161615] border-[#161615] text-white dark:bg-ivory dark:border-ivory dark:text-navy'
                        : allDone
                          ? 'bg-white border-teal-deep/60 text-teal-deep dark:bg-[#18181B] dark:border-teal-muted/60 dark:text-teal-muted'
                          : 'bg-white border-[#E4E2DC] text-[#5C5B56] hover:border-[#C9C6BE] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:border-[#3F3F46]'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-medium ${
                        isSelected ? 'opacity-80' : 'text-[#6B6A64] dark:text-gray-soft'
                      }`}
                    >
                      {p.weekday}
                    </span>
                    <span className="font-display text-xs sm:text-sm font-bold tabular-nums leading-tight">
                      {p.dayNum}
                    </span>
                    <span
                      className={`text-[10px] font-mono tabular-nums ${
                        isSelected
                          ? 'opacity-90'
                          : doneCount > 0
                            ? 'text-teal-deep dark:text-teal-muted font-semibold'
                            : 'text-[#8A8882] dark:text-[#71717A]'
                      }`}
                    >
                      {doneCount}/{scopedHabits.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417] space-y-2">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-medium text-[#161615] dark:text-ivory tabular-nums">
              {dh.todayCheckoffs}: <strong className="font-mono">{scopeSummary.doneOnSelected}/{scopeSummary.total}</strong>
            </span>
            <span className="font-mono text-teal-deep dark:text-teal-muted font-semibold tabular-nums">
              {scopeSummary.weeklyPct}% {ps.habits.weeklyLabel}
            </span>
          </div>
          <ProgressBar percent={scopeSummary.total > 0 ? Math.round((scopeSummary.doneOnSelected / scopeSummary.total) * 100) : 0} colorHex="var(--pe-accent-teal)" />
        </div>
      )}

      {/* Add Recurring Habit Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="p-4 rounded-xl border border-teal-deep/40 dark:border-teal-muted/40 bg-[#F2F0EB] dark:bg-[#141417] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
        >
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={dh.habitPlaceholder}
            className="sm:col-span-6 min-h-[44px] px-3.5 py-2 text-sm border rounded-xl"
          />
          <select
            value={newPillar}
            onChange={(e) => setNewPillar(e.target.value as PillarKey)}
            aria-label="Habit pillar"
            className="sm:col-span-2 min-h-[44px] px-3 py-2 text-xs font-semibold border rounded-xl"
          >
            <option value="economic">{dh.economic}</option>
            <option value="physical">{dh.physical}</option>
            <option value="mental">{dh.mental}</option>
          </select>
          <select
            value={newTarget}
            onChange={(e) => setNewTarget(Number(e.target.value))}
            aria-label="Weekly target"
            className="sm:col-span-2 min-h-[44px] px-3 py-2 text-xs font-mono font-semibold border rounded-xl tabular-nums"
          >
            {[7, 6, 5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n}
                {dh.perWeekSuffix}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={savingHabit}
            className="sm:col-span-2 min-h-[44px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold whitespace-nowrap disabled:opacity-50"
          >
            {dh.createBtn}
          </button>
        </form>
      )}

      {/* Quick-Start Pillar Templates */}
      {showTemplates && (
        <div className="p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F2F0EB] dark:bg-[#141417] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#161615] dark:text-ivory">{dh.templatesBtn}</span>
            <button
              type="button"
              disabled={savingHabit}
              onClick={handleLoadStarters}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center text-xs font-semibold text-teal-deep dark:text-teal-muted hover:underline whitespace-nowrap disabled:opacity-50"
            >
              {dh.addStarterBtn}
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {STARTER_TEMPLATES.filter(
              (tpl) => pillarFilter === 'all' || tpl.pillar === pillarFilter
            ).map((tpl, idx) => {
              const label = tpl.names[language] || tpl.names.en;
              const exists = existingNamesSet.has(`${tpl.pillar}:${label.trim().toLowerCase()}`);
              return (
                <div
                  key={`${tpl.pillar}-${idx}`}
                  className="px-3 py-2 rounded-lg bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#161615] dark:text-ivory truncate">{label}</div>
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums">
                      <span className={`font-sans font-semibold ${PILLAR_META[tpl.pillar].textClass}`}>
                        {getPillarLabel(tpl.pillar)}
                      </span>{' '}
                      · {tpl.frequencyTargetPerWeek}
                      {dh.perWeekSuffix}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={savingHabit || exists}
                    onClick={() => createHabit(label, tpl.pillar, tpl.frequencyTargetPerWeek)}
                    className={`min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                      exists
                        ? 'bg-[#F2F0EB] text-[#6B6A64] dark:bg-[#202024] dark:text-gray-soft'
                        : 'bg-teal-deep text-white hover:bg-[#0B664F] dark:bg-teal-muted dark:text-navy'
                    }`}
                  >
                    {exists ? '✓' : '+'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pillar-Grouped Recurring Habit Rows */}
      {scopedHabits.length === 0 ? (
        <EmptyBlock
          title={dh.emptyTitle}
          description={dh.emptyDesc}
          actionLabel={dh.addStarterBtn}
          onAction={handleLoadStarters}
        />
      ) : (
        <div className="space-y-4">
          {visiblePillars.map((pillar) => {
            const pStat = pillarStats[pillar];
            if (pillarFilter === 'all' && pStat.habits.length === 0) return null;
            const meta = PILLAR_META[pillar];

            return (
              <div
                key={pillar}
                className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-[#F2F0EB] dark:bg-[#141417] border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs min-w-0">
                    <span className={`font-display font-bold ${meta.textClass}`}>
                      {getPillarLabel(pillar)}
                    </span>
                    <span aria-hidden="true" className="text-[#C9C6BE] dark:text-[#52525B]">·</span>
                    <span className="font-mono tabular-nums text-[#5C5B56] dark:text-[#A1A1AA]">
                      {pStat.weeklyPct}% ({pStat.weeklyDone}/{pStat.weeklyExpected})
                    </span>
                    <span aria-hidden="true" className="text-[#C9C6BE] dark:text-[#52525B]">·</span>
                    <span className="font-mono tabular-nums text-[#B45309] dark:text-[#FBBF24]">
                      {pStat.streak}
                      {dh.daysUnit}
                    </span>
                  </div>
                  {onOpenPillar && (
                    <button
                      type="button"
                      onClick={() => onOpenPillar(pillar)}
                      className={`min-h-[44px] sm:min-h-0 inline-flex items-center text-xs font-semibold hover:underline whitespace-nowrap shrink-0 ${meta.textClass}`}
                    >
                      {dh.openPillar}
                    </button>
                  )}
                </div>

                <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A] bg-white dark:bg-[#18181B]">
                  {pStat.habits.map((h) => {
                    const doneOnSelected = completions.some(
                      (c) => c.habitId === h.id && c.completedOn === selectedDate
                    );
                    const done7 = last7Days.filter((d) =>
                      completions.some((c) => c.habitId === h.id && c.completedOn === d)
                    ).length;
                    const streak = calculateHabitStreak(h.id, completions, today);
                    const isTogglingSelected = togglingKey === `${h.id}-${selectedDate}`;

                    return (
                      <div
                        key={h.id}
                        className="px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:bg-[#F8F7F4] dark:hover:bg-[#202024] transition-colors"
                      >
                        <button
                          type="button"
                          disabled={isTogglingSelected}
                          onClick={(e) => toggleHabitDay(h.id, selectedDate, e)}
                          className="flex items-center gap-3 min-w-0 flex-1 text-left min-h-[44px] active:scale-[0.99] transition-transform"
                        >
                          <span
                            className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                              doneOnSelected
                                ? meta.activeBgClass
                                : 'bg-[#F2F0EB] border-[#C9C5BE] text-transparent hover:border-teal-deep dark:bg-[#202024] dark:border-[#3F3F46] dark:hover:border-teal-muted'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-medium truncate ${
                                doneOnSelected ? meta.textClass : 'text-[#161615] dark:text-ivory'
                              }`}
                            >
                              {h.name}
                            </div>
                            <div className="text-xs text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums">
                              {done7}/{h.frequencyTargetPerWeek}
                              {dh.perWeekSuffix}
                              {streak > 0 ? ` · ${streak}${dh.daysUnit} streak` : ''}
                            </div>
                          </div>
                        </button>

                        {/* 7-Day Mini Consistency Matrix + Delete */}
                        <div className="flex items-center justify-between md:justify-end gap-2 pl-9 md:pl-0 shrink-0">
                          {showWeeklyGrid && (
                            <div className="grid grid-cols-7 gap-1 flex-1 md:flex-initial">
                              {last7Days.map((iso) => {
                                const done = completions.some(
                                  (c) => c.habitId === h.id && c.completedOn === iso
                                );
                                const busy = togglingKey === `${h.id}-${iso}`;
                                const dayInfo = formatDayShort(iso, today, language, ps.common.todayWord);
                                return (
                                  <button
                                    key={iso}
                                    type="button"
                                    disabled={busy}
                                    onClick={(e) => toggleHabitDay(h.id, iso, e)}
                                    title={`${dayInfo.weekday} ${iso}`}
                                    aria-label={`${ps.common.toggleHabitOn} ${h.name} ${ps.common.onDateWord} ${iso}`}
                                    className={`w-full h-10 sm:w-8 sm:h-8 rounded-md border flex items-center justify-center text-[10px] font-mono tabular-nums transition-colors ${
                                      done
                                        ? meta.activeBgClass
                                        : iso === selectedDate
                                          ? 'border-[#161615]/40 bg-[#F2F0EB] text-[#5C5B56] dark:border-ivory/40 dark:bg-[#202024] dark:text-[#A1A1AA]'
                                          : 'border-[#E4E2DC] bg-[#F2F0EB] text-[#6B6A64] hover:border-[#C9C6BE] dark:border-[#27272A] dark:bg-[#202024] dark:text-gray-soft dark:hover:border-[#3F3F46]'
                                    }`}
                                  >
                                    {done ? <Check className="w-3.5 h-3.5" /> : dayInfo.dayNum}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteHabit(h.id)}
                            className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-lg text-[#6B6A64] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#202024]"
                            aria-label={`${ps.common.deleteItemPrefix} ${h.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
};
