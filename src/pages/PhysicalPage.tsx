import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Barcode, Camera, Check, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../contexts/ConfettiContext.tsx';
import { apiRequest } from '../lib/api.ts';
import { applyToggledHabit, toggleHabitRequest } from '../lib/habits/habitActions.ts';
import { getStartOfWeekIso } from '../lib/calculations/progress.ts';
import { todayIso } from '../lib/utils/format.ts';
import { EmptyBlock, Panel, ProgressBar, SectionTitle, StatCell } from '../components/ui/Primitives.tsx';
import { CalorieRing } from '../components/physical/CalorieRing.tsx';
import { BarcodeScannerModal } from '../components/physical/BarcodeScannerModal.tsx';
import { AchievementsGallery } from '../components/physical/AchievementsGallery.tsx';
import { AchievementUnlockBanner } from '../components/physical/AchievementUnlockBanner.tsx';
import { AdBannerSlot } from '../components/ads/AdBannerSlot.tsx';
import {
  consumePendingSubTab,
  subscribeSubTabNavigation,
} from '../components/layout/NavView.ts';
import type { BodyMeasurementItem } from '../types/domain.ts';

const FitiaNutritionView = React.lazy(() =>
  import('../components/physical/FitiaNutritionView.tsx').then((m) => ({ default: m.FitiaNutritionView }))
);
const HevyWorkoutView = React.lazy(() =>
  import('../components/physical/HevyWorkoutView.tsx').then((m) => ({ default: m.HevyWorkoutView }))
);
const PhysicalHabitsView = React.lazy(() =>
  import('../components/physical/PhysicalHabitsView.tsx').then((m) => ({ default: m.PhysicalHabitsView }))
);

const PHYS_TABS = ['overview', 'workouts', 'nutrition', 'habits'] as const;
type PhysTab = (typeof PHYS_TABS)[number];
type BodySubTab = 'habits' | 'measurements' | 'badges';

export const PhysicalPage: React.FC = () => {
  const { data, setData, ensureDomainHistory, historyLoading } = useAuth();
  const { t, timezone } = useAppPreferences();
  const { celebrate } = useConfetti();
  const ps = t.physicalSuite;
  const [tab, setTab] = useState<PhysTab>(
    () => consumePendingSubTab('physical', PHYS_TABS) ?? 'overview'
  );
  const [bodySubTab, setBodySubTab] = useState<BodySubTab>('habits');
  const [openScanOnNutrition, setOpenScanOnNutrition] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [newlyUnlockedKeys, setNewlyUnlockedKeys] = useState<string[]>([]);
  const today = todayIso(timezone);
  const weekStart = getStartOfWeekIso(timezone);

  useEffect(() => {
    return subscribeSubTabNavigation('physical', PHYS_TABS, (subTab) => {
      setTab(subTab);
    });
  }, []);

  useEffect(() => {
    if (tab === 'habits' && bodySubTab === 'measurements') {
      void ensureDomainHistory('physical', { all: true });
    }
  }, [tab, bodySubTab, ensureDomainHistory]);

  // Measurement state
  const [mDate, setMDate] = useState(today);
  const [mWeight, setMWeight] = useState('');
  const [mWaist, setMWaist] = useState('');
  const [mChest, setMChest] = useState('');
  const [mArm, setMArm] = useState('');
  const [mCardio, setMCardio] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const metrics = useMemo(() => {
    if (!data) return null;
    const weekWorkouts = data.workouts.filter((w) => w.performedOn >= weekStart);
    const totalWeekVolume = weekWorkouts.reduce((s, w) => s + w.totalVolume, 0);

    const todayEntries = data.nutritionEntries.filter((n) => n.loggedOn === today);
    const todayMeals = todayEntries.filter(
      (n) => !(n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water')
    );
    const todayCals = todayMeals.reduce((s, n) => s + n.calories, 0);
    const todayProt = Math.round(todayMeals.reduce((s, n) => s + n.proteinG, 0) * 10) / 10;
    const todayCarbs = Math.round(todayMeals.reduce((s, n) => s + n.carbsG, 0) * 10) / 10;
    const todayFat = Math.round(todayMeals.reduce((s, n) => s + n.fatG, 0) * 10) / 10;
    const todayWater = todayEntries.reduce((s, n) => s + n.waterMl, 0);

    const physicalHabits = data.habits.filter((h) => h.pillar === 'physical');
    const physicalHabitsDoneToday = physicalHabits.filter((h) =>
      data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === today)
    ).length;

    return {
      weekWorkouts,
      totalWeekVolume,
      todayMeals,
      todayCals,
      todayProt,
      todayCarbs,
      todayFat,
      todayWater,
      physicalHabits,
      physicalHabitsDoneToday,
    };
  }, [data, today, weekStart]);

  if (!data || !metrics) return null;

  const handleToggleTodayHabit = async (habitId: number) => {
    setErrorMsg(null);
    try {
      const res = await toggleHabitRequest(habitId, { completedOn: today });
      setData((prev) => applyToggledHabit(prev, habitId, today, res));
      if (res.completed) {
        const unlocked = Boolean(res.newlyUnlocked && res.newlyUnlocked.length > 0);
        celebrate({
          xp: 15,
          confetti: unlocked,
          confettiPalette: unlocked ? 'gold' : 'default',
          sound: unlocked ? 'goal' : 'habit',
          mood: unlocked ? 'crown' : 'happy',
          label: unlocked ? ps.page.newBadgeUnlocked : undefined,
        });
      }
      if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
        setNewlyUnlockedKeys(res.newlyUnlocked);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || ps.page.habitUpdateError);
    }
  };

  const handleLogMeasurement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mWeight && !mWaist && !mChest && !mArm && !mCardio.trim()) {
      setErrorMsg(ps.page.measurementRequiredError);
      return;
    }
    setErrorMsg(null);
    try {
      const created = await apiRequest<BodyMeasurementItem>('/api/physical/measurements', {
        method: 'POST',
        body: JSON.stringify({
          measuredOn: mDate,
          weightKg: mWeight ? Number(mWeight) : null,
          waistCm: mWaist ? Number(mWaist) : null,
          chestCm: mChest ? Number(mChest) : null,
          armCm: mArm ? Number(mArm) : null,
          cardioMetric: mCardio.trim(),
        }),
      });
      setData((prev) => (prev ? { ...prev, bodyMeasurements: [created, ...prev.bodyMeasurements] } : prev));
      celebrate({ xp: 15, sound: 'xp' });
      setMWeight('');
      setMWaist('');
      setMChest('');
      setMArm('');
      setMCardio('');
    } catch (err: any) {
      setErrorMsg(err?.message || ps.page.measurementSaveError);
    }
  };

  const openBadges = () => {
    setBodySubTab('badges');
    setTab('habits');
  };

  const formatFitnessGoal = (goal: string) => {
    const map: Record<string, string> = {
      'Build strength & consistency': ps.page.fitnessGoals.buildStrengthConsistency,
      'Build muscle': ps.page.fitnessGoals.buildMuscle,
      'Improve cardiovascular fitness': ps.page.fitnessGoals.improveCardio,
      'Improve mobility & recovery': ps.page.fitnessGoals.improveMobility,
      'Gain or manage body weight': ps.page.fitnessGoals.manageWeight,
    };
    return map[goal] || goal;
  };

  const formatTrainingExp = (exp: string) => {
    const map: Record<string, string> = {
      Beginner: ps.page.trainingLevels.beginner,
      Intermediate: ps.page.trainingLevels.intermediate,
      Advanced: ps.page.trainingLevels.advanced,
    };
    return map[exp] || exp;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--pe-text)]">{t.physical.title}</h1>
          <p className="text-xs sm:text-sm text-[var(--pe-text-muted)]">
            {formatFitnessGoal(data.preferences.fitnessGoal)} · {formatTrainingExp(data.preferences.trainingExperience)}
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[var(--pe-inset)] border border-[var(--pe-border)] rounded-xl overflow-x-auto scrollbar-hide max-w-full">
          {(
            [
              { id: 'overview', label: t.physical.overview },
              { id: 'workouts', label: t.physical.workouts },
              { id: 'nutrition', label: t.physical.nutrition },
              { id: 'habits', label: ps.page.bodyHabitsTab },
            ] as Array<{ id: PhysTab; label: string }>
          ).map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setTab(tItem.id)}
              className={`px-3.5 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                tab === tItem.id
                  ? 'bg-[var(--pe-accent-teal)] text-white dark:text-navy'
                  : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
              }`}
            >
              {tItem.label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] text-xs dark:text-ivory">
          {errorMsg}
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-6">
          <AchievementUnlockBanner
            badgeKeys={newlyUnlockedKeys}
            onDismiss={() => setNewlyUnlockedKeys([])}
            onViewBadges={openBadges}
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setTab('workouts')}
              className="text-left block w-full rounded-2xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
            >
              <StatCell
                label={ps.page.weeklyWorkoutsLabel}
                value={`${metrics.weekWorkouts.length} / ${data.preferences.weeklyWorkoutTarget}`}
                detail={`${Math.round(metrics.totalWeekVolume)} ${data.preferences.weightUnit}`}
                accentClass="text-[var(--pe-accent-teal)]"
              />
            </button>
            <button
              type="button"
              onClick={() => setTab('nutrition')}
              className="text-left block w-full rounded-2xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
            >
              <StatCell
                label={ps.page.todayCaloriesLabel}
                value={`${metrics.todayCals} kcal`}
                detail={`${t.physical.target} ${data.preferences.dailyCalorieTarget} · P ${metrics.todayProt}g`}
              />
            </button>
            <button
              type="button"
              onClick={() => setTab('nutrition')}
              className="text-left block w-full rounded-2xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
            >
              <StatCell
                label={ps.page.waterTodayLabel}
                value={`${(metrics.todayWater / 1000).toFixed(1)} L`}
                detail={`${metrics.todayWater} ml`}
                accentClass="text-[var(--pe-accent-blue)]"
              />
            </button>
            <button
              type="button"
              onClick={() => {
                setBodySubTab('measurements');
                setTab('habits');
              }}
              className="text-left block w-full rounded-2xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
            >
              <StatCell
                label={ps.page.bodyWeightLabel}
                value={
                  data.bodyMeasurements.find((m) => m.weightKg !== null)?.weightKg
                    ? `${data.bodyMeasurements.find((m) => m.weightKg !== null)?.weightKg} ${data.preferences.weightUnit}`
                    : '—'
                }
                detail={ps.page.latestEntryLabel}
              />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-4">
              <SectionTitle
                title={ps.page.todayMacrosTitle}
                subtitle={`${data.preferences.dailyCalorieTarget} kcal · P ${data.preferences.dailyProteinTarget}g`}
                action={
                  <button
                    type="button"
                    onClick={() => setTab('nutrition')}
                    className="min-h-[44px] sm:min-h-0 inline-flex items-center text-xs font-medium text-[var(--pe-accent-teal)] hover:underline whitespace-nowrap"
                  >
                    {ps.page.openDiaryLabel}
                  </button>
                }
              />
              <div className="flex items-center gap-5">
                <CalorieRing
                  consumed={metrics.todayCals}
                  target={data.preferences.dailyCalorieTarget || 2200}
                  size={120}
                  strokeWidth={10}
                />
                <div className="flex-1 space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--pe-text-muted)]">{t.physical.protein}</span>
                      <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
                        {metrics.todayProt} / {data.preferences.dailyProteinTarget}g
                      </span>
                    </div>
                    <ProgressBar
                      percent={(metrics.todayProt / (data.preferences.dailyProteinTarget || 140)) * 100}
                      colorHex="var(--pe-accent-teal)"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--pe-text-muted)]">{t.physical.carbs}</span>
                      <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
                        {metrics.todayCarbs} / {data.preferences.dailyCarbsTarget || 240}g
                      </span>
                    </div>
                    <ProgressBar
                      percent={(metrics.todayCarbs / (data.preferences.dailyCarbsTarget || 240)) * 100}
                      colorHex="var(--pe-accent-blue)"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-[var(--pe-text-muted)]">{t.physical.fats}</span>
                      <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
                        {metrics.todayFat} / {data.preferences.dailyFatTarget || 70}g
                      </span>
                    </div>
                    <ProgressBar
                      percent={(metrics.todayFat / (data.preferences.dailyFatTarget || 70)) * 100}
                      colorHex="var(--pe-accent-amber)"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOpenScanOnNutrition(true);
                    setTab('nutrition');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 py-2 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-navy text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>{t.physical.scanMeal}</span>
                  {data.profile.planTier !== 'pro' && (
                    <span className="px-1 py-0.5 rounded bg-[var(--pe-text)] text-[var(--pe-canvas)] text-[9px] font-bold">
                      {t.physical.proBadge}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setBarcodeOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-[var(--pe-text)] hover:bg-[var(--pe-control)] text-xs font-semibold active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <Barcode className="w-4 h-4 shrink-0 text-[var(--pe-accent-teal)]" />
                  <span>{ps.page.barcodeShortLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('nutrition')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 py-2 rounded-xl bg-[var(--pe-text)] text-[var(--pe-canvas)] text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>{t.physical.addFood}</span>
                </button>
              </div>
            </Panel>

            <Panel className="lg:col-span-7 p-6">
              <SectionTitle
                title={ps.page.volumeTrendTitle}
                subtitle={ps.page.volumeTrendSubtitle}
                action={
                  <button
                    type="button"
                    onClick={() => setTab('workouts')}
                    className="min-h-[44px] sm:min-h-0 inline-flex items-center text-xs font-medium text-[var(--pe-accent-teal)] hover:underline whitespace-nowrap"
                  >
                    {ps.page.logWorkoutBtn}
                  </button>
                }
              />
              {data.workouts.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[...data.workouts].slice(0, 10).reverse().map((w) => ({
                        date: w.performedOn,
                        volume: w.totalVolume,
                        duration: w.durationMinutes,
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--pe-chart-tooltip-bg)',
                          borderColor: 'var(--pe-chart-tooltip-border)',
                          color: 'var(--pe-chart-tooltip-text)',
                          borderRadius: '12px',
                        }}
                      />
                      <Bar
                        dataKey="volume"
                        name={`${ps.page.volumeChartName} (${data.preferences.weightUnit})`}
                        fill="var(--pe-accent-teal)"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyBlock
                  title={ps.page.noWorkoutsTitle}
                  description={ps.page.noWorkoutsDesc}
                  actionLabel={ps.page.logWorkoutBtn}
                  onAction={() => setTab('workouts')}
                />
              )}
            </Panel>
          </div>

          <Panel className="p-5 sm:p-6 space-y-4">
            <SectionTitle
              title={t.physical.habitTracker.todayHabitsOverview}
              subtitle={`${metrics.physicalHabitsDoneToday} / ${metrics.physicalHabits.length} ${t.physical.habitTracker.completedCount}`}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setBodySubTab('habits');
                    setTab('habits');
                  }}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center text-xs font-medium text-[var(--pe-accent-teal)] hover:underline whitespace-nowrap"
                >
                  {t.physical.habitTracker.openHabits}
                </button>
              }
            />
            {metrics.physicalHabits.length === 0 ? (
              <EmptyBlock
                title={t.physical.habitTracker.emptyTitle}
                description={t.physical.habitTracker.emptyDesc}
                actionLabel={t.physical.habitTracker.openHabits}
                onAction={() => {
                  setBodySubTab('habits');
                  setTab('habits');
                }}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {metrics.physicalHabits.slice(0, 6).map((h) => {
                  const done = data.habitCompletions.some(
                    (c) => c.habitId === h.id && c.completedOn === today
                  );
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => handleToggleTodayHabit(h.id)}
                      className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 text-left transition-colors ${
                        done
                          ? 'bg-[var(--pe-control)] border-[var(--pe-accent-teal)] text-[var(--pe-accent-teal)]'
                          : 'bg-[var(--pe-inset)] border-[var(--pe-border)] text-[var(--pe-text)] hover:bg-[var(--pe-control)]'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          done
                            ? 'bg-[var(--pe-accent-teal)] border-[var(--pe-accent-teal)] text-white dark:text-navy'
                            : 'border-[var(--pe-border-strong)] bg-[var(--pe-surface)]'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-xs font-semibold truncate">{h.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </Panel>

          <AchievementsGallery compact onOpenFull={openBadges} />
        </div>
      )}

      {tab === 'workouts' && (
        <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--pe-text-muted)]">{ps.common.loading}</div>}>
          <HevyWorkoutView />
        </Suspense>
      )}

      {tab === 'nutrition' && (
        <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--pe-text-muted)]">{ps.common.loading}</div>}>
          <FitiaNutritionView
            initialOpenScan={openScanOnNutrition}
            onConsumedInitialScan={() => setOpenScanOnNutrition(false)}
          />
        </Suspense>
      )}

      {tab === 'habits' && (
        <div className="space-y-5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            {(
              [
                { id: 'habits', label: t.physical.habits },
                { id: 'measurements', label: t.physical.measurements },
                { id: 'badges', label: t.physical.achievements.badgesTitle },
              ] as Array<{ id: BodySubTab; label: string }>
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setBodySubTab(sub.id)}
                className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  bodySubTab === sub.id
                    ? 'bg-[var(--pe-surface)] text-[var(--pe-text)] shadow-xs'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {bodySubTab === 'habits' && (
            <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--pe-text-muted)]">{ps.common.loading}</div>}>
              <PhysicalHabitsView />
            </Suspense>
          )}

          {bodySubTab === 'badges' && <AchievementsGallery />}

          {bodySubTab === 'measurements' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Panel className="lg:col-span-4 p-5 space-y-4">
                <h3 className="font-display text-base font-semibold text-[var(--pe-text)]">
                  {ps.page.logMeasurementsTitle}
                </h3>
                <form onSubmit={handleLogMeasurement} className="space-y-3">
                  <input
                    type="date"
                    value={mDate}
                    onChange={(e) => setMDate(e.target.value)}
                    className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.1"
                      value={mWeight}
                      onChange={(e) => setMWeight(e.target.value)}
                      placeholder={`${ps.page.weightLabel} (${data.preferences.weightUnit})`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={mWaist}
                      onChange={(e) => setMWaist(e.target.value)}
                      placeholder={ps.page.waistPlaceholder}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={mChest}
                      onChange={(e) => setMChest(e.target.value)}
                      placeholder={ps.page.chestPlaceholder}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                    />
                    <input
                      type="number"
                      step="0.1"
                      value={mArm}
                      onChange={(e) => setMArm(e.target.value)}
                      placeholder={ps.page.armPlaceholder}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                    />
                  </div>
                  <input
                    type="text"
                    value={mCardio}
                    onChange={(e) => setMCardio(e.target.value)}
                    placeholder={ps.page.cardioPlaceholder}
                    className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[48px] py-2.5 rounded-lg bg-[var(--pe-text)] text-[var(--pe-canvas)] hover:opacity-90 text-xs font-semibold transition-opacity"
                  >
                    {ps.page.saveMeasurementsBtn}
                  </button>
                </form>
              </Panel>

              <Panel className="lg:col-span-8 p-6 space-y-5">
                <SectionTitle
                  title={ps.page.measurementHistoryTitle}
                  subtitle={historyLoading.physical ? ps.common.loadingHistory : ps.page.observedOverTime}
                />
                {data.bodyMeasurements.filter((m) => m.weightKg !== null).length > 1 ? (
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={[...data.bodyMeasurements]
                          .filter((m) => m.weightKg !== null)
                          .reverse()}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                        <XAxis dataKey="measuredOn" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--pe-chart-tooltip-bg)',
                            borderColor: 'var(--pe-chart-tooltip-border)',
                            color: 'var(--pe-chart-tooltip-text)',
                            borderRadius: '10px',
                          }}
                        />
                        <Line type="monotone" dataKey="weightKg" name={`${ps.page.weightLabel} (${data.preferences.weightUnit})`} stroke="var(--pe-accent-teal)" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--pe-text-muted)]">
                    {ps.page.logTwoWeightsHint}
                  </p>
                )}

                <div className="divide-y divide-[var(--pe-border)]">
                  {data.bodyMeasurements.map((m) => (
                    <div key={m.id} className="py-2.5 flex flex-wrap justify-between text-xs text-[var(--pe-text-secondary)] tabular-nums">
                      <span className="font-mono text-[var(--pe-text-muted)]">{m.measuredOn}</span>
                      <span>
                        {m.weightKg !== null ? `${ps.page.weightLabel} ${m.weightKg}${data.preferences.weightUnit}` : ''}
                        {m.waistCm !== null ? ` · ${ps.page.waistShort} ${m.waistCm}cm` : ''}
                        {m.chestCm !== null ? ` · ${ps.page.chestShort} ${m.chestCm}cm` : ''}
                        {m.armCm !== null ? ` · ${ps.page.armShort} ${m.armCm}cm` : ''}
                        {m.cardioMetric ? ` · ${m.cardioMetric}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}
        </div>
      )}

      {tab !== 'nutrition' && <AdBannerSlot placement="physical" compact />}

      <BarcodeScannerModal open={barcodeOpen} onClose={() => setBarcodeOpen(false)} />
    </div>
  );
};
