import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  EASE_IN_FAST,
  EASE_OUT_EXPO,
  SPRING_LAYOUT,
  SPRING_SNAPPY,
  staggerDelay,
} from '../lib/motion/presets.ts';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Barcode,
  Check,
  CheckSquare,
  Droplets,
  Dumbbell,
  EyeOff,
  Flame,
  GripVertical,
  Landmark,
  Pause,
  Play,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  Timer,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../contexts/ConfettiContext.tsx';
import { apiRequest } from '../lib/api.ts';
import { computeAdaptiveInsights, computeNextMove, getStartOfWeekIso } from '../lib/calculations/progress.ts';
import {
  formatCountdown,
  pauseFocusTimer,
  startFocusTimer,
  useFocusTimer,
} from '../lib/focus/focusTimer.ts';
import { shiftIsoDate } from '../lib/utils/day.ts';
import { currentMonthKey, formatCents, formatDisplayDate, todayIso } from '../lib/utils/format.ts';
import { multiplyCentsByFactor, sumCents } from '../lib/utils/money.ts';
import { EmptyBlock, MetricRing, Panel } from '../components/ui/Primitives.tsx';
import { AdBannerSlot } from '../components/ads/AdBannerSlot.tsx';
import { DailyHabitTracker } from '../components/habits/DailyHabitTracker.tsx';
import { WeeklyProgressCard } from '../components/dashboard/WeeklyProgressCard.tsx';
import { SmartCheckInCard } from '../components/dashboard/SmartCheckInCard.tsx';
import { DailyQuestsCard } from '../components/gamification/DailyQuestsCard.tsx';
import { StreakHeader } from '../components/retention/StreakHeader.tsx';
import { StreakCalendarHeatmap } from '../components/retention/StreakCalendarHeatmap.tsx';
import { ProgressShareCard } from '../components/retention/ProgressShareCard.tsx';
import { FriendsLeaderboardCard } from '../components/retention/FriendsLeaderboardCard.tsx';
import { DailyAffirmationDisplay } from '../components/dashboard/DailyAffirmationDisplay.tsx';
import { FirstWinCard } from '../components/dashboard/FirstWinCard.tsx';
import { BiometricSetupNudge } from '../components/dashboard/BiometricSetupNudge.tsx';
import { CrossPillarInsightsCard } from '../components/dashboard/CrossPillarInsightsCard.tsx';
import { QuickAnalyticsOverviewCard } from '../components/dashboard/QuickAnalyticsOverviewCard.tsx';
import { WeeklyBriefingCard } from '../components/dashboard/WeeklyBriefingCard.tsx';
import { DashboardCustomizerPanel } from '../components/dashboard/DashboardCustomizerPanel.tsx';
import { HOME_TABS_COPY, type DashboardHomeTab } from '../lib/dashboard/homeTabs.ts';
import {
  getWidgetsForZone,
  moveWidgetToTarget,
  moveWidgetWithinZone,
  normalizeDashboardLayout,
  setWidgetVisibility,
  setWidgetZone,
} from '../lib/dashboard/widgets.ts';
import { triggerQuickAddSheet } from '../components/mobile/QuickAddSheet.tsx';
import { navigateToSection, type NavView } from '../components/layout/NavView.ts';
import type {
  DashboardLayoutConfig,
  DashboardWidgetConfig,
  DashboardWidgetId,
  DashboardWidgetZone,
  NutritionEntryItem,
  TaskItem,
  WorkspacePatch,
} from '../types/domain.ts';

interface DashboardPageProps {
  onNavigate: (view: NavView) => void;
}

type FocusPanelTab = 'habits' | 'tasks' | 'trend';

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { data, setData, syncWorkspaceSilent, applyWorkspacePatch } = useAuth();
  const { language, timezone, accessibility, t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const d = t.core.dashboard;
  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  const [homeTab, setHomeTab] = useState<DashboardHomeTab>(() => {
    try {
      const saved = window.sessionStorage.getItem('kairos_home_tab');
      if (saved === 'today' || saved === 'insights' || saved === 'social') {
        return saved;
      }
    } catch {
      // ignore storage unavailable
    }
    return 'today';
  });
  const [focusTab, setFocusTab] = useState<FocusPanelTab>('habits');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPillar, setNewTaskPillar] = useState<'economic' | 'physical' | 'mental'>('mental');
  const [submittingTask, setSubmittingTask] = useState(false);
  const [taskBusyId, setTaskBusyId] = useState<number | null>(null);
  const [quickWaterBusy, setQuickWaterBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [habitTrendFilter, setHabitTrendFilter] = useState<'all' | 'economic' | 'physical' | 'mental'>('all');
  const [customizing, setCustomizing] = useState(false);
  const [savingLayout, setSavingLayout] = useState(false);
  const [layoutDraft, setLayoutDraft] = useState<DashboardLayoutConfig>(() =>
    normalizeDashboardLayout(data?.preferences.dashboardLayout)
  );
  const [draggedWidgetId, setDraggedWidgetId] = useState<DashboardWidgetId | null>(null);
  const [dragOverWidgetId, setDragOverWidgetId] = useState<DashboardWidgetId | null>(null);
  const latestLayoutSeqRef = useRef(0);
  const focusTimer = useFocusTimer();

  const today = todayIso(timezone);
  const weekStart = getStartOfWeekIso(timezone);
  const monthKey = currentMonthKey(timezone);

  useEffect(() => {
    try {
      window.sessionStorage.setItem('kairos_home_tab', homeTab);
    } catch {
      // ignore
    }
  }, [homeTab]);

  useEffect(() => {
    const onSetHomeTab = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: DashboardHomeTab }>).detail;
      if (detail?.tab === 'today' || detail?.tab === 'insights' || detail?.tab === 'social') {
        setCustomizing(false);
        setHomeTab(detail.tab);
      }
    };
    window.addEventListener('kairos:set-home-tab', onSetHomeTab);
    return () => window.removeEventListener('kairos:set-home-tab', onSetHomeTab);
  }, []);

  useEffect(() => {
    if (data?.preferences.dashboardLayout) {
      setLayoutDraft(normalizeDashboardLayout(data.preferences.dashboardLayout));
    }
  }, [data?.preferences.dashboardLayout]);

  const nextMove = useMemo(() => (data ? computeNextMove(data, undefined, language) : null), [data, language]);
  const adaptiveInsights = useMemo(
    () => (data ? computeAdaptiveInsights(data, undefined, language) : []),
    [data, language]
  );

  const habitTrend30 = useMemo(() => {
    if (!data) {
      return { series: [], totalCompletions: 0, avgPerDay: 0, peakDay: 0 };
    }
    const matchingHabits = data.habits.filter((h) =>
      habitTrendFilter === 'all' ? true : h.pillar === habitTrendFilter
    );
    const matchingHabitIds = new Set(matchingHabits.map((h) => h.id));

    const countsByDate = new Map<string, number>();
    for (const c of data.habitCompletions) {
      if (!matchingHabitIds.has(c.habitId)) continue;
      countsByDate.set(c.completedOn, (countsByDate.get(c.completedOn) ?? 0) + 1);
    }

    const series = Array.from({ length: 30 }, (_, idx) => {
      const iso = shiftIsoDate(today, idx - 29);
      const count = countsByDate.get(iso) ?? 0;
      const [y = 1970, m = 1, dayNum = 1] = iso.split('-').map(Number);
      const shortDate = new Date(Date.UTC(y, m - 1, dayNum)).toLocaleDateString(language || 'en', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      return { date: iso, shortDate, completed: count };
    });

    const totalCompletions = series.reduce((sum, pt) => sum + pt.completed, 0);
    const peakDay = series.reduce((max, pt) => Math.max(max, pt.completed), 0);
    const avgPerDay = Math.round((totalCompletions / 30) * 10) / 10;

    return { series, totalCompletions, avgPerDay, peakDay };
  }, [data, habitTrendFilter, today, language]);

  if (!data) return null;

  const currency = data.profile.currency || 'USD';
  const activePillars = data.profile.activePillars;
  const firstName = (data.profile.fullName || data.user.displayName || '').split(' ')[0];

  // Economic
  const assetsTotalCents = sumCents(
    data.netWorthItems.filter((i) => i.itemType === 'asset').map((i) => i.amountCents)
  );
  const liabilitiesTotalCents = sumCents(
    data.netWorthItems.filter((i) => i.itemType === 'liability').map((i) => i.amountCents)
  );
  const portfolioTotalCents = sumCents(
    data.holdings.map((h) => multiplyCentsByFactor(h.currentPriceCents, h.quantity))
  );
  const savingsTotalCents = sumCents(data.savingsGoals.map((g) => g.currentAmountCents));
  const netWorthCents = assetsTotalCents + portfolioTotalCents + savingsTotalCents - liabilitiesTotalCents;

  const monthIncomeCents = sumCents(
    data.transactions
      .filter((tx) => tx.type === 'income' && tx.occurredOn.startsWith(monthKey))
      .map((tx) => tx.amountCents)
  );
  const monthExpensesCents = sumCents(
    data.transactions
      .filter((tx) => tx.type === 'expense' && tx.occurredOn.startsWith(monthKey))
      .map((tx) => tx.amountCents)
  );
  const savingsRate =
    monthIncomeCents > 0 ? Math.round(((monthIncomeCents - monthExpensesCents) / monthIncomeCents) * 100) : 0;

  const todayExpensesCents = sumCents(
    data.transactions
      .filter((tx) => tx.type === 'expense' && tx.occurredOn === today)
      .map((tx) => tx.amountCents)
  );

  // Physical
  const weekWorkouts = data.workouts.filter((w) => w.performedOn >= weekStart);
  const todayWorkoutsCount = data.workouts.filter((w) => w.performedOn === today).length;
  const workoutTarget = data.preferences.weeklyWorkoutTarget || 4;
  const todayNutritionRows = data.nutritionEntries.filter((n) => n.loggedOn === today);
  const todayCalories = todayNutritionRows.reduce((s, n) => s + n.calories, 0);
  const todayProteinG = Math.round(todayNutritionRows.reduce((s, n) => s + (n.proteinG || 0), 0));
  const calorieTarget = data.preferences.dailyCalorieTarget || 2200;
  const remainingCalories = Math.max(0, calorieTarget - todayCalories);
  const todayWaterMl = todayNutritionRows.reduce((s, n) => s + (n.waterMl || 0), 0);

  // Mental & Focus
  const todayFocusMinutes =
    data.studySessions.filter((s) => s.sessionDate === today).reduce((acc, s) => acc + s.durationMinutes, 0) +
    data.workSessions.filter((w) => w.sessionDate === today).reduce((acc, w) => acc + w.durationMinutes, 0);
  const weekStudyHours =
    data.studySessions.filter((s) => s.sessionDate >= weekStart).reduce((acc, s) => acc + s.durationMinutes, 0) / 60;
  const weekWorkHours =
    data.workSessions.filter((w) => w.sessionDate >= weekStart).reduce((acc, w) => acc + w.durationMinutes, 0) / 60;
  const recentSleep = data.sleepEntries.slice(0, 7);
  const avgSleep =
    recentSleep.length > 0 ? recentSleep.reduce((s, e) => s + e.durationHours, 0) / recentSleep.length : null;

  const pendingTasks = data.tasks.filter((task) => !task.completed);
  const completedTasksToday = data.tasks.filter((task) => task.completed).slice(0, 4);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || submittingTask) return;
    setSubmittingTask(true);
    setActionError(null);
    try {
      const created = await apiRequest<TaskItem>('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          pillar: newTaskPillar,
          dueDate: today,
          priority: 'medium',
          estimatedMinutes: 30,
        }),
      });
      setData((prev) => (prev ? { ...prev, tasks: [created, ...prev.tasks] } : prev));
      setNewTaskTitle('');
    } catch (err: any) {
      setActionError(err?.message || d.taskAddError);
    } finally {
      setSubmittingTask(false);
    }
  };

  const toggleTask = async (task: TaskItem, event?: React.MouseEvent<HTMLButtonElement>) => {
    if (taskBusyId === task.id) return;
    const rect = event?.currentTarget?.getBoundingClientRect();
    setTaskBusyId(task.id);
    setActionError(null);
    try {
      const updated = await apiRequest<TaskItem>(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed }),
      });
      const remainingAfter = data
        ? data.tasks.filter((item) => item.id !== updated.id && !item.completed).length
        : 0;

      setData((prev) =>
        prev ? { ...prev, tasks: prev.tasks.map((item) => (item.id === updated.id ? updated : item)) } : prev
      );
      if (updated.completed) {
        const finishedAll = remainingAfter === 0;
        celebrate({
          xp: 20,
          confetti: finishedAll,
          sound: finishedAll ? 'goal' : 'habit',
          mood: finishedAll ? 'fire' : 'happy',
          label: finishedAll ? d.allTasksCompleted : undefined,
          originX: rect ? rect.left + rect.width / 2 : undefined,
          originY: rect ? rect.top : undefined,
        });
      }
      void syncWorkspaceSilent();
    } catch (err: any) {
      setActionError(err?.message || d.taskUpdateError);
    } finally {
      setTaskBusyId(null);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (taskBusyId === taskId) return;
    setTaskBusyId(taskId);
    setActionError(null);
    try {
      await apiRequest(`/api/tasks/${taskId}`, { method: 'DELETE' });
      setData((prev) =>
        prev ? { ...prev, tasks: prev.tasks.filter((item) => item.id !== taskId) } : prev
      );
      void syncWorkspaceSilent();
    } catch (err: any) {
      setActionError(err?.message || d.taskUpdateError);
    } finally {
      setTaskBusyId(null);
    }
  };

  const handleAckNudges = async () => {
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/social/nudges/ack', {
        method: 'POST',
      });
      applyWorkspacePatch(updated);
      celebrate({ xp: 5, sound: 'xp' });
    } catch {
      // ignore
    }
  };

  const handleQuickWater = async (event?: React.MouseEvent<HTMLButtonElement>) => {
    if (quickWaterBusy) return;
    const rect = event?.currentTarget?.getBoundingClientRect();
    setQuickWaterBusy(true);
    setActionError(null);
    try {
      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: today,
          mealType: 'snack',
          foodName: 'Water',
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          waterMl: 250,
          notes: 'Quick Today Card',
        }),
      });
      const prevWater = todayWaterMl;
      const hitWaterGoal = prevWater < 2500 && prevWater + 250 >= 2500;
      setData((prev) => (prev ? { ...prev, nutritionEntries: [created, ...prev.nutritionEntries] } : prev));
      celebrate({
        xp: 5,
        confetti: hitWaterGoal,
        confettiPalette: 'ice',
        sound: hitWaterGoal ? 'goal' : 'xp',
        mood: 'happy',
        label: hitWaterGoal ? d.waterGoalHit : undefined,
        originX: rect ? rect.left + rect.width / 2 : undefined,
        originY: rect ? rect.top : undefined,
      });
      void syncWorkspaceSilent();
    } catch (err: any) {
      setActionError(err?.message || d.waterLogError);
    } finally {
      setQuickWaterBusy(false);
    }
  };

  const pillarTitle = (p: string) => {
    if (p === 'economic') return t.nav.economic;
    if (p === 'physical') return t.nav.physical;
    if (p === 'mental') return t.nav.mental;
    return t.nav.reviews;
  };

  const persistDashboardLayout = async (nextLayout: DashboardLayoutConfig) => {
    const normalized = normalizeDashboardLayout(nextLayout);
    setLayoutDraft(normalized);
    setData((prev) =>
      prev
        ? {
            ...prev,
            preferences: {
              ...prev.preferences,
              dashboardLayout: normalized,
            },
          }
        : prev
    );

    const seq = ++latestLayoutSeqRef.current;
    setSavingLayout(true);
    setActionError(null);
    try {
      const patch = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          preferences: {
            dashboardLayout: normalized,
          },
        }),
      });
      if (seq === latestLayoutSeqRef.current) {
        applyWorkspacePatch(patch);
      }
    } catch (err: any) {
      if (seq === latestLayoutSeqRef.current) {
        setActionError(err?.message || d.customizer.saveError);
      }
    } finally {
      if (seq === latestLayoutSeqRef.current) {
        setSavingLayout(false);
      }
    }
  };

  const isWidgetAvailable = (widgetId: DashboardWidgetId): boolean => {
    if (widgetId === 'daily_affirmation') {
      return activePillars.includes('mental');
    }
    if (widgetId === 'today_summary') {
      return activePillars.length > 0;
    }
    return true;
  };

  const renderWidgetBody = (
    widgetId: DashboardWidgetId,
    zone: DashboardWidgetZone
  ): React.ReactNode => {
    switch (widgetId) {
      case 'streak_header':
        return (
          <StreakHeader
            streak={data.streakSummary}
            incomingNudges={data.incomingNudges}
            onAckNudges={handleAckNudges}
          />
        );

      case 'today_summary': {
        const caloriePct = Math.min(999, Math.round((todayCalories / Math.max(1, calorieTarget)) * 100));
        const workoutPct = Math.min(100, Math.round((weekWorkouts.length / Math.max(1, workoutTarget)) * 100));
        const focusPct =
          focusTimer.status === 'running' || focusTimer.status === 'paused'
            ? Math.min(
                100,
                Math.max(
                  4,
                  Math.round(
                    ((focusTimer.targetMinutes * 60 - focusTimer.remainingSeconds) /
                      Math.max(1, focusTimer.targetMinutes * 60)) *
                      100
                  )
                )
              )
            : Math.min(100, Math.round((todayFocusMinutes / 90) * 100));

        const moneyProgressPct =
          monthIncomeCents > 0
            ? Math.min(100, Math.max(savingsRate > 0 ? 8 : 0, Math.abs(savingsRate)))
            : netWorthCents > 0
              ? 100
              : 0;

        return (
          <section
            aria-label={d.todaySummaryAria}
            className={
              zone === 'sidebar'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3'
                : 'grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4'
            }
          >
            {/* 1. Calories & Hydration */}
            {activePillars.includes('physical') && (
              <div
                className="p-4 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-[var(--pe-border-strong)] transition-colors duration-150 rounded-2xl flex flex-col justify-between gap-3"
                style={{ boxShadow: 'var(--pe-card-shadow)' }}
              >
                <button
                  type="button"
                  onClick={() => navigateToSection('physical', 'nutrition')}
                  className="text-left group w-full"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--pe-accent-teal)]">
                    <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                      <Flame className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{d.calories}</span>
                    </span>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                        {caloriePct}%
                      </span>
                      <MetricRing
                        percent={Math.min(100, caloriePct)}
                        size={24}
                        strokeWidth={2.75}
                        colorVar={todayCalories > calorieTarget ? 'var(--pe-accent-amber)' : 'var(--pe-accent-teal)'}
                      />
                    </div>
                  </div>
                  <div className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[var(--pe-text)] tabular-nums">
                    {todayCalories}{' '}
                    <span className="text-xs font-normal text-[var(--pe-text-muted)]">
                      / {calorieTarget}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--pe-text-muted)] tabular-nums truncate">
                    {remainingCalories} {d.kcalLeft} · {todayProteinG}g P · {(todayWaterMl / 1000).toFixed(1)}L
                  </div>
                </button>
                <div className="flex items-center gap-1.5 pt-1 border-t border-[var(--pe-border)]/70">
                  <button
                    type="button"
                    onClick={() => triggerQuickAddSheet('nutrition')}
                    className="flex-1 min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-text)] inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--pe-accent-teal)] shrink-0" />
                    <span>{d.meal}</span>
                  </button>
                  <button
                    type="button"
                    disabled={quickWaterBusy}
                    onClick={(e) => void handleQuickWater(e)}
                    aria-label={d.addWaterAria}
                    className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-accent-blue)] inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 active:scale-[0.96] transition-all"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>+250</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerQuickAddSheet('nutrition', { openBarcode: true })}
                    aria-label={d.scanBarcodeAria}
                    className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[var(--pe-text)] inline-flex items-center justify-center shrink-0 transition-colors"
                  >
                    <Barcode className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* 2. Workouts */}
            {activePillars.includes('physical') && (
              <div
                className="p-4 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-[var(--pe-border-strong)] transition-colors duration-150 rounded-2xl flex flex-col justify-between gap-3"
                style={{ boxShadow: 'var(--pe-card-shadow)' }}
              >
                <button
                  type="button"
                  onClick={() => navigateToSection('physical', 'workouts')}
                  className="text-left group w-full"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--pe-accent-teal)]">
                    <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                      <Dumbbell className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{d.workouts}</span>
                    </span>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                        {workoutPct}%
                      </span>
                      <MetricRing
                        percent={workoutPct}
                        size={24}
                        strokeWidth={2.75}
                        colorVar="var(--pe-accent-teal)"
                      />
                    </div>
                  </div>
                  <div className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[var(--pe-text)] tabular-nums">
                    {weekWorkouts.length}{' '}
                    <span className="text-xs font-normal text-[var(--pe-text-muted)]">
                      / {workoutTarget} {d.wkShort}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--pe-text-muted)] tabular-nums truncate">
                    {todayWorkoutsCount > 0 ? `${todayWorkoutsCount} ${d.loggedTodaySuffix}` : d.noSessionToday}
                  </div>
                  <div className="mt-2 flex items-center gap-1" aria-hidden="true">
                    {Array.from({ length: Math.min(7, Math.max(1, workoutTarget)) }, (_, idx) => (
                      <span
                        key={idx}
                        className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                          idx < weekWorkouts.length
                            ? 'bg-[var(--pe-accent-teal)]'
                            : 'bg-[var(--pe-track)]'
                        }`}
                      />
                    ))}
                  </div>
                </button>
                <div className="pt-1 border-t border-[var(--pe-border)]/70">
                  <button
                    type="button"
                    onClick={() => triggerQuickAddSheet('workout')}
                    className="w-full min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-text)] inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--pe-accent-teal)] shrink-0" />
                    <span>{d.logWorkout}</span>
                  </button>
                </div>
              </div>
            )}

            {/* 3. Money Today */}
            {activePillars.includes('economic') && (
              <div
                className="p-4 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-[var(--pe-border-strong)] transition-colors duration-150 rounded-2xl flex flex-col justify-between gap-3"
                style={{ boxShadow: 'var(--pe-card-shadow)' }}
              >
                <button
                  type="button"
                  onClick={() => navigateToSection('economic', 'transactions')}
                  className="text-left group w-full"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--pe-accent-emerald)]">
                    <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                      <Landmark className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{d.moneyToday}</span>
                    </span>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      {monthIncomeCents > 0 && (
                        <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                          {savingsRate}%
                        </span>
                      )}
                      <MetricRing
                        percent={moneyProgressPct}
                        size={24}
                        strokeWidth={2.75}
                        colorVar={monthIncomeCents > 0 && savingsRate < 0 ? 'var(--pe-accent-amber)' : 'var(--pe-accent-emerald)'}
                      />
                    </div>
                  </div>
                  <div className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[var(--pe-text)] tabular-nums truncate">
                    {formatCents(todayExpensesCents, currency, language)}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--pe-text-muted)] tabular-nums truncate">
                    {monthIncomeCents > 0
                      ? `${d.savedRate}: ${savingsRate}%`
                      : `${d.netWorthLabel}: ${formatCents(netWorthCents, currency, language)}`}
                  </div>
                </button>
                <div className="pt-1 border-t border-[var(--pe-border)]/70">
                  <button
                    type="button"
                    onClick={() => triggerQuickAddSheet('money')}
                    className="w-full min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-text)] inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 text-[var(--pe-accent-emerald)] shrink-0" />
                    <span>{d.expenseCash}</span>
                  </button>
                </div>
              </div>
            )}

            {/* 4. Focus Today & Live Timer */}
            {activePillars.includes('mental') && (
              <div
                className="p-4 bg-[var(--pe-surface)] border border-[var(--pe-border)] hover:border-[var(--pe-border-strong)] transition-colors duration-150 rounded-2xl flex flex-col justify-between gap-3"
                style={{ boxShadow: 'var(--pe-card-shadow)' }}
              >
                <button
                  type="button"
                  onClick={() => navigateToSection('mental', 'work')}
                  className="text-left group w-full"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--pe-accent-blue)]">
                    <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                      <Timer className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{d.focus}</span>
                    </span>
                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                        {focusPct}%
                      </span>
                      <MetricRing
                        percent={focusPct}
                        size={24}
                        strokeWidth={2.75}
                        colorVar="var(--pe-accent-blue)"
                      />
                    </div>
                  </div>
                  <div className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[var(--pe-text)] tabular-nums">
                    {focusTimer.status === 'running' || focusTimer.status === 'paused' ? (
                      <span className="font-mono text-[var(--pe-accent-blue)]">
                        {formatCountdown(focusTimer.remainingSeconds)}
                      </span>
                    ) : (
                      <>
                        {todayFocusMinutes}{' '}
                        <span className="text-xs font-normal text-[var(--pe-text-muted)]">
                          {d.minToday}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--pe-text-muted)] tabular-nums truncate">
                    {(weekStudyHours + weekWorkHours).toFixed(1)}h {d.thisWk}
                    {avgSleep !== null ? ` · ${avgSleep.toFixed(1)}h ${d.sleep}` : ''}
                  </div>
                </button>

                <div className="flex items-center gap-1.5 pt-1 border-t border-[var(--pe-border)]/70">
                  {focusTimer.status === 'running' ? (
                    <button
                      type="button"
                      onClick={() => pauseFocusTimer()}
                      className="flex-1 min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[var(--pe-accent-blue)] text-white dark:text-navy text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>{d.pause}</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startFocusTimer({ targetMinutes: 25 })}
                        className="flex-1 min-h-[44px] sm:min-h-[36px] px-2 py-1.5 rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-accent-blue)] inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        <span>{d.focus25m}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => startFocusTimer({ targetMinutes: 50 })}
                        className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-mono font-semibold text-[var(--pe-accent-blue)] inline-flex items-center justify-center whitespace-nowrap transition-colors"
                      >
                        50m
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => triggerQuickAddSheet('focus')}
                    aria-label={d.focusOptionsAria}
                    className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-xl bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-text)] inline-flex items-center gap-1 shrink-0 transition-colors"
                  >
                    <span>{d.save}</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        );
      }

      case 'daily_affirmation':
        return <DailyAffirmationDisplay onEditInMental={() => onNavigate('mental')} />;

      case 'daily_quests':
        return <DailyQuestsCard onNavigate={onNavigate} />;

      case 'smart_checkin':
        return <SmartCheckInCard />;

      case 'focus_execution':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)]">
                {(
                  [
                    { id: 'habits', label: t.dailyHabits.title },
                    {
                      id: 'tasks',
                      label: `${d.tasksTab} (${pendingTasks.length})`,
                    },
                    { id: 'trend', label: d.trend30dTab },
                  ] as Array<{ id: FocusPanelTab; label: string }>
                ).map((tabBtn) => (
                  <button
                    key={tabBtn.id}
                    type="button"
                    onClick={() => setFocusTab(tabBtn.id)}
                    className={`px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      focusTab === tabBtn.id
                        ? 'bg-[var(--pe-surface)] text-[var(--pe-text)] shadow-xs'
                        : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                    }`}
                  >
                    {tabBtn.label}
                  </button>
                ))}
              </div>
            </div>

            {focusTab === 'habits' && (
              <DailyHabitTracker compact onOpenPillar={(pillar) => onNavigate(pillar)} />
            )}

            {focusTab === 'tasks' && (
              <Panel className="p-5 sm:p-6 space-y-4">
                <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder={d.taskPlaceholder}
                    className="flex-1 min-h-[44px] px-3.5 py-2 text-sm border rounded-lg"
                  />
                  <div className="grid grid-cols-2 sm:flex gap-2">
                    <select
                      value={newTaskPillar}
                      onChange={(e) => setNewTaskPillar(e.target.value as 'economic' | 'physical' | 'mental')}
                      className="min-h-[44px] px-3 py-2 text-sm border rounded-lg"
                    >
                      <option value="economic">{t.dailyHabits.economic}</option>
                      <option value="physical">{t.dailyHabits.physical}</option>
                      <option value="mental">{t.dailyHabits.mental}</option>
                    </select>
                    <button
                      type="submit"
                      disabled={submittingTask}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[var(--pe-text)] text-[var(--pe-canvas)] hover:opacity-90 text-xs font-semibold whitespace-nowrap transition-opacity"
                    >
                      <Plus className="w-4 h-4" /> {d.addBtn}
                    </button>
                  </div>
                </form>

                {pendingTasks.length === 0 && completedTasksToday.length === 0 ? (
                  <p className="text-sm text-[var(--pe-text-muted)] py-4">
                    {d.emptyTasks}
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--pe-border)]">
                    {pendingTasks.slice(0, 10).map((task) => (
                      <div
                        key={task.id}
                        className="group flex items-center justify-between gap-2 hover:bg-[var(--pe-inset)] px-2 rounded-md transition-colors"
                      >
                        <button
                          type="button"
                          disabled={taskBusyId === task.id}
                          onClick={(e) => void toggleTask(task, e)}
                          className="flex-1 min-w-0 min-h-[44px] py-2.5 flex items-center justify-between gap-3 text-left active:scale-[0.99] disabled:opacity-50"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Square className="w-4 h-4 text-[var(--pe-text-muted)] shrink-0" />
                            <span className="text-sm text-[var(--pe-text)] truncate">{task.title}</span>
                          </div>
                          <span className="text-xs text-[var(--pe-text-muted)] shrink-0 tabular-nums">
                            {pillarTitle(task.pillar)}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={taskBusyId === task.id}
                          onClick={() => void handleDeleteTask(task.id)}
                          aria-label={task.title}
                          className="min-h-[44px] min-w-[36px] flex items-center justify-center rounded-md text-[var(--pe-text-muted)] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {completedTasksToday.map((task) => (
                      <div
                        key={task.id}
                        className="group flex items-center justify-between gap-2 px-2 opacity-60 hover:opacity-90 transition-opacity"
                      >
                        <button
                          type="button"
                          disabled={taskBusyId === task.id}
                          onClick={(e) => void toggleTask(task, e)}
                          className="flex-1 min-w-0 min-h-[44px] py-2 flex items-center justify-between gap-3 text-left disabled:opacity-40"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <CheckSquare className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
                            <span className="text-sm line-through text-[var(--pe-text-muted)] truncate">{task.title}</span>
                          </div>
                          <span className="text-xs text-[var(--pe-text-muted)] shrink-0">{pillarTitle(task.pillar)}</span>
                        </button>
                        <button
                          type="button"
                          disabled={taskBusyId === task.id}
                          onClick={() => void handleDeleteTask(task.id)}
                          aria-label={task.title}
                          className="min-h-[44px] min-w-[36px] flex items-center justify-center rounded-md text-[var(--pe-text-muted)] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 hover:text-[#B91C1C] dark:hover:text-[#F87171] transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            )}

            {focusTab === 'trend' && (
              <Panel className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-base font-semibold text-[var(--pe-text)]">
                      {d.last30Days}
                    </h2>
                    <p className="text-xs text-[var(--pe-text-muted)] tabular-nums">
                      {habitTrend30.totalCompletions} {d.completedCountSuffix} · {habitTrend30.avgPerDay}/d
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-[var(--pe-inset)] border border-[var(--pe-border)] rounded-lg overflow-x-auto scrollbar-hide max-w-full">
                    {(
                      [
                        { id: 'all', label: t.dailyHabits.allPillars },
                        { id: 'economic', label: t.dailyHabits.economic },
                        { id: 'physical', label: t.dailyHabits.physical },
                        { id: 'mental', label: t.dailyHabits.mental },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setHabitTrendFilter(opt.id)}
                        className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                          habitTrendFilter === opt.id
                            ? 'bg-[var(--pe-accent-teal)] text-white dark:text-navy'
                            : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {habitTrend30.totalCompletions > 0 ? (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={habitTrend30.series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" vertical={false} />
                        <XAxis dataKey="shortDate" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} tickLine={false} minTickGap={24} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--pe-chart-tooltip-bg)',
                            borderColor: 'var(--pe-chart-tooltip-border)',
                            color: 'var(--pe-chart-tooltip-text)',
                            borderRadius: '10px',
                            fontSize: '12px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="completed"
                          stroke="var(--pe-accent-teal)"
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4, fill: 'var(--pe-accent-teal)' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyBlock
                    title={d.emptyTrendTitle}
                    description={d.emptyTrendDesc}
                    actionLabel={t.dailyHabits.title}
                    onAction={() => setFocusTab('habits')}
                  />
                )}
              </Panel>
            )}
          </div>
        );

      case 'streak_calendar':
        return (
          <StreakCalendarHeatmap
            streakSummary={data.streakSummary}
            nutritionEntries={data.nutritionEntries}
            workouts={data.workouts}
            tasks={data.tasks}
            habitCompletions={data.habitCompletions}
          />
        );

      case 'cross_pillar_insights':
        return <CrossPillarInsightsCard data={data} />;

      case 'weekly_progress':
        return (
          <WeeklyProgressCard
            goals={data.goals}
            adaptiveInsights={adaptiveInsights}
            onOpenGoals={() => onNavigate('goals')}
          />
        );

      case 'progress_share':
        return <ProgressShareCard data={data} />;

      case 'friends_leaderboard':
        return <FriendsLeaderboardCard />;
    }
  };

  const renderZoneWidget = (
    widget: DashboardWidgetConfig,
    idx: number,
    totalInZone: number
  ) => {
    if (!isWidgetAvailable(widget.id)) return null;
    const body = renderWidgetBody(widget.id, widget.zone);
    const enterDelay = staggerDelay(idx, 0.045, 5);
    const widgetMotionTransition = reducedMotion
      ? { duration: 0.08 }
      : {
          layout: SPRING_LAYOUT,
          opacity: { duration: 0.34, delay: enterDelay, ease: EASE_OUT_EXPO },
          y: { duration: 0.34, delay: enterDelay, ease: EASE_OUT_EXPO },
        };

    if (!customizing) {
      return (
        <motion.div
          key={widget.id}
          layout={reducedMotion ? false : 'position'}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={widgetMotionTransition}
        >
          {body}
        </motion.div>
      );
    }

    const meta = d.customizer.widgets[widget.id];
    const isDragged = draggedWidgetId === widget.id;
    const isOver = dragOverWidgetId === widget.id;

    return (
      <motion.div
        key={widget.id}
        layout={reducedMotion ? false : 'position'}
        transition={widgetMotionTransition}
      >
        <div
          draggable
          onDragStart={(e) => {
            setDraggedWidgetId(widget.id);
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', widget.id);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (draggedWidgetId && draggedWidgetId !== widget.id) {
              setDragOverWidgetId(widget.id);
            }
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (draggedWidgetId && draggedWidgetId !== widget.id) {
              void persistDashboardLayout(
                moveWidgetToTarget(layoutDraft, draggedWidgetId, widget.zone, widget.id)
              );
            }
            setDraggedWidgetId(null);
            setDragOverWidgetId(null);
          }}
          onDragEnd={() => {
            setDraggedWidgetId(null);
            setDragOverWidgetId(null);
          }}
          className={`rounded-2xl border border-dashed p-2 space-y-2 transition-colors ${
            isOver
              ? 'border-[var(--pe-accent-teal)] bg-[var(--pe-control)]/40'
              : 'border-[var(--pe-border-strong)] bg-[var(--pe-inset)]/35'
          } ${isDragged ? 'opacity-45' : ''}`}
        >
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1">
          <div className="flex items-center gap-2 min-w-0">
            <span
              aria-label={d.customizer.dragHandleAria}
              className="text-[var(--pe-text-muted)] cursor-grab active:cursor-grabbing shrink-0"
            >
              <GripVertical className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-[var(--pe-text)] truncate">
              {meta.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              aria-label={`${meta.title} column`}
              value={widget.zone}
              onChange={(e) =>
                void persistDashboardLayout(
                  setWidgetZone(
                    layoutDraft,
                    widget.id,
                    e.target.value as DashboardWidgetZone
                  )
                )
              }
              className="min-h-[44px] sm:min-h-[36px] px-2 py-1 text-[11px] rounded-md border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] text-[var(--pe-text)]"
            >
              <option value="top">{d.customizer.zoneTop}</option>
              <option value="main">{d.customizer.zoneMain}</option>
              <option value="sidebar">{d.customizer.zoneSidebar}</option>
            </select>

            <button
              type="button"
              disabled={idx === 0}
              onClick={() =>
                void persistDashboardLayout(
                  moveWidgetWithinZone(layoutDraft, widget.id, 'up')
                )
              }
              aria-label={d.customizer.moveUpAria}
              title={d.customizer.moveUpAria}
              className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] disabled:opacity-30"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={idx === totalInZone - 1}
              onClick={() =>
                void persistDashboardLayout(
                  moveWidgetWithinZone(layoutDraft, widget.id, 'down')
                )
              }
              aria-label={d.customizer.moveDownAria}
              title={d.customizer.moveDownAria}
              className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] disabled:opacity-30"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                void persistDashboardLayout(
                  setWidgetVisibility(layoutDraft, widget.id, false)
                )
              }
              aria-label={d.customizer.hideAria}
              title={d.customizer.hideAria}
              className="min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[#B91C1C] dark:hover:text-[#F87171] hover:bg-[var(--pe-control)]"
            >
              <EyeOff className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {body}
        </div>
      </motion.div>
    );
  };

  const visibleTopWidgets = getWidgetsForZone(layoutDraft, 'top').filter((w) =>
    isWidgetAvailable(w.id)
  );
  const visibleMainWidgets = getWidgetsForZone(layoutDraft, 'main').filter((w) =>
    isWidgetAvailable(w.id)
  );
  const visibleSidebarWidgets = getWidgetsForZone(layoutDraft, 'sidebar').filter((w) =>
    isWidgetAvailable(w.id)
  );
  const totalVisibleWidgets =
    visibleTopWidgets.length + visibleMainWidgets.length + visibleSidebarWidgets.length;

  const homeTabsCopy = HOME_TABS_COPY[language] || HOME_TABS_COPY.en;
  const visibleWidgetsInOrder = [...visibleTopWidgets, ...visibleMainWidgets, ...visibleSidebarWidgets];

  const todayCoreIds = new Set<DashboardWidgetId>([
    'streak_header',
    'today_summary',
    'smart_checkin',
    'focus_execution',
  ]);
  const insightWidgetIds = new Set<DashboardWidgetId>([
    'cross_pillar_insights',
    'weekly_progress',
    'streak_calendar',
  ]);
  const socialWidgetIds = new Set<DashboardWidgetId>([
    'friends_leaderboard',
    'daily_quests',
    'progress_share',
    'daily_affirmation',
  ]);

  const todayTabWidgets = visibleWidgetsInOrder.filter((w) => todayCoreIds.has(w.id));
  const insightTabWidgets = visibleWidgetsInOrder.filter((w) => insightWidgetIds.has(w.id));
  const socialTabWidgets = visibleWidgetsInOrder.filter((w) => socialWidgetIds.has(w.id));
  const incomingNudgeCount = data.incomingNudges?.length ?? 0;

  return (
    <div className="space-y-6">
      {/* Top Header + Quiet Next Action Strip + Customize Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--pe-text-muted)]">
            {formatDisplayDate(today, language)}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--pe-text)] mt-0.5">
            {firstName ? `${d.greetingPrefix} ${firstName}` : t.nav.dashboard}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
          {nextMove && (
            <div
              className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[var(--pe-surface)] border border-[var(--pe-border)] max-w-xl w-full lg:w-auto"
              style={{ boxShadow: 'var(--pe-card-shadow)' }}
            >
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[var(--pe-accent-teal)]">
                  {d.upNext} · {nextMove.estimatedMinutes}m
                </div>
                <div className="text-xs sm:text-sm font-medium text-[var(--pe-text)] truncate">
                  {nextMove.title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(nextMove.actionView as NavView)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg bg-[var(--pe-text)] text-[var(--pe-canvas)] hover:opacity-90 text-xs font-semibold shrink-0 whitespace-nowrap transition-opacity"
              >
                <span>{pillarTitle(nextMove.pillar)}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            aria-expanded={customizing}
            onClick={() => setCustomizing((v) => !v)}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto ${
              customizing
                ? 'bg-[var(--pe-accent-teal)] border-[var(--pe-accent-teal)] text-white dark:text-navy'
                : 'bg-[var(--pe-surface)] border-[var(--pe-border)] text-[var(--pe-text)] hover:border-[var(--pe-border-strong)]'
            }`}
          >
            {customizing ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{d.customizer.doneBtn}</span>
              </>
            ) : (
              <>
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{d.customizer.customizeBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {customizing && (
          <motion.div
            key="dashboard-customizer-panel"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0, transition: { duration: 0.08 } }
                : { opacity: 0, y: -6, scale: 0.99, transition: { duration: 0.15, ease: EASE_IN_FAST } }
            }
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="will-change-transform"
          >
            <DashboardCustomizerPanel
              layout={layoutDraft}
              copy={d.customizer}
              saving={savingLayout}
              onChangeLayout={(next) => void persistDashboardLayout(next)}
              onClose={() => setCustomizing(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {actionError && (
        <div
          role="alert"
          className="px-3.5 py-2.5 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#261F13] dark:text-[#FBBF24] text-xs flex items-center justify-between gap-2"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label={d.dismissErrorAria}
            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Segmented Home Tabs (when not customizing) */}
      {!customizing && (
        <div
          role="tablist"
          aria-label={homeTabsCopy.tabsAria}
          className="flex items-center gap-1 p-1 rounded-xl bg-[var(--pe-surface)] border border-[var(--pe-border)] overflow-x-auto scrollbar-hide w-full sm:w-fit"
          style={{ boxShadow: 'var(--pe-card-shadow)' }}
        >
          {(
            [
              { id: 'today' as DashboardHomeTab, label: homeTabsCopy.todayTab, icon: Sun },
              { id: 'insights' as DashboardHomeTab, label: homeTabsCopy.insightsTab, icon: Sparkles },
              { id: 'social' as DashboardHomeTab, label: homeTabsCopy.socialTab, icon: Users },
            ] as const
          ).map((tabOpt) => {
            const Icon = tabOpt.icon;
            const active = homeTab === tabOpt.id;
            return (
              <button
                key={tabOpt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHomeTab(tabOpt.id)}
                className={`relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'text-white dark:text-[#08120F]'
                    : 'text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dashboard-home-tab-pill"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg bg-[var(--pe-accent-teal)]"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" />
                <span className="relative z-10">{tabOpt.label}</span>
                {tabOpt.id === 'social' && incomingNudgeCount > 0 && (
                  <span
                    className={`relative z-10 font-mono text-[10px] tabular-nums ${
                      active ? 'opacity-90' : 'text-[var(--pe-accent-teal)]'
                    }`}
                  >
                    · {incomingNudgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Default Decluttered Home Tabs */}
      {!customizing && homeTab === 'today' && (
        <div className="space-y-6">
          <FirstWinCard
            data={data}
            onNavigate={onNavigate}
            onOpenHabits={() => setFocusTab('habits')}
          />

          <BiometricSetupNudge />

          {todayTabWidgets.length > 0 ? (
            <div className="space-y-6">
              {todayTabWidgets.map((w, idx) =>
                renderZoneWidget(w, idx, todayTabWidgets.length)
              )}
            </div>
          ) : (
            <EmptyBlock
              title={d.customizer.allHiddenTitle}
              description={d.customizer.allHiddenDesc}
              actionLabel={d.customizer.customizeBtn}
              onAction={() => setCustomizing(true)}
            />
          )}
        </div>
      )}

      {!customizing && homeTab === 'insights' && (
        <div className="space-y-6">
          <WeeklyBriefingCard />

          <QuickAnalyticsOverviewCard
            data={data}
            todayIso={today}
            onNavigate={onNavigate}
          />

          {insightTabWidgets.length > 0 && (
            <div className="space-y-6">
              {insightTabWidgets.map((w, idx) =>
                renderZoneWidget(w, idx, insightTabWidgets.length)
              )}
            </div>
          )}
        </div>
      )}

      {!customizing && homeTab === 'social' && (
        <div className="space-y-6">
          {socialTabWidgets.length > 0 ? (
            <div className="space-y-6">
              {socialTabWidgets.map((w, idx) =>
                renderZoneWidget(w, idx, socialTabWidgets.length)
              )}
            </div>
          ) : (
            <EmptyBlock
              title={d.customizer.allHiddenTitle}
              description={d.customizer.allHiddenDesc}
              actionLabel={d.customizer.customizeBtn}
              onAction={() => setCustomizing(true)}
            />
          )}
        </div>
      )}

      {/* Full Drag-and-Drop Widget Layout Customizer Mode */}
      {customizing && (
        <>
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.34, ease: EASE_OUT_EXPO }}
          >
            <QuickAnalyticsOverviewCard
              data={data}
              todayIso={today}
              onNavigate={onNavigate}
            />
          </motion.div>

          {/* Top Full-Width Widget Zone */}
          <div
            onDragOver={(e) => {
              if (draggedWidgetId) e.preventDefault();
            }}
            onDrop={(e) => {
              if (!draggedWidgetId) return;
              e.preventDefault();
              void persistDashboardLayout(
                moveWidgetToTarget(layoutDraft, draggedWidgetId, 'top', null)
              );
              setDraggedWidgetId(null);
              setDragOverWidgetId(null);
            }}
            className="space-y-6"
          >
            {visibleTopWidgets.length > 0 ? (
              visibleTopWidgets.map((w, idx) =>
                renderZoneWidget(w, idx, visibleTopWidgets.length)
              )
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--pe-border-strong)] p-4 text-center text-xs text-[var(--pe-text-muted)]">
                {d.customizer.zoneTop}
              </div>
            )}
          </div>

          {/* Main Two-Column Widget Workspace (Main + Sidebar) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              onDragOver={(e) => {
                if (draggedWidgetId) e.preventDefault();
              }}
              onDrop={(e) => {
                if (!draggedWidgetId) return;
                e.preventDefault();
                void persistDashboardLayout(
                  moveWidgetToTarget(layoutDraft, draggedWidgetId, 'main', null)
                );
                setDraggedWidgetId(null);
                setDragOverWidgetId(null);
              }}
              className="lg:col-span-8 space-y-6"
            >
              {visibleMainWidgets.length > 0 ? (
                visibleMainWidgets.map((w, idx) =>
                  renderZoneWidget(w, idx, visibleMainWidgets.length)
                )
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--pe-border-strong)] p-6 text-center text-xs text-[var(--pe-text-muted)]">
                  {d.customizer.zoneMain}
                </div>
              )}
            </div>

            <div
              onDragOver={(e) => {
                if (draggedWidgetId) e.preventDefault();
              }}
              onDrop={(e) => {
                if (!draggedWidgetId) return;
                e.preventDefault();
                void persistDashboardLayout(
                  moveWidgetToTarget(layoutDraft, draggedWidgetId, 'sidebar', null)
                );
                setDraggedWidgetId(null);
                setDragOverWidgetId(null);
              }}
              className="lg:col-span-4 space-y-6"
            >
              {visibleSidebarWidgets.length > 0 ? (
                visibleSidebarWidgets.map((w, idx) =>
                  renderZoneWidget(w, idx, visibleSidebarWidgets.length)
                )
              ) : (
                <div className="rounded-2xl border border-dashed border-[var(--pe-border-strong)] p-6 text-center text-xs text-[var(--pe-text-muted)]">
                  {d.customizer.zoneSidebar}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {!customizing && totalVisibleWidgets === 0 && (
        <EmptyBlock
          title={d.customizer.allHiddenTitle}
          description={d.customizer.allHiddenDesc}
          actionLabel={d.customizer.customizeBtn}
          onAction={() => setCustomizing(true)}
        />
      )}

      <AdBannerSlot placement="dashboard" />
    </div>
  );
};
