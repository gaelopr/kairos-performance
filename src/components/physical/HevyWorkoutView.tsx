import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Dumbbell,
  Flag,
  History,
  ListChecks,
  Medal,
  Pause,
  Play,
  SkipForward,
  Timer,
  Watch,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { getStartOfWeekIso } from '../../lib/calculations/progress.ts';
import { todayIso } from '../../lib/utils/format.ts';
import {
  estimate1RM,
  findPresetExerciseById,
  getExerciseHistoryStats,
  getPresetExerciseName,
  STARTER_ROUTINES,
  WORKOUT_MUSCLE_GROUPS,
} from '../../lib/workout/exerciseCatalog.ts';
import { computeProgressiveOverloadSuggestion } from '../../lib/workout/progressiveOverload.ts';
import type {
  ExerciseItem,
  UserAchievementItem,
  WorkoutItem,
  WorkoutProgramItem,
  WorkoutSetType,
} from '../../types/domain.ts';
import { AchievementUnlockBanner } from './AchievementUnlockBanner.tsx';
import { ExerciseGuideModal } from './ExerciseAnimation.tsx';
import { WorkoutRankingView } from './WorkoutRankingView.tsx';
import { formatStopwatchClock } from '../../lib/workout/intervalTimer.ts';
import { ActiveWorkoutSession } from './workout/ActiveWorkoutSession.tsx';
import { getTimerWidgetCopy } from './workout/timerCopy.ts';
import { useRestTimer } from './workout/useRestTimer.ts';
import { WorkoutAnalyticsTab } from './workout/WorkoutAnalyticsTab.tsx';
import { WorkoutExercisesTab } from './workout/WorkoutExercisesTab.tsx';
import { WorkoutHistoryTab } from './workout/WorkoutHistoryTab.tsx';
import { ExercisePickerModal, RoutineBuilderModal } from './workout/WorkoutModals.tsx';
import { WorkoutRoutinesLobby } from './workout/WorkoutRoutinesLobby.tsx';
import {
  type ActiveExerciseDraft,
  type ActiveSessionState,
  type ActiveSetDraft,
  type GuideExerciseTarget,
  type RoutineBuilderExercise,
  type WorkoutSubTab,
  formatDurationClock,
  uid,
} from './workout/workoutTypes.ts';

export const HevyWorkoutView: React.FC = () => {
  const { data, setData, syncWorkspaceSilent, ensureDomainHistory, historyLoading } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const wt = t.physical.workoutSuite;
  const timerCopy = getTimerWidgetCopy(language);
  const today = todayIso(timezone);
  const weekStart = getStartOfWeekIso(timezone);

  const [subTab, setSubTab] = useState<WorkoutSubTab>('train');

  useEffect(() => {
    if (subTab === 'history' || subTab === 'analytics') {
      void ensureDomainHistory('physical', { all: true });
    } else {
      void ensureDomainHistory('physical', { days: 365 });
    }
  }, [subTab, ensureDomainHistory]);

  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timer = useRestTimer({
    restTimer: wt.restTimer,
    stopwatch: timerCopy.stopwatch,
    restCompletedTitle: wt.restCompletedTitle,
    restCompletedBody: wt.restCompletedBody,
  });

  const [savingWorkout, setSavingWorkout] = useState(false);
  const [workoutError, setWorkoutError] = useState<string | null>(null);
  const [newlyUnlockedKeys, setNewlyUnlockedKeys] = useState<string[]>([]);
  const [guideExercise, setGuideExercise] = useState<GuideExerciseTarget | null>(null);

  const [pickerTarget, setPickerTarget] = useState<'session' | 'routine' | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerMuscle, setPickerMuscle] = useState<string>('all');

  const [routineModalOpen, setRoutineModalOpen] = useState(false);
  const [routineName, setRoutineName] = useState('');
  const [routineGoal, setRoutineGoal] = useState('');
  const [routineExercises, setRoutineExercises] = useState<RoutineBuilderExercise[]>([]);
  const [savingRoutine, setSavingRoutine] = useState(false);

  const [selectedAnalyticsExercise, setSelectedAnalyticsExercise] = useState<string>('');

  useEffect(() => {
    if (!activeSession) {
      setElapsedSeconds(0);
      return;
    }
    const update = () => {
      setElapsedSeconds(Math.max(1, Math.floor((Date.now() - activeSession.startedAtMs) / 1000)));
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [activeSession]);

  const weightUnit = data?.preferences.weightUnit || 'kg';

  const customExerciseList = useMemo(
    () =>
      (data?.exercises ?? []).map((ex) => ({
        id: `custom-${ex.id}`,
        dbId: ex.id,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        equipment: ex.equipment,
        defaultRestSeconds: 90,
        isCustom: true,
      })),
    [data?.exercises]
  );

  const loggedExerciseNames = useMemo(() => {
    const counts = new Map<string, number>();
    for (const w of data?.workouts ?? []) {
      for (const s of w.sets ?? []) {
        const key = s.exerciseName.trim();
        if (!key) continue;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [data?.workouts]);

  useEffect(() => {
    if (!selectedAnalyticsExercise && loggedExerciseNames[0]) {
      setSelectedAnalyticsExercise(loggedExerciseNames[0]);
    }
  }, [loggedExerciseNames, selectedAnalyticsExercise]);

  const exerciseAnalytics = useMemo(() => {
    if (!data || !selectedAnalyticsExercise) return null;
    const target = selectedAnalyticsExercise.trim().toLowerCase();
    const sorted = [...data.workouts].sort((a, b) => a.performedOn.localeCompare(b.performedOn) || a.id - b.id);
    const points: Array<{ date: string; est1rm: number; topWeight: number; volume: number }> = [];
    let bestWeight = 0;
    let best1rm = 0;
    let bestSetVol = 0;

    for (const w of sorted) {
      const matching = (w.sets ?? []).filter((s) => s.exerciseName.trim().toLowerCase() === target);
      if (matching.length === 0) continue;
      let sessionTopWeight = 0;
      let sessionBest1rm = 0;
      let sessionVol = 0;
      for (const s of matching) {
        if (s.weightKg > sessionTopWeight) sessionTopWeight = s.weightKg;
        const e1 = estimate1RM(s.weightKg, s.reps);
        if (e1 > sessionBest1rm) sessionBest1rm = e1;
        const setVol = s.weightKg * s.reps;
        sessionVol += setVol;
        if (s.weightKg > bestWeight) bestWeight = s.weightKg;
        if (e1 > best1rm) best1rm = e1;
        if (setVol > bestSetVol) bestSetVol = setVol;
      }
      points.push({
        date: w.performedOn.slice(5),
        est1rm: Math.round(sessionBest1rm * 10) / 10,
        topWeight: Math.round(sessionTopWeight * 10) / 10,
        volume: Math.round(sessionVol),
      });
    }

    return { points, bestWeight, best1rm, bestSetVol };
  }, [data, selectedAnalyticsExercise]);

  const weeklyMuscleSplit = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const g of WORKOUT_MUSCLE_GROUPS) counts[g] = 0;
    for (const w of data?.workouts ?? []) {
      if (w.performedOn < weekStart) continue;
      for (const s of w.sets ?? []) {
        counts[s.muscleGroup] = (counts[s.muscleGroup] ?? 0) + 1;
      }
    }
    const maxSets = Math.max(10, ...Object.values(counts));
    return WORKOUT_MUSCLE_GROUPS.map((g) => ({
      group: g,
      sets: counts[g] ?? 0,
      percent: ((counts[g] ?? 0) / maxSets) * 100,
    }));
  }, [data?.workouts, weekStart]);

  if (!data) return null;

  const buildDraftExercise = (
    name: string,
    muscleGroup: string,
    equipment: string,
    setCount: number,
    defaultReps: number,
    restSeconds: number
  ): ActiveExerciseDraft => {
    const hist = getExerciseHistoryStats(data.workouts, name);
    const sets: ActiveSetDraft[] = Array.from({ length: Math.max(1, setCount) }, (_, idx) => {
      const setNum = idx + 1;
      const prev = hist.previousSetsByNumber[setNum] ?? hist.previousSetsByNumber[1];
      return {
        id: uid(),
        setType: 'normal',
        reps: prev ? prev.reps : defaultReps,
        weightKg: prev ? prev.weightKg : 0,
        rpe: null,
        completed: false,
      };
    });
    return {
      id: uid(),
      name,
      muscleGroup,
      equipment,
      restSeconds,
      supersetGroup: '',
      notes: '',
      showRpe: false,
      sets,
    };
  };

  const startEmptyWorkout = () => {
    setWorkoutError(null);
    setActiveSession({
      programId: null,
      title: t.physicalSuite.workouts.todayWorkoutTitle,
      startedAtMs: Date.now(),
      notes: '',
      exercises: [],
    });
    setSubTab('train');
  };

  const startFromProgram = (program: WorkoutProgramItem) => {
    setWorkoutError(null);
    const allTemplates = program.scheduleJson?.flatMap((day) => day.exercises ?? []) ?? [];
    const exercisesDraft: ActiveExerciseDraft[] = allTemplates.map((ex) =>
      buildDraftExercise(
        ex.name,
        ex.muscleGroup || 'Chest',
        ex.equipment || 'Barbell',
        ex.sets || 3,
        Number(ex.reps) || 10,
        ex.restSeconds || 90
      )
    );
    setActiveSession({
      programId: program.id,
      title: program.name,
      startedAtMs: Date.now(),
      notes: '',
      exercises: exercisesDraft,
    });
    setSubTab('train');
  };

  const startFromStarterTemplate = (tplId: string) => {
    const tpl = STARTER_ROUTINES.find((r) => r.id === tplId);
    if (!tpl) return;
    setWorkoutError(null);
    const exercisesDraft: ActiveExerciseDraft[] = tpl.exercises
      .map((item) => {
        const preset = findPresetExerciseById(item.exerciseId);
        if (!preset) return null;
        return buildDraftExercise(
          getPresetExerciseName(preset, language),
          preset.muscleGroup,
          preset.equipment,
          item.sets,
          item.targetReps,
          item.restSeconds
        );
      })
      .filter((x): x is ActiveExerciseDraft => x !== null);

    setActiveSession({
      programId: null,
      title: tpl.titles[language] || tpl.titles.en,
      startedAtMs: Date.now(),
      notes: '',
      exercises: exercisesDraft,
    });
    setSubTab('train');
  };

  const repeatLoggedWorkout = (w: WorkoutItem) => {
    setWorkoutError(null);
    const grouped = new Map<
      string,
      {
        muscleGroup: string;
        supersetGroup: string;
        sets: Array<{
          setType: WorkoutSetType;
          reps: number;
          weightKg: number;
          rpe: number | null;
          restSeconds: number;
        }>;
      }
    >();
    for (const s of w.sets ?? []) {
      const existing = grouped.get(s.exerciseName);
      const stEntry = {
        setType: (s.setType || 'normal') as WorkoutSetType,
        reps: s.reps,
        weightKg: s.weightKg,
        rpe: s.rpe ?? null,
        restSeconds: s.restSeconds || 90,
      };
      if (existing) {
        existing.sets.push(stEntry);
        if (!existing.supersetGroup && s.supersetGroup) existing.supersetGroup = s.supersetGroup;
      } else {
        grouped.set(s.exerciseName, {
          muscleGroup: s.muscleGroup,
          supersetGroup: s.supersetGroup || '',
          sets: [stEntry],
        });
      }
    }

    const exercisesDraft: ActiveExerciseDraft[] = Array.from(grouped.entries()).map(([name, info]) => ({
      id: uid(),
      name,
      muscleGroup: info.muscleGroup,
      equipment: 'Barbell',
      restSeconds: info.sets[0]?.restSeconds || 90,
      supersetGroup: info.supersetGroup,
      notes: '',
      showRpe: info.sets.some((st) => st.rpe != null),
      sets: info.sets.map((st) => ({
        id: uid(),
        setType: st.setType,
        reps: st.reps,
        weightKg: st.weightKg,
        rpe: st.rpe,
        completed: false,
      })),
    }));

    setActiveSession({
      programId: w.programId,
      title: w.title,
      startedAtMs: Date.now(),
      notes: '',
      exercises: exercisesDraft,
    });
    setSubTab('train');
  };

  const saveStarterAsRoutine = async (tplId: string) => {
    const tpl = STARTER_ROUTINES.find((r) => r.id === tplId);
    if (!tpl) return;
    const mapped = tpl.exercises
      .map((item) => {
        const preset = findPresetExerciseById(item.exerciseId);
        if (!preset) return null;
        return {
          name: getPresetExerciseName(preset, language),
          muscleGroup: preset.muscleGroup,
          equipment: preset.equipment,
          sets: item.sets,
          reps: String(item.targetReps),
          restSeconds: item.restSeconds,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const created = await apiRequest<WorkoutProgramItem>('/api/physical/programs', {
      method: 'POST',
      body: JSON.stringify({
        name: tpl.titles[language] || tpl.titles.en,
        goal: tpl.goal[language] || tpl.goal.en,
        daysPerWeek: 3,
        scheduleJson: [{ day: 'Day 1', focus: tpl.goal[language] || tpl.goal.en, exercises: mapped }],
      }),
    });
    setData((prev) => (prev ? { ...prev, workoutPrograms: [created, ...prev.workoutPrograms] } : prev));
  };

  const handleDeleteProgram = async (programId: number) => {
    await apiRequest(`/api/physical/programs/${programId}`, { method: 'DELETE' });
    setData((prev) =>
      prev ? { ...prev, workoutPrograms: prev.workoutPrograms.filter((p) => p.id !== programId) } : prev
    );
  };

  const handleSaveCustomRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineName.trim() || routineExercises.length === 0) return;
    setSavingRoutine(true);
    try {
      const created = await apiRequest<WorkoutProgramItem>('/api/physical/programs', {
        method: 'POST',
        body: JSON.stringify({
          name: routineName.trim(),
          goal: routineGoal.trim() || 'Hypertrophy & Strength',
          daysPerWeek: 4,
          scheduleJson: [
            {
              day: 'Routine',
              focus: routineGoal.trim() || 'Strength',
              exercises: routineExercises,
            },
          ],
        }),
      });
      setData((prev) => (prev ? { ...prev, workoutPrograms: [created, ...prev.workoutPrograms] } : prev));
      setRoutineModalOpen(false);
      setRoutineName('');
      setRoutineGoal('');
      setRoutineExercises([]);
    } finally {
      setSavingRoutine(false);
    }
  };

  const handleCreateCustomExercise = async (payload: {
    name: string;
    muscleGroup: string;
    equipment: string;
  }) => {
    const created = await apiRequest<ExerciseItem>('/api/physical/exercises', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setData((prev) => (prev ? { ...prev, exercises: [created, ...prev.exercises] } : prev));
  };

  const handleDeleteCustomExercise = async (id: number) => {
    await apiRequest(`/api/physical/exercises/${id}`, { method: 'DELETE' });
    setData((prev) => (prev ? { ...prev, exercises: prev.exercises.filter((x) => x.id !== id) } : prev));
  };

  const handleDeleteWorkout = async (workoutId: number) => {
    await apiRequest(`/api/physical/workouts/${workoutId}`, { method: 'DELETE' });
    setData((prev) =>
      prev ? { ...prev, workouts: prev.workouts.filter((x) => x.id !== workoutId) } : prev
    );
    void syncWorkspaceSilent();
  };

  const liveSessionStats = (() => {
    if (!activeSession) return { completedSets: 0, totalSets: 0, volume: 0, prCount: 0 };
    let completedSets = 0;
    let totalSets = 0;
    let volume = 0;
    let prCount = 0;

    for (const ex of activeSession.exercises) {
      const hist = getExerciseHistoryStats(data.workouts, ex.name);
      let sessionBest1rmSoFar = hist.bestEst1RM;
      for (const s of ex.sets) {
        totalSets++;
        if (s.completed) {
          completedSets++;
          if (s.setType !== 'warmup') {
            volume += s.reps * s.weightKg;
            const e1 = estimate1RM(s.weightKg, s.reps);
            if (s.weightKg > 0 && s.reps > 0 && (e1 > sessionBest1rmSoFar || s.weightKg > hist.bestWeightKg)) {
              prCount++;
              if (e1 > sessionBest1rmSoFar) sessionBest1rmSoFar = e1;
            }
          }
        }
      }
    }
    return { completedSets, totalSets, volume: Math.round(volume * 10) / 10, prCount };
  })();

  const handleFinishWorkout = async () => {
    if (!activeSession) return;
    setWorkoutError(null);

    const payloadSets: Array<{
      exerciseName: string;
      muscleGroup: string;
      setNumber: number;
      setType: WorkoutSetType;
      reps: number;
      weightKg: number;
      rpe: number | null;
      supersetGroup: string;
      restSeconds: number;
      isPr: boolean;
    }> = [];

    const hasAnyCompleted = activeSession.exercises.some((ex) => ex.sets.some((s) => s.completed));
    const exerciseNotesParts: string[] = [];

    for (const ex of activeSession.exercises) {
      if (ex.notes.trim()) {
        exerciseNotesParts.push(`${ex.name}: ${ex.notes.trim()}`);
      }
      const hist = getExerciseHistoryStats(data.workouts, ex.name);
      let runningBest1rm = hist.bestEst1RM;
      const chosenSets = hasAnyCompleted ? ex.sets.filter((s) => s.completed) : ex.sets.filter((s) => s.reps > 0);
      chosenSets.forEach((s, idx) => {
        const e1 = estimate1RM(s.weightKg, s.reps);
        const isPr =
          s.setType !== 'warmup' &&
          s.weightKg > 0 &&
          s.reps > 0 &&
          (e1 > runningBest1rm || s.weightKg > hist.bestWeightKg);
        if (s.setType !== 'warmup' && e1 > runningBest1rm) runningBest1rm = e1;
        payloadSets.push({
          exerciseName: ex.name,
          muscleGroup: ex.muscleGroup,
          setNumber: idx + 1,
          setType: s.setType,
          reps: Math.max(0, Math.round(s.reps)),
          weightKg: Math.max(0, Number(s.weightKg) || 0),
          rpe: s.rpe,
          supersetGroup: ex.supersetGroup || '',
          restSeconds: s.setType === 'restpause' ? 20 : ex.restSeconds,
          isPr,
        });
      });
    }

    if (payloadSets.length === 0) {
      setWorkoutError(wt.emptySessionHint);
      return;
    }

    const combinedNotes = [activeSession.notes.trim(), ...exerciseNotesParts].filter(Boolean).join(' | ');
    setSavingWorkout(true);
    try {
      const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
      const created = await apiRequest<WorkoutItem>('/api/physical/workouts', {
        method: 'POST',
        body: JSON.stringify({
          programId: activeSession.programId,
          title: activeSession.title.trim() || 'Workout Session',
          performedOn: today,
          durationMinutes,
          notes: combinedNotes,
          sets: payloadSets,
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
              workouts: [created, ...prev.workouts],
              ...(evalRes?.achievements ? { achievements: evalRes.achievements } : {}),
            }
          : prev
      );
      if (evalRes?.newlyUnlocked && evalRes.newlyUnlocked.length > 0) {
        setNewlyUnlockedKeys(evalRes.newlyUnlocked);
      }
      const prCount = payloadSets.filter((s) => s.isPr).length;
      celebrate({
        xp: 45 + prCount * 20,
        confetti: true,
        confettiPalette: prCount > 0 ? 'gold' : 'default',
        sound: 'goal',
        mood: prCount > 0 ? 'crown' : 'fire',
        label:
          prCount > 0
            ? `${t.physicalSuite.workouts.workoutPrBannerPrefix} ${prCount} ${
                prCount === 1
                  ? t.physicalSuite.workouts.workoutPrSingular
                  : t.physicalSuite.workouts.workoutPrPlural
              }`
            : t.physicalSuite.workouts.workoutLoggedBanner,
      });
      setActiveSession(null);
      timer.skipRestTimer();
      setSubTab('history');
      void syncWorkspaceSilent();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      setWorkoutError(msg || t.physicalSuite.workouts.saveWorkoutError);
    } finally {
      setSavingWorkout(false);
    }
  };

  const handleSelectExerciseFromPicker = (item: {
    name: string;
    muscleGroup: string;
    equipment: string;
    defaultRestSeconds: number;
  }) => {
    if (pickerTarget === 'session' && activeSession) {
      const nextEx = buildDraftExercise(
        item.name,
        item.muscleGroup,
        item.equipment,
        3,
        10,
        item.defaultRestSeconds
      );
      setActiveSession((prev) => (prev ? { ...prev, exercises: [...prev.exercises, nextEx] } : prev));
    } else if (pickerTarget === 'routine') {
      setRoutineExercises((prev) => [
        ...prev,
        {
          name: item.name,
          muscleGroup: item.muscleGroup,
          equipment: item.equipment,
          sets: 3,
          reps: '10',
          restSeconds: item.defaultRestSeconds,
        },
      ]);
    }
    setPickerTarget(null);
    setPickerSearch('');
  };

  const handleQuickAddExercise = (item: {
    name: string;
    muscleGroup: string;
    equipment: string;
    defaultRestSeconds: number;
  }) => {
    setWorkoutError(null);
    const nextEx = buildDraftExercise(
      item.name,
      item.muscleGroup,
      item.equipment,
      3,
      10,
      item.defaultRestSeconds
    );
    if (activeSession) {
      setActiveSession((prev) =>
        prev ? { ...prev, exercises: [...prev.exercises, nextEx] } : prev
      );
    } else {
      setActiveSession({
        programId: null,
        title: t.physicalSuite.workouts.todayWorkoutTitle,
        startedAtMs: Date.now(),
        notes: '',
        exercises: [nextEx],
      });
    }
    setSubTab('train');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[var(--pe-surface)] border border-[var(--pe-border)] rounded-xl overflow-x-auto scrollbar-hide">
          {(
            [
              { id: 'train', label: wt.trainTab, icon: Dumbbell },
              { id: 'history', label: wt.historyTab, icon: History },
              { id: 'analytics', label: wt.analyticsTab, icon: BarChart3 },
              { id: 'ranking', label: wt.rankingTab, icon: Medal },
              { id: 'exercises', label: wt.exercisesTab, icon: ListChecks },
            ] as Array<{ id: WorkoutSubTab; label: string; icon: React.ComponentType<{ className?: string }> }>
          ).map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                    : 'text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.id === 'train' && activeSession && (
                  <span
                    className={`font-mono text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded ${
                      active
                        ? 'bg-black/15 text-current'
                        : 'bg-[var(--pe-inset)] text-[var(--pe-accent-teal)]'
                    }`}
                  >
                    {formatDurationClock(elapsedSeconds)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!activeSession && (
          <button
            type="button"
            onClick={startEmptyWorkout}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] hover:opacity-90 text-xs font-bold active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4 shrink-0" />
            <span>{wt.startEmpty}</span>
          </button>
        )}
      </div>

      <AchievementUnlockBanner badgeKeys={newlyUnlockedKeys} onDismiss={() => setNewlyUnlockedKeys([])} />

      {(activeSession ||
        timer.restRemaining > 0 ||
        timer.restCompletedAlert ||
        timer.swRunning ||
        timer.swElapsedMs > 0) &&
        subTab !== 'train' && (
          <div className="w-full p-3 sm:p-3.5 rounded-2xl border border-[var(--pe-accent-teal)]/50 bg-[var(--pe-inset)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setSubTab('train')}
              className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-85 transition-opacity"
            >
              {timer.swRunning && timer.restRemaining <= 0 ? (
                <Watch className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
              ) : (
                <Timer className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--pe-text)] truncate">
                  {timer.restCompletedAlert
                    ? wt.restCompletedTitle
                    : activeSession
                      ? activeSession.title
                      : timer.restRemaining > 0
                        ? wt.restTimer
                        : timerCopy.stopwatch}
                </div>
                <div className="text-[11px] text-[var(--pe-accent-teal)] font-mono tabular-nums flex flex-wrap items-center gap-x-2">
                  {timer.restRemaining > 0 && (
                    <span>
                      {wt.restTimer}: {formatDurationClock(timer.restRemaining)}
                    </span>
                  )}
                  {(timer.swRunning || timer.swElapsedMs > 0) && (
                    <span>
                      {timerCopy.stopwatch}: {formatStopwatchClock(timer.swElapsedMs)}
                    </span>
                  )}
                  {timer.restRemaining <= 0 && !timer.swRunning && timer.swElapsedMs === 0 && activeSession && (
                    <span>
                      {formatDurationClock(elapsedSeconds)} · {liveSessionStats.completedSets}/{liveSessionStats.totalSets}{' '}
                      {wt.completedSets.toLowerCase()}
                    </span>
                  )}
                  {timer.restCompletedAlert && timer.restRemaining <= 0 && !activeSession && (
                    <span>{wt.restCompletedBody}</span>
                  )}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
              {timer.restRemaining > 0 && (
                <>
                  <button
                    type="button"
                    onClick={timer.toggleRestPause}
                    aria-label={timer.restPaused ? wt.restResume : wt.restTimerPause}
                    className="min-h-[44px] sm:min-h-[36px] px-3 sm:px-2.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center gap-1 whitespace-nowrap hover:bg-[var(--pe-control)] transition-colors"
                  >
                    {timer.restPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{timer.restPaused ? wt.restResume : wt.restTimerPause}</span>
                  </button>
                  <button
                    type="button"
                    onClick={timer.skipRestTimer}
                    className="min-h-[44px] sm:min-h-[36px] px-3 sm:px-2.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text-secondary)] inline-flex items-center gap-1 whitespace-nowrap hover:bg-[var(--pe-control)] transition-colors"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>{wt.skipRest}</span>
                  </button>
                </>
              )}

              {(timer.swRunning || timer.swElapsedMs > 0) && (
                <>
                  <button
                    type="button"
                    onClick={timer.toggleStopwatch}
                    className="min-h-[44px] sm:min-h-[36px] px-3 sm:px-2.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center gap-1 whitespace-nowrap hover:bg-[var(--pe-control)] transition-colors"
                  >
                    {timer.swRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timer.swRunning ? timerCopy.pause : timerCopy.resume}</span>
                  </button>
                  <button
                    type="button"
                    onClick={timer.lapStopwatch}
                    className="min-h-[44px] sm:min-h-[36px] px-3 sm:px-2.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text)] inline-flex items-center gap-1 whitespace-nowrap hover:bg-[var(--pe-control)] transition-colors"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{timerCopy.lap}</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setSubTab('train')}
                className="min-h-[44px] sm:min-h-[36px] px-3.5 sm:px-3 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold whitespace-nowrap hover:opacity-90 transition-opacity"
              >
                {activeSession ? wt.activeWorkout : timerCopy.openTimer}
              </button>
            </div>
          </div>
        )}

      {subTab === 'train' && (
        <div className="space-y-5">
          {activeSession ? (
            <ActiveWorkoutSession
              activeSession={activeSession}
              setActiveSession={setActiveSession}
              elapsedSeconds={elapsedSeconds}
              liveSessionStats={liveSessionStats}
              weightUnit={weightUnit}
              workouts={data.workouts}
              savingWorkout={savingWorkout}
              workoutError={workoutError}
              timer={timer}
              onDiscard={() => {
                setActiveSession(null);
                timer.skipRestTimer();
              }}
              onFinish={handleFinishWorkout}
              onOpenExercisePicker={() => setPickerTarget('session')}
              onInspectExercise={setGuideExercise}
            />
          ) : (
            <WorkoutRoutinesLobby
              timer={timer}
              programs={data.workoutPrograms}
              onOpenNewRoutine={() => setRoutineModalOpen(true)}
              onStartFromProgram={startFromProgram}
              onDeleteProgram={handleDeleteProgram}
              onStartFromStarter={startFromStarterTemplate}
              onSaveStarterAsRoutine={saveStarterAsRoutine}
            />
          )}
        </div>
      )}

      {subTab === 'history' && (
        <WorkoutHistoryTab
          workouts={data.workouts}
          weightUnit={weightUnit}
          historyLoading={Boolean(historyLoading.physical)}
          onStartEmptyWorkout={startEmptyWorkout}
          onRepeatWorkout={repeatLoggedWorkout}
          onDeleteWorkout={handleDeleteWorkout}
          onInspectExercise={setGuideExercise}
        />
      )}

      {subTab === 'analytics' && (
        <WorkoutAnalyticsTab
          loggedExerciseNames={loggedExerciseNames}
          selectedExercise={selectedAnalyticsExercise}
          onSelectExercise={setSelectedAnalyticsExercise}
          exerciseAnalytics={exerciseAnalytics}
          weeklyMuscleSplit={weeklyMuscleSplit}
          weightUnit={weightUnit}
          onStartEmptyWorkout={startEmptyWorkout}
        />
      )}

      {subTab === 'ranking' && <WorkoutRankingView />}

      {subTab === 'exercises' && (
        <WorkoutExercisesTab
          customList={customExerciseList}
          workouts={data.workouts}
          weightUnit={weightUnit}
          onCreateCustomExercise={handleCreateCustomExercise}
          onDeleteCustomExercise={handleDeleteCustomExercise}
          onInspectExercise={setGuideExercise}
          onQuickAddExercise={handleQuickAddExercise}
          hasActiveSession={Boolean(activeSession)}
        />
      )}

      <RoutineBuilderModal
        open={routineModalOpen}
        routineName={routineName}
        onChangeRoutineName={setRoutineName}
        routineGoal={routineGoal}
        onChangeRoutineGoal={setRoutineGoal}
        routineExercises={routineExercises}
        setRoutineExercises={setRoutineExercises}
        savingRoutine={savingRoutine}
        onClose={() => setRoutineModalOpen(false)}
        onSubmit={handleSaveCustomRoutine}
        onOpenExercisePicker={() => setPickerTarget('routine')}
      />

      <ExercisePickerModal
        open={pickerTarget !== null}
        pickerSearch={pickerSearch}
        onChangeSearch={setPickerSearch}
        pickerMuscle={pickerMuscle}
        onChangeMuscle={setPickerMuscle}
        customList={customExerciseList}
        onClose={() => setPickerTarget(null)}
        onSelectExercise={handleSelectExerciseFromPicker}
        onInspectExercise={setGuideExercise}
      />

      {guideExercise && (
        <ExerciseGuideModal
          open={true}
          onClose={() => setGuideExercise(null)}
          exerciseName={guideExercise.name}
          muscleGroup={guideExercise.muscleGroup}
          equipment={guideExercise.equipment}
          language={language}
          bestWeight={getExerciseHistoryStats(data.workouts, guideExercise.name).bestWeightKg}
          bestEst1RM={getExerciseHistoryStats(data.workouts, guideExercise.name).bestEst1RM}
          weightUnit={weightUnit}
          overloadSuggestion={computeProgressiveOverloadSuggestion(
            data.workouts,
            guideExercise.name,
            weightUnit,
            language
          )}
          labels={{
            formGuide: wt.formGuide,
            primaryMuscles: wt.primaryMuscles,
            formCues: wt.formCues,
            playAnimation: wt.playAnimation,
            pauseAnimation: wt.pauseAnimation,
            bestWeight: wt.bestWeight,
            best1rm: wt.best1rm,
          }}
        />
      )}
    </div>
  );
};
