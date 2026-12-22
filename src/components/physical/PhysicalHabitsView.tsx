import React, { useMemo, useState } from 'react';
import {
  Check,
  Droplets,
  Flame,
  Footprints,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Trash2,
  Wind,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  applyCreatedHabit,
  applyDeletedHabit,
  applyToggledHabit,
  createHabitRequest,
  deleteHabitRequest,
  toggleHabitRequest,
} from '../../lib/habits/habitActions.ts';
import { shiftIsoDate } from '../../lib/utils/day.ts';
import { todayIso } from '../../lib/utils/format.ts';
import { EmptyBlock, Panel, ProgressBar, SectionTitle } from '../ui/Primitives.tsx';
import { AchievementsGallery } from './AchievementsGallery.tsx';
import { AchievementUnlockBanner } from './AchievementUnlockBanner.tsx';
import type {
  AppLanguage,
  HabitCompletionItem,
  NutritionEntryItem,
  UserAchievementItem,
} from '../../types/domain.ts';

const WATER_GOAL_ML = 2500;

interface HabitPreset {
  id: string;
  frequencyTargetPerWeek: number;
  icon: 'water' | 'meditation' | 'steps' | 'mobility' | 'sun' | 'sleep';
  names: Record<AppLanguage, string>;
}

const PHYSICAL_HABIT_PRESETS: HabitPreset[] = [
  {
    id: 'water-intake',
    frequencyTargetPerWeek: 7,
    icon: 'water',
    names: {
      es: 'Tomar 2.5L de agua',
      en: 'Drink 2.5L Water',
      pt: 'Beber 2.5L de Água',
      fr: 'Boire 2.5L d’eau',
      de: '2,5L Wasser trinken',
      it: 'Bere 2.5L d’acqua',
    },
  },
  {
    id: 'meditation',
    frequencyTargetPerWeek: 7,
    icon: 'meditation',
    names: {
      es: 'Meditación y respiración (10 min)',
      en: '10 min Meditation / Breathwork',
      pt: 'Meditação 10 min',
      fr: 'Méditation 10 min',
      de: '10 Min. Meditation',
      it: 'Meditazione 10 min',
    },
  },
  {
    id: 'daily-steps',
    frequencyTargetPerWeek: 6,
    icon: 'steps',
    names: {
      es: '8,000+ pasos diarios',
      en: '8,000+ Daily Steps',
      pt: '8.000+ Passos Diários',
      fr: '8 000+ pas par jour',
      de: '8.000+ Schritte täglich',
      it: '8.000+ passi al giorno',
    },
  },
  {
    id: 'mobility',
    frequencyTargetPerWeek: 5,
    icon: 'mobility',
    names: {
      es: 'Movilidad y estiramientos (10 min)',
      en: '10 min Mobility & Stretching',
      pt: 'Mobilidade e Alongamento (10 min)',
      fr: 'Mobilité & Étirements (10 min)',
      de: '10 Min. Mobilität & Dehnen',
      it: 'Mobilità e Stretching (10 min)',
    },
  },
  {
    id: 'morning-sunlight',
    frequencyTargetPerWeek: 6,
    icon: 'sun',
    names: {
      es: '15 min de luz solar matutina',
      en: '15 min Morning Sunlight',
      pt: '15 min de Sol Matinal',
      fr: '15 min de lumière matinale',
      de: '15 Min. Morgenlicht',
      it: '15 min di luce mattutina',
    },
  },
  {
    id: 'sleep-winddown',
    frequencyTargetPerWeek: 7,
    icon: 'sleep',
    names: {
      es: 'Higiene del sueño (sin pantallas 30m)',
      en: 'Screen-Free Sleep Wind-Down',
      pt: 'Higiene do Sono (sem telas)',
      fr: 'Routine sommeil sans écran',
      de: 'Schlaf-Routine ohne Bildschirm',
      it: 'Routine sonno senza schermi',
    },
  },
];

function formatDayPill(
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

function calculateStreak(habitId: number, completions: HabitCompletionItem[], referenceDate: string): number {
  const dateSet = new Set(
    completions.filter((c) => c.habitId === habitId).map((c) => c.completedOn)
  );
  let streak = 0;
  let cursor = referenceDate;
  if (!dateSet.has(cursor)) {
    // Allow ongoing streak if yesterday was completed
    const yesterday = shiftIsoDate(referenceDate, -1);
    if (!dateSet.has(yesterday)) return 0;
    cursor = yesterday;
  }
  while (dateSet.has(cursor) && streak < 365) {
    streak++;
    cursor = shiftIsoDate(cursor, -1);
  }
  return streak;
}

function renderPresetIcon(icon: HabitPreset['icon']) {
  switch (icon) {
    case 'water':
      return <Droplets className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />;
    case 'meditation':
      return <Wind className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />;
    case 'steps':
      return <Footprints className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />;
    case 'sun':
      return <Sun className="w-4 h-4 text-[#B45309] dark:text-[#FBBF24] shrink-0" />;
    case 'sleep':
      return <Moon className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />;
    default:
      return <Flame className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />;
  }
}

export const PhysicalHabitsView: React.FC = () => {
  const { data, setData } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const ps = t.physicalSuite;
  const ht = t.physical.habitTracker;
  const today = todayIso(timezone);

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [pillarFilter, setPillarFilter] = useState<'physical' | 'all'>('physical');
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitTarget, setNewHabitTarget] = useState<number>(7);
  const [creating, setCreating] = useState(false);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [waterLogging, setWaterLogging] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [newlyUnlockedKeys, setNewlyUnlockedKeys] = useState<string[]>([]);

  const last7Days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => shiftIsoDate(today, i - 6)),
    [today]
  );

  const last14Days = useMemo(
    () => Array.from({ length: 14 }, (_, i) => shiftIsoDate(today, i - 13)),
    [today]
  );

  const visibleHabits = useMemo(() => {
    const list = data?.habits ?? [];
    if (pillarFilter === 'physical') {
      return list.filter((h) => h.pillar === 'physical');
    }
    return list;
  }, [data?.habits, pillarFilter]);

  const summary = useMemo(() => {
    const completions = data?.habitCompletions ?? [];
    const totalHabits = visibleHabits.length;
    const completedOnSelected = visibleHabits.filter((h) =>
      completions.some((c) => c.habitId === h.id && c.completedOn === selectedDate)
    ).length;

    const weeklyExpected = visibleHabits.reduce((sum, h) => sum + h.frequencyTargetPerWeek, 0);
    const weeklyDone = visibleHabits.reduce((sum, h) => {
      const done7 = last7Days.filter((d) =>
        completions.some((c) => c.habitId === h.id && c.completedOn === d)
      ).length;
      return sum + done7;
    }, 0);

    const bestStreak = visibleHabits.reduce(
      (max, h) => Math.max(max, calculateStreak(h.id, completions, today)),
      0
    );

    const waterForSelected = (data?.nutritionEntries ?? [])
      .filter((n) => n.loggedOn === selectedDate && n.waterMl > 0)
      .reduce((s, n) => s + n.waterMl, 0);

    const visibleIds = new Set(visibleHabits.map((h) => h.id));
    const trend14 = last14Days.map((iso) => ({
      date: iso.slice(5),
      completed: completions.filter((c) => c.completedOn === iso && visibleIds.has(c.habitId)).length,
    }));

    return {
      totalHabits,
      completedOnSelected,
      selectedPct: totalHabits > 0 ? Math.round((completedOnSelected / totalHabits) * 100) : 0,
      weeklyPct: weeklyExpected > 0 ? Math.min(100, Math.round((weeklyDone / weeklyExpected) * 100)) : 0,
      weeklyDone,
      weeklyExpected,
      bestStreak,
      waterForSelected,
      trend14,
    };
  }, [data?.habitCompletions, data?.nutritionEntries, last14Days, last7Days, selectedDate, today, visibleHabits]);

  if (!data) return null;

  const createHabit = async (name: string, frequencyTargetPerWeek: number) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCreating(true);
    setErrorMsg(null);
    try {
      const created = await createHabitRequest({
        pillar: 'physical',
        name: trimmed,
        frequencyTargetPerWeek: Math.max(1, Math.min(7, frequencyTargetPerWeek)),
      });
      setData((prev) => applyCreatedHabit(prev, created));
    } catch (err: any) {
      setErrorMsg(err?.message || ps.habits.createHabitError);
    } finally {
      setCreating(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    await createHabit(newHabitName, newHabitTarget);
    setNewHabitName('');
  };

  const toggleHabitDay = async (habitId: number, dateIso: string, noteText = '') => {
    const key = `${habitId}-${dateIso}`;
    setTogglingKey(key);
    setErrorMsg(null);
    try {
      const res = await toggleHabitRequest(habitId, {
        completedOn: dateIso,
        notes: noteText.trim(),
      });
      setData((prev) => applyToggledHabit(prev, habitId, dateIso, res));
      if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
        setNewlyUnlockedKeys(res.newlyUnlocked);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || ps.habits.updateHabitError);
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
      setErrorMsg(err?.message || ps.habits.deleteHabitError);
    }
  };

  const handleQuickWater = async (ml: number) => {
    setWaterLogging(true);
    setErrorMsg(null);
    try {
      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: selectedDate,
          mealType: 'snack',
          foodName: 'Water',
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          waterMl: ml,
          notes: 'Habit hydration quick log',
        }),
      });
      const evalRes = await apiRequest<{
        achievements: UserAchievementItem[];
        newlyUnlocked: string[];
      }>('/api/physical/achievements/evaluate', { method: 'POST' }).catch(() => null);

      setData((prev) =>
        prev
          ? {
              ...prev,
              nutritionEntries: [created, ...prev.nutritionEntries],
              ...(evalRes?.achievements ? { achievements: evalRes.achievements } : {}),
            }
          : prev
      );
      if (evalRes?.newlyUnlocked && evalRes.newlyUnlocked.length > 0) {
        setNewlyUnlockedKeys(evalRes.newlyUnlocked);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || ps.habits.hydrationLogError);
    } finally {
      setWaterLogging(false);
    }
  };

  const existingNamesLower = new Set(data.habits.map((h) => h.name.trim().toLowerCase()));

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header + Pillar Scope Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#161615] dark:text-ivory">{ht.title}</h2>
          <p className="text-xs sm:text-sm text-[#6B6A64] dark:text-gray-soft">{ht.subtitle}</p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F2F0EB] dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPillarFilter('physical')}
            className={`min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              pillarFilter === 'physical'
                ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy'
                : 'text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
            }`}
          >
            {ht.showPhysicalOnly}
          </button>
          <button
            type="button"
            onClick={() => setPillarFilter('all')}
            className={`min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              pillarFilter === 'all'
                ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy'
                : 'text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
            }`}
          >
            {ht.showAllPillars}
          </button>
        </div>
      </div>

      {/* 7-Day Mobile-Friendly Date Scroller */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1">
        {last7Days.map((iso) => {
          const p = formatDayPill(iso, today, language, ps.common.todayWord);
          const active = iso === selectedDate;
          const dayCount = visibleHabits.filter((h) =>
            data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === iso)
          ).length;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => setSelectedDate(iso)}
              className={`min-h-[52px] min-w-[56px] px-3 py-1.5 rounded-2xl flex flex-col items-center justify-center transition-all shrink-0 ${
                active
                  ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy'
                  : 'bg-white border border-[#E4E2DC] text-[#5C5B56] hover:bg-[#F2F0EB] dark:bg-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:bg-[#202024]'
              }`}
            >
              <span className={`text-[10px] font-medium ${active ? 'text-white/85 dark:text-navy/80' : 'text-[#6B6A64] dark:text-gray-soft'}`}>
                {p.weekday}
              </span>
              <span className="font-display text-sm font-bold tabular-nums leading-tight mt-0.5">{p.dayNum}</span>
              <span
                className={`text-[10px] font-mono tabular-nums ${
                  active
                    ? 'text-white/90 dark:text-navy/85'
                    : dayCount > 0
                      ? 'text-teal-deep dark:text-teal-muted'
                      : 'text-[#6B6A64] dark:text-gray-soft/60'
                }`}
              >
                {dayCount}/{visibleHabits.length}
              </span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl border border-[#B45309]/50 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/50 dark:bg-[#261F13] text-xs dark:text-[#FBBF24]">
          {errorMsg}
        </div>
      )}

      <AchievementUnlockBanner
        badgeKeys={newlyUnlockedKeys}
        onDismiss={() => setNewlyUnlockedKeys([])}
        onViewBadges={() => {
          document.getElementById('achievements-gallery')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Summary KPI Row + Quick Hydration Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <Panel className="lg:col-span-7 p-5 grid grid-cols-3 gap-4 items-center">
          <div>
            <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{ht.todayProgress}</div>
            <div className="font-display text-2xl font-bold text-teal-deep dark:text-teal-muted tabular-nums mt-1">
              {summary.completedOnSelected}/{summary.totalHabits}
            </div>
            <div className="text-xs text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums mt-0.5">
              {summary.selectedPct}% {ht.completedCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{ht.weeklyPace}</div>
            <div className="font-display text-2xl font-bold text-[#161615] dark:text-ivory tabular-nums mt-1">
              {summary.weeklyPct}%
            </div>
            <div className="text-xs text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums mt-0.5">
              {summary.weeklyDone}/{summary.weeklyExpected}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{ht.currentStreak}</div>
            <div className="font-display text-2xl font-bold text-[#B45309] dark:text-[#FBBF24] tabular-nums mt-1">
              {summary.bestStreak}
              {ht.daysUnit}
            </div>
            <div className="text-xs text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums mt-0.5">{selectedDate}</div>
          </div>
          <div className="col-span-3 pt-1">
            <ProgressBar percent={summary.selectedPct} colorHex="var(--pe-accent-teal)" />
          </div>
        </Panel>

        <Panel className="lg:col-span-5 p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Droplets className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#161615] dark:text-ivory truncate">{ht.hydrationQuickTitle}</div>
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft truncate">{ht.hydrationQuickSub}</div>
              </div>
            </div>
            <div className="font-mono text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums shrink-0">
              {summary.waterForSelected} / {WATER_GOAL_ML} ml
            </div>
          </div>
          <ProgressBar percent={(summary.waterForSelected / WATER_GOAL_ML) * 100} colorHex="var(--pe-accent-blue)" />
          <div className="grid grid-cols-3 gap-2">
            {[250, 500, 750].map((ml) => (
              <button
                key={ml}
                type="button"
                disabled={waterLogging}
                onClick={() => handleQuickWater(ml)}
                className="min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] text-xs font-semibold dark:text-ivory dark:hover:bg-[#29292E] active:scale-[0.98] transition-all tabular-nums disabled:opacity-50"
              >
                +{ml}ml
              </button>
            ))}
          </div>
        </Panel>
      </div>

      {/* Main Split: Daily Checklist + Create/Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left: Selected Day Checklist */}
        <Panel className="lg:col-span-7 p-5 sm:p-6 space-y-4">
          <SectionTitle
            title={`${ht.dailyChecklist} · ${selectedDate === today ? formatDayPill(today, today, language, ps.common.todayWord).weekday : selectedDate}`}
            subtitle={`${summary.completedOnSelected} / ${summary.totalHabits} ${ht.completedCount}`}
          />

          {visibleHabits.length === 0 ? (
            <EmptyBlock title={ht.emptyTitle} description={ht.emptyDesc} />
          ) : (
            <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
              {visibleHabits.map((h) => {
                const completion = data.habitCompletions.find(
                  (c) => c.habitId === h.id && c.completedOn === selectedDate
                );
                const done = Boolean(completion);
                const weekDone = last7Days.filter((d) =>
                  data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d)
                ).length;
                const streak = calculateStreak(h.id, data.habitCompletions, today);
                const isToggling = togglingKey === `${h.id}-${selectedDate}`;

                return (
                  <div key={h.id} className="py-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => toggleHabitDay(h.id, selectedDate, noteDrafts[h.id] ?? '')}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left min-h-[44px]"
                      >
                        <span
                          className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
                              : 'bg-[#F2F0EB] border-[#C9C5BC] dark:bg-[#202024] dark:border-[#3F3F46] text-transparent hover:border-teal-deep dark:hover:border-teal-muted'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-sm font-semibold truncate ${
                              done ? 'text-teal-deep dark:text-teal-muted' : 'text-[#161615] dark:text-ivory'
                            }`}
                          >
                            {h.name}
                          </div>
                          <div className="text-xs text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums flex items-center gap-1.5">
                            <span>
                              {h.pillar === 'economic'
                                ? t.dailyHabits.economic
                                : h.pillar === 'physical'
                                  ? t.dailyHabits.physical
                                  : h.pillar === 'mental'
                                    ? t.dailyHabits.mental
                                    : h.pillar}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {weekDone}/{h.frequencyTargetPerWeek}
                            </span>
                            {streak > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#B45309] dark:text-[#FBBF24]">
                                  {streak}
                                  {ht.daysUnit}
                                </span>
                              </>
                            )}
                            {completion?.notes && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-sans text-[#5C5B56] dark:text-[#A1A1AA] truncate">{completion.notes}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteHabit(h.id)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B6A64] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#202024] shrink-0"
                        aria-label={`${ps.common.deleteItemPrefix} ${h.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {!done && (
                      <div className="flex items-center gap-2 pl-10">
                        <input
                          type="text"
                          value={noteDrafts[h.id] ?? ''}
                          onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [h.id]: e.target.value }))}
                          placeholder={ht.notePlaceholder}
                          className="flex-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs border rounded-xl"
                        />
                        <button
                          type="button"
                          disabled={isToggling}
                          onClick={() => {
                            const note = noteDrafts[h.id] ?? '';
                            toggleHabitDay(h.id, selectedDate, note);
                            setNoteDrafts((prev) => ({ ...prev, [h.id]: '' }));
                          }}
                          className="min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F2F0EB] border border-[#E4E2DC] text-teal-deep hover:bg-[#E7E4DC] dark:bg-[#202024] dark:border-[#3F3F46] text-xs font-semibold dark:text-teal-muted dark:hover:bg-[#29292E] whitespace-nowrap"
                        >
                          {ht.saveNote}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        {/* Right: Quick-Start Presets + Custom Habit Creator */}
        <div className="lg:col-span-5 space-y-5">
          <Panel className="p-5 space-y-3.5">
            <SectionTitle title={ht.quickTemplates} />
            <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
              {PHYSICAL_HABIT_PRESETS.map((preset) => {
                const label = preset.names[language] || preset.names.en;
                const alreadyAdded = existingNamesLower.has(label.trim().toLowerCase());
                return (
                  <div key={preset.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {renderPresetIcon(preset.icon)}
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-medium text-[#161615] dark:text-ivory truncate">{label}</div>
                        <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums">
                          {preset.frequencyTargetPerWeek}× / {ps.common.wkShort}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={creating || alreadyAdded}
                      onClick={() => createHabit(label, preset.frequencyTargetPerWeek)}
                      className={`min-h-[44px] sm:min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        alreadyAdded
                          ? 'bg-[#F2F0EB] text-teal-deep border border-teal-deep/40 dark:bg-[#202024] dark:text-teal-muted dark:border-teal-muted/40'
                          : 'bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7]'
                      }`}
                    >
                      {alreadyAdded ? ht.addedLabel : `+ ${ht.addTemplate}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel className="p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-deep dark:text-teal-muted" />
              <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">{ht.createHabit}</h3>
            </div>
            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <input
                type="text"
                required
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                placeholder={ht.habitNamePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm border rounded-xl"
              />
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs text-[#6B6A64] dark:text-gray-soft" htmlFor="physical-habit-target">
                  {ht.daysPerWeek}
                </label>
                <div className="flex items-center gap-1" id="physical-habit-target">
                  {[3, 5, 6, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setNewHabitTarget(d)}
                      className={`min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] px-2.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors ${
                        newHabitTarget === d
                          ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy'
                          : 'bg-[#F2F0EB] border border-[#E4E2DC] text-[#5C5B56] dark:bg-[#202024] dark:border-[#27272A] dark:text-[#A1A1AA]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                disabled={creating || !newHabitName.trim()}
                className="w-full min-h-[44px] py-2.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy text-xs font-bold dark:hover:bg-[#25A882] disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{ht.addHabitBtn}</span>
              </button>
            </form>
          </Panel>
        </div>
      </div>

      {/* 7-Day Consistency Matrix + 14-Day Completion Trend */}
      {visibleHabits.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          <Panel className="lg:col-span-7 p-5 sm:p-6 space-y-4">
            <SectionTitle title={ht.weeklyMatrixTitle} subtitle={ht.weeklyMatrixSub} />

            {/* Mobile 7-Day Tap Grid */}
            <div className="md:hidden divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
              {visibleHabits.map((h) => {
                const weekDone = last7Days.filter((d) =>
                  data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d)
                ).length;
                return (
                  <div key={h.id} className="py-3 space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-[#161615] dark:text-ivory truncate">{h.name}</span>
                      <span className="text-xs font-mono text-[#6B6A64] dark:text-gray-soft tabular-nums shrink-0">
                        {weekDone}/{h.frequencyTargetPerWeek}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {last7Days.map((d) => {
                        const done = data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleHabitDay(h.id, d)}
                            aria-label={`${ps.common.toggleHabitOn} ${h.name} ${ps.common.onDateWord} ${d}`}
                            className={`min-h-[44px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono tabular-nums transition-colors ${
                              done
                                ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy font-bold'
                                : 'bg-[#F2F0EB] border-[#E4E2DC] text-[#6B6A64] dark:bg-[#202024] dark:border-[#27272A] dark:text-gray-soft'
                            }`}
                          >
                            <span>{d.slice(8)}</span>
                            {done && <Check className="w-3 h-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop 7-Day Matrix */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E4E2DC] dark:border-[#27272A] text-xs text-[#6B6A64] dark:text-gray-soft">
                    <th className="py-2 text-left font-medium">{ht.dailyChecklist}</th>
                    {last7Days.map((d) => (
                      <th key={d} className="py-2 text-center font-mono font-normal">
                        {d.slice(5)}
                      </th>
                    ))}
                    <th className="py-2 text-right font-medium">{ht.weeklyPace}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                  {visibleHabits.map((h) => {
                    const weekDone = last7Days.filter((d) =>
                      data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d)
                    ).length;
                    return (
                      <tr key={h.id}>
                        <td className="py-3 pr-3 font-medium text-[#161615] dark:text-ivory max-w-[200px] truncate">{h.name}</td>
                        {last7Days.map((d) => {
                          const done = data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d);
                          return (
                            <td key={d} className="py-3 text-center">
                              <button
                                type="button"
                                onClick={() => toggleHabitDay(h.id, d)}
                                aria-label={`${ps.common.toggleHabitOn} ${h.name} ${ps.common.onDateWord} ${d}`}
                                className={`w-9 h-9 rounded-lg border inline-flex items-center justify-center transition-colors ${
                                  done
                                    ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
                                    : 'border-[#E4E2DC] bg-[#F2F0EB] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:hover:bg-[#29292E]'
                                }`}
                              >
                                {done && <Check className="w-4 h-4" />}
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-3 text-right font-mono text-xs tabular-nums text-[#5C5B56] dark:text-[#A1A1AA]">
                          {weekDone}/{h.frequencyTargetPerWeek}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-4">
            <SectionTitle title={ht.trend14Title} subtitle={ht.trend14Sub} />
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.trend14}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--pe-chart-tooltip-bg)',
                      borderColor: 'var(--pe-chart-tooltip-border)',
                      color: 'var(--pe-chart-tooltip-text)',
                      borderRadius: '12px',
                    }}
                  />
                  <Bar dataKey="completed" name={ht.completedCount} fill="var(--pe-accent-teal)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>
      )}

      {/* Milestone Badges & Digital Achievements */}
      <AchievementsGallery />
    </div>
  );
};
