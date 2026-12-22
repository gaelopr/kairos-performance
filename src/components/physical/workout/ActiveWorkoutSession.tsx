import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  Dumbbell,
  Link2,
  Minus,
  Plus,
  Timer,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import {
  estimate1RM,
  getExerciseHistoryStats,
  getLocalizedEquipmentLabel,
  getLocalizedMuscleGroupLabel,
  resolveExerciseDesignInfo,
} from '../../../lib/workout/exerciseCatalog.ts';
import { computeProgressiveOverloadSuggestion } from '../../../lib/workout/progressiveOverload.ts';
import type { AppLanguage, WorkoutItem, WorkoutSetType } from '../../../types/domain.ts';
import { Panel, ProgressBar } from '../../ui/Primitives.tsx';
import { ExerciseAnimation, MuscleEngagementDiagram } from '../ExerciseAnimation.tsx';
import { RestTimerPanel } from './RestTimerPanel.tsx';
import { getTimerWidgetCopy } from './timerCopy.ts';
import type { RestTimerController } from './useRestTimer.ts';
import {
  type ActiveSessionState,
  type ActiveSetDraft,
  type GuideExerciseTarget,
  SET_TYPE_BADGES,
  formatDurationClock,
  roundDropsetWeight,
  uid,
} from './workoutTypes.ts';

interface ActiveWorkoutSessionProps {
  activeSession: ActiveSessionState;
  setActiveSession: React.Dispatch<React.SetStateAction<ActiveSessionState | null>>;
  elapsedSeconds: number;
  liveSessionStats: { completedSets: number; totalSets: number; volume: number; prCount: number };
  weightUnit: string;
  workouts: WorkoutItem[];
  savingWorkout: boolean;
  workoutError: string | null;
  timer: RestTimerController;
  onDiscard: () => void;
  onFinish: () => void;
  onOpenExercisePicker: () => void;
  onInspectExercise: (target: GuideExerciseTarget) => void;
}

const SESSION_TRACKER_COPY: Record<
  AppLanguage,
  {
    completeNextSet: string;
    allSetsDone: string;
    fillPrevious: string;
    primaryLabel: string;
    secondaryLabel: string;
    prevPrefix: string;
    collapseCard: string;
    expandCard: string;
    decrease: string;
    increase: string;
    overloadLabel: string;
    applyOverload: string;
  }
> = {
  es: {
    completeNextSet: 'Completar serie',
    allSetsDone: 'Todas completadas',
    fillPrevious: 'Copiar previa',
    primaryLabel: 'Principal',
    secondaryLabel: 'Secundarios',
    prevPrefix: 'Ant.',
    collapseCard: 'Contraer ejercicio',
    expandCard: 'Expandir ejercicio',
    decrease: 'Reducir',
    increase: 'Aumentar',
    overloadLabel: 'Sobrecarga sugerida',
    applyOverload: 'Aplicar',
  },
  en: {
    completeNextSet: 'Log set',
    allSetsDone: 'All sets logged',
    fillPrevious: 'Fill previous',
    primaryLabel: 'Primary',
    secondaryLabel: 'Secondary',
    prevPrefix: 'Prev',
    collapseCard: 'Collapse exercise',
    expandCard: 'Expand exercise',
    decrease: 'Decrease',
    increase: 'Increase',
    overloadLabel: 'Overload hint',
    applyOverload: 'Apply',
  },
  pt: {
    completeNextSet: 'Registrar série',
    allSetsDone: 'Todas concluídas',
    fillPrevious: 'Copiar anterior',
    primaryLabel: 'Principal',
    secondaryLabel: 'Secundários',
    prevPrefix: 'Ant.',
    collapseCard: 'Recolher exercício',
    expandCard: 'Expandir exercício',
    decrease: 'Diminuir',
    increase: 'Aumentar',
    overloadLabel: 'Sugestão de carga',
    applyOverload: 'Aplicar',
  },
  fr: {
    completeNextSet: 'Valider série',
    allSetsDone: 'Toutes validées',
    fillPrevious: 'Copier préc.',
    primaryLabel: 'Principal',
    secondaryLabel: 'Secondaires',
    prevPrefix: 'Préc.',
    collapseCard: 'Réduire l’exercice',
    expandCard: 'Déplier l’exercice',
    decrease: 'Diminuer',
    increase: 'Augmenter',
    overloadLabel: 'Surcharge conseillée',
    applyOverload: 'Appliquer',
  },
  de: {
    completeNextSet: 'Satz loggen',
    allSetsDone: 'Alle erledigt',
    fillPrevious: 'Vorherige übernehmen',
    primaryLabel: 'Primär',
    secondaryLabel: 'Sekundär',
    prevPrefix: 'Vorh.',
    collapseCard: 'Übung einklappen',
    expandCard: 'Übung ausklappen',
    decrease: 'Verringern',
    increase: 'Erhöhen',
    overloadLabel: 'Steigerungs-Tipp',
    applyOverload: 'Übernehmen',
  },
  it: {
    completeNextSet: 'Completa serie',
    allSetsDone: 'Tutte completate',
    fillPrevious: 'Copia prec.',
    primaryLabel: 'Principale',
    secondaryLabel: 'Secondari',
    prevPrefix: 'Prec.',
    collapseCard: 'Comprimi esercizio',
    expandCard: 'Espandi esercizio',
    decrease: 'Diminuisci',
    increase: 'Aumenta',
    overloadLabel: 'Suggerimento carico',
    applyOverload: 'Applica',
  },
};

function roundStepValue(val: number): number {
  return Math.max(0, Math.round(val * 10) / 10);
}

export const ActiveWorkoutSession: React.FC<ActiveWorkoutSessionProps> = ({
  activeSession,
  setActiveSession,
  elapsedSeconds,
  liveSessionStats,
  weightUnit,
  workouts,
  savingWorkout,
  workoutError,
  timer,
  onDiscard,
  onFinish,
  onOpenExercisePicker,
  onInspectExercise,
}) => {
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;
  const copy = SESSION_TRACKER_COPY[language] || SESSION_TRACKER_COPY.en;
  const timerCopy = getTimerWidgetCopy(language);
  const weightStep = weightUnit.toLowerCase() === 'lb' || weightUnit.toLowerCase() === 'lbs' ? 5 : 2.5;

  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const weightInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const repsInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const updateSetField = (
    exerciseId: string,
    setId: string,
    updater: (st: ActiveSetDraft) => ActiveSetDraft
  ) => {
    setActiveSession((prev) =>
      prev
        ? {
            ...prev,
            exercises: prev.exercises.map((item) =>
              item.id === exerciseId
                ? { ...item, sets: item.sets.map((st) => (st.id === setId ? updater(st) : st)) }
                : item
            ),
          }
        : prev
    );
  };

  const toggleSetCompletion = (
    exerciseId: string,
    exerciseName: string,
    restSeconds: number,
    setRow: ActiveSetDraft,
    prevMark?: { weightKg: number; reps: number },
    forceComplete?: boolean
  ) => {
    const nextDone = forceComplete !== undefined ? forceComplete : !setRow.completed;
    updateSetField(exerciseId, setRow.id, (st) => {
      const nextWeight =
        nextDone && st.weightKg === 0 && prevMark && prevMark.weightKg > 0
          ? prevMark.weightKg
          : st.weightKg;
      const nextReps =
        nextDone && st.reps === 0 && prevMark && prevMark.reps > 0 ? prevMark.reps : st.reps;
      return {
        ...st,
        weightKg: nextWeight,
        reps: nextReps,
        completed: nextDone,
      };
    });

    if (nextDone && timer.autoRestEnabled) {
      const isRp = setRow.setType === 'restpause';
      timer.triggerRestTimer(
        isRp ? 20 : restSeconds,
        isRp ? `${exerciseName} · ${wt.restPause}` : exerciseName
      );
    }
  };

  return (
    <div className="space-y-4">
      <Panel className="p-4 sm:p-5 border-[var(--pe-accent-teal)]/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--pe-accent-teal)] mb-1">
              {wt.activeWorkout}
            </div>
            <input
              type="text"
              value={activeSession.title}
              onChange={(e) =>
                setActiveSession((prev) => (prev ? { ...prev, title: e.target.value } : prev))
              }
              className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-1.5 font-display text-base font-bold border border-[var(--pe-input-border)] rounded-xl text-[var(--pe-text)]"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDiscard}
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-semibold text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors whitespace-nowrap"
            >
              {wt.discardWorkout}
            </button>
            <button
              type="button"
              disabled={savingWorkout}
              onClick={onFinish}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap"
            >
              {savingWorkout ? '...' : wt.finishWorkout}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--pe-border)] text-center">
          <div className="p-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            <div className="text-[10px] text-[var(--pe-text-muted)]">{wt.elapsedTime}</div>
            <div className="font-mono text-sm font-bold text-[var(--pe-accent-teal)] tabular-nums">
              {formatDurationClock(elapsedSeconds)}
            </div>
          </div>
          <div className="p-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            <div className="text-[10px] text-[var(--pe-text-muted)]">{wt.totalVolume}</div>
            <div className="font-mono text-sm font-bold text-[var(--pe-text)] tabular-nums">
              {liveSessionStats.volume} {weightUnit}
            </div>
          </div>
          <div className="p-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            <div className="text-[10px] text-[var(--pe-text-muted)]">{wt.completedSets}</div>
            <div className="font-mono text-sm font-bold text-[var(--pe-text)] tabular-nums">
              {liveSessionStats.completedSets}/{liveSessionStats.totalSets}
            </div>
          </div>
          <div className="p-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]">
            <div className="text-[10px] text-[var(--pe-text-muted)]">{wt.prBadge}s</div>
            <div className="font-mono text-sm font-bold text-[var(--pe-accent-amber)] tabular-nums">
              {liveSessionStats.prCount}
            </div>
          </div>
        </div>

        <RestTimerPanel timer={timer} hasActiveSession={true} />
      </Panel>

      {workoutError && (
        <div className="p-3.5 rounded-xl border border-[var(--pe-accent-amber)]/45 bg-[var(--pe-inset)] text-xs text-[var(--pe-accent-amber)]">
          {workoutError}
        </div>
      )}

      {activeSession.exercises.length === 0 ? (
        <Panel className="p-6 text-center space-y-3">
          <Dumbbell className="w-8 h-8 text-[var(--pe-accent-teal)] mx-auto" />
          <p className="text-sm text-[var(--pe-text-secondary)]">{wt.emptySessionHint}</p>
          <button
            type="button"
            onClick={onOpenExercisePicker}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" /> {wt.addExercise}
          </button>
        </Panel>
      ) : (
        <div className="space-y-4">
          {activeSession.exercises.map((ex, exIdx) => {
            const hist = getExerciseHistoryStats(workouts, ex.name);
            const design = resolveExerciseDesignInfo(ex.name, ex.muscleGroup, ex.equipment, language);
            const completedCount = ex.sets.filter((s) => s.completed).length;
            const totalCount = ex.sets.length;
            const allCompleted = totalCount > 0 && completedCount === totalCount;
            const nextPendingIdx = ex.sets.findIndex((s) => !s.completed);
            const nextPendingSet = nextPendingIdx >= 0 ? ex.sets[nextPendingIdx] : undefined;
            const exerciseVolume = Math.round(
              ex.sets.reduce((sum, s) => (s.completed ? sum + s.weightKg * s.reps : sum), 0)
            );
            const hasPreviousMarks = Object.keys(hist.previousSetsByNumber).length > 0;
            const overloadSuggestion = !allCompleted
              ? computeProgressiveOverloadSuggestion(workouts, ex.name, weightUnit, language)
              : null;
            const isCollapsed = Boolean(collapsedMap[ex.id]);

            return (
              <Panel
                key={ex.id}
                className={`p-4 sm:p-5 space-y-3 transition-colors ${
                  allCompleted ? 'border-[var(--pe-accent-teal)]/50' : ''
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() =>
                        onInspectExercise({
                          name: ex.name,
                          muscleGroup: ex.muscleGroup,
                          equipment: ex.equipment,
                        })
                      }
                      aria-label={`${wt.formGuide}: ${ex.name}`}
                      className="group relative shrink-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--pe-accent-teal)]"
                    >
                      <ExerciseAnimation
                        exerciseName={ex.name}
                        muscleGroup={ex.muscleGroup}
                        equipment={ex.equipment}
                        language={language}
                        size="sm"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onInspectExercise({
                          name: ex.name,
                          muscleGroup: ex.muscleGroup,
                          equipment: ex.equipment,
                        })
                      }
                      aria-label={`${copy.primaryLabel}: ${design.primaryMuscle}`}
                      className="shrink-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--pe-accent-teal)] hidden sm:block"
                    >
                      <MuscleEngagementDiagram engagement={design.engagement} size="xs" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            onInspectExercise({
                              name: ex.name,
                              muscleGroup: ex.muscleGroup,
                              equipment: ex.equipment,
                            })
                          }
                          className="font-display text-base font-bold text-[var(--pe-accent-teal)] hover:underline truncate text-left"
                        >
                          {ex.name}
                        </button>
                        {ex.supersetGroup && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-600/35 text-indigo-700 dark:bg-[#1B1D33] dark:border-indigo-400/45 dark:text-indigo-300 text-[10px] font-mono font-bold">
                            SS-{ex.supersetGroup}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[var(--pe-text-muted)] mt-0.5">
                        <span>
                          {getLocalizedMuscleGroupLabel(ex.muscleGroup, language)}
                          {ex.equipment ? ` · ${getLocalizedEquipmentLabel(ex.equipment, language)}` : ''}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[var(--pe-text-secondary)] tabular-nums">
                          · {completedCount}/{totalCount}
                          {exerciseVolume > 0 ? ` · ${exerciseVolume} ${weightUnit}` : ''}
                        </span>
                        {hist.bestEst1RM > 0 && (
                          <span className="font-mono text-[11px] font-semibold text-[var(--pe-accent-amber)] tabular-nums">
                            · {wt.best1rm}: {hist.bestEst1RM} {weightUnit}
                          </span>
                        )}
                      </div>

                      {/* Muscular engagement highlight strip */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-[var(--pe-text-secondary)] font-medium">
                          <span className="w-2 h-2 rounded-[2px] bg-[var(--pe-accent-teal)] shrink-0" />
                          <span className="text-[var(--pe-text-muted)]">{copy.primaryLabel}:</span>
                          <span className="font-semibold text-[var(--pe-text)]">{design.primaryMuscle}</span>
                        </span>
                        {design.secondaryMuscles.length > 0 && (
                          <span className="inline-flex items-center gap-1.5 text-[var(--pe-text-muted)]">
                            <span className="w-2 h-2 rounded-[2px] bg-[var(--pe-accent-amber)] shrink-0" />
                            <span>{copy.secondaryLabel}: {design.secondaryMuscles.join(' · ')}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-wrap shrink-0">
                    {hasPreviousMarks && !allCompleted && (
                      <button
                        type="button"
                        onClick={() => {
                          const prevValues = Object.values(hist.previousSetsByNumber);
                          const fallbackMark = prevValues[prevValues.length - 1];
                          setActiveSession((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  exercises: prev.exercises.map((item) =>
                                    item.id === ex.id
                                      ? {
                                          ...item,
                                          sets: item.sets.map((st, idx) => {
                                            if (st.completed) return st;
                                            const mark = hist.previousSetsByNumber[idx + 1] ?? fallbackMark;
                                            return mark
                                              ? { ...st, weightKg: mark.weightKg, reps: mark.reps }
                                              : st;
                                          }),
                                        }
                                      : item
                                  ),
                                }
                              : prev
                          );
                        }}
                        className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-[11px] font-semibold text-[var(--pe-accent-teal)] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copy.fillPrevious}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const cycle = ['', 'A', 'B', 'C'] as const;
                        const nextGroup =
                          cycle[
                            (cycle.indexOf(ex.supersetGroup as (typeof cycle)[number]) + 1) % cycle.length
                          ] ?? '';
                        setActiveSession((prev) =>
                          prev
                            ? {
                                ...prev,
                                exercises: prev.exercises.map((item) =>
                                  item.id === ex.id ? { ...item, supersetGroup: nextGroup } : item
                                ),
                              }
                            : prev
                        );
                      }}
                      title={ex.supersetGroup ? wt.unlinkSuperset : wt.linkSuperset}
                      className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                        ex.supersetGroup
                          ? 'bg-indigo-50 border-indigo-600/40 text-indigo-700 dark:bg-[#1B1D33] dark:border-indigo-400/50 dark:text-indigo-300'
                          : 'bg-[var(--pe-inset)] border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:bg-[var(--pe-control)]'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>{ex.supersetGroup ? `SS-${ex.supersetGroup}` : wt.linkSuperset}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveSession((prev) =>
                          prev
                            ? {
                                ...prev,
                                exercises: prev.exercises.map((item) =>
                                  item.id === ex.id ? { ...item, showRpe: !item.showRpe } : item
                                ),
                              }
                            : prev
                        )
                      }
                      className={`min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold whitespace-nowrap transition-colors ${
                        ex.showRpe
                          ? 'bg-[var(--pe-inset)] border-[var(--pe-accent-teal)] text-[var(--pe-accent-teal)]'
                          : 'bg-[var(--pe-inset)] border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:bg-[var(--pe-control)]'
                      }`}
                    >
                      {wt.showRpe}
                    </button>

                    <div className="inline-flex items-center gap-1">
                      <select
                        value={ex.restSeconds}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 90;
                          setActiveSession((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  exercises: prev.exercises.map((item) =>
                                    item.id === ex.id ? { ...item, restSeconds: val } : item
                                  ),
                                }
                              : prev
                          );
                        }}
                        aria-label={wt.restTimer}
                        className="min-h-[44px] sm:min-h-[36px] px-2 py-1 text-xs border border-[var(--pe-input-border)] rounded-lg font-mono tabular-nums"
                      >
                        {[45, 60, 90, 120, 150, 180].map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}s
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => timer.triggerRestTimer(ex.restSeconds, ex.name)}
                        title={`${timerCopy.triggerRestLabel} (${ex.restSeconds}s)`}
                        aria-label={`${timerCopy.triggerRestLabel}: ${ex.name} ${ex.restSeconds}s`}
                        className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)] text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] transition-colors"
                      >
                        <Timer className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {activeSession.exercises.length > 1 && (
                      <>
                        <button
                          type="button"
                          disabled={exIdx === 0}
                          onClick={() =>
                            setActiveSession((prev) => {
                              if (!prev || exIdx === 0) return prev;
                              const next = [...prev.exercises];
                              const a = next[exIdx - 1];
                              const b = next[exIdx];
                              if (a && b) {
                                next[exIdx - 1] = b;
                                next[exIdx] = a;
                              }
                              return { ...prev, exercises: next };
                            })
                          }
                          aria-label={wt.moveUp}
                          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[32px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] disabled:opacity-30 transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={exIdx === activeSession.exercises.length - 1}
                          onClick={() =>
                            setActiveSession((prev) => {
                              if (!prev || exIdx >= prev.exercises.length - 1) return prev;
                              const next = [...prev.exercises];
                              const a = next[exIdx];
                              const b = next[exIdx + 1];
                              if (a && b) {
                                next[exIdx] = b;
                                next[exIdx + 1] = a;
                              }
                              return { ...prev, exercises: next };
                            })
                          }
                          aria-label={wt.moveDown}
                          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[32px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] disabled:opacity-30 transition-colors"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedMap((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                      }
                      aria-label={isCollapsed ? copy.expandCard : copy.collapseCard}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                    >
                      {isCollapsed ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronUp className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveSession((prev) =>
                          prev
                            ? {
                                ...prev,
                                exercises: prev.exercises.filter((item) => item.id !== ex.id),
                              }
                            : prev
                        )
                      }
                      className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                      aria-label={`Remove ${ex.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Live exercise set completion progress */}
                <ProgressBar
                  percent={Math.round((completedCount / Math.max(1, totalCount)) * 100)}
                  colorHex={allCompleted ? 'var(--pe-accent-emerald)' : 'var(--pe-accent-teal)'}
                />

                {!isCollapsed && (
                  <>
                    {overloadSuggestion && (
                      <div className="p-2.5 sm:px-3 rounded-xl border border-[var(--pe-accent-teal)]/35 bg-[var(--pe-inset)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-start sm:items-center gap-2 min-w-0">
                          <TrendingUp className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0 mt-0.5 sm:mt-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[var(--pe-text)] truncate">
                              {copy.overloadLabel}: {overloadSuggestion.headline}
                            </div>
                            <div className="text-[11px] text-[var(--pe-text-muted)] truncate">
                              {overloadSuggestion.rationale}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSession((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    exercises: prev.exercises.map((item) => {
                                      if (item.id !== ex.id) return item;
                                      const hasWorkingUncompleted = item.sets.some(
                                        (s) => !s.completed && s.setType !== 'warmup'
                                      );
                                      return {
                                        ...item,
                                        sets: item.sets.map((st) => {
                                          if (st.completed) return st;
                                          if (hasWorkingUncompleted && st.setType === 'warmup') {
                                            return st;
                                          }
                                          return {
                                            ...st,
                                            weightKg: overloadSuggestion.suggestedWeight,
                                            reps: overloadSuggestion.suggestedReps,
                                          };
                                        }),
                                      };
                                    }),
                                  }
                                : prev
                            );
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-[11px] font-bold hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
                        >
                          {copy.applyOverload}
                        </button>
                      </div>
                    )}

                    <input
                      type="text"
                      value={ex.notes}
                      onChange={(e) => {
                        const val = e.target.value;
                        setActiveSession((prev) =>
                          prev
                            ? {
                                ...prev,
                                exercises: prev.exercises.map((item) =>
                                  item.id === ex.id ? { ...item, notes: val } : item
                                ),
                              }
                            : prev
                        );
                      }}
                      placeholder={wt.exerciseNotesPlaceholder}
                      className="w-full min-h-[44px] sm:min-h-[36px] px-3 py-1 text-xs border border-[var(--pe-border)] bg-[var(--pe-inset)] rounded-lg"
                    />

                    {/* Desktop / Tablet Column Headers */}
                    <div className="hidden sm:grid sm:grid-cols-12 gap-1.5 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)]">
                      <div className="col-span-1 text-center">{wt.setNum}</div>
                      <div className="col-span-2">{wt.previous}</div>
                      <div className={`${ex.showRpe ? 'col-span-3' : 'col-span-4'} text-center`}>
                        {wt.weight} ({weightUnit})
                      </div>
                      <div className={`${ex.showRpe ? 'col-span-2' : 'col-span-3'} text-center`}>
                        {wt.reps}
                      </div>
                      {ex.showRpe && <div className="col-span-2 text-center">{wt.rpeLabel}</div>}
                      <div className="col-span-2 text-center">{wt.done}</div>
                    </div>

                    <div className="space-y-2 sm:space-y-1.5">
                      {ex.sets.map((setRow, sIdx) => {
                        const prevMark = hist.previousSetsByNumber[sIdx + 1];
                        const set1rm = estimate1RM(setRow.weightKg, setRow.reps);
                        const isPrRow =
                          setRow.completed &&
                          setRow.setType !== 'warmup' &&
                          setRow.weightKg > 0 &&
                          setRow.reps > 0 &&
                          (set1rm > hist.bestEst1RM || setRow.weightKg > hist.bestWeightKg);
                        const badgeMeta = SET_TYPE_BADGES[setRow.setType] ?? SET_TYPE_BADGES.normal;
                        const nextPendingAfterThis = ex.sets
                          .slice(sIdx + 1)
                          .find((candidate) => !candidate.completed);

                        return (
                          <div
                            key={setRow.id}
                            className={`grid grid-cols-12 gap-2 sm:gap-1.5 items-center p-2.5 sm:p-1.5 rounded-xl border transition-colors ${
                              setRow.completed
                                ? 'bg-[var(--pe-control)]/45 border-[var(--pe-accent-teal)]/50'
                                : 'bg-[var(--pe-inset)] border-[var(--pe-border)]/65'
                            }`}
                          >
                            {/* Set # & Type */}
                            <div className="col-span-2 sm:col-span-1 order-1 flex flex-col items-center justify-center gap-0.5">
                              <div
                                className={`relative w-full min-h-[44px] sm:min-h-[38px] rounded-lg border flex items-center justify-center font-mono text-xs font-bold ${badgeMeta.className}`}
                              >
                                <span>{setRow.setType === 'normal' ? sIdx + 1 : badgeMeta.code}</span>
                                <select
                                  value={setRow.setType}
                                  onChange={(e) => {
                                    const nextType = e.target.value as WorkoutSetType;
                                    updateSetField(ex.id, setRow.id, (st) => ({
                                      ...st,
                                      setType: nextType,
                                    }));
                                  }}
                                  aria-label={`${wt.setTypeLabel} ${sIdx + 1}`}
                                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                >
                                  <option value="normal">
                                    {sIdx + 1} · {wt.normalSet}
                                  </option>
                                  <option value="warmup">W · {wt.warmupSet}</option>
                                  <option value="dropset">D · {wt.dropset}</option>
                                  <option value="restpause">RP · {wt.restPause}</option>
                                  <option value="failure">F · {wt.failureSet}</option>
                                  <option value="myoreps">M · {wt.myoReps}</option>
                                </select>
                              </div>
                              {isPrRow && (
                                <span className="px-1 rounded bg-[var(--pe-accent-amber)] text-white dark:text-[#08120F] text-[9px] font-bold leading-tight">
                                  {wt.prBadge}
                                </span>
                              )}
                            </div>

                            {/* Previous Benchmark (1-tap copy) */}
                            <button
                              type="button"
                              disabled={!prevMark}
                              onClick={() => {
                                if (!prevMark) return;
                                updateSetField(ex.id, setRow.id, (st) => ({
                                  ...st,
                                  weightKg: prevMark.weightKg,
                                  reps: prevMark.reps,
                                }));
                              }}
                              className="col-span-6 sm:col-span-2 order-2 min-h-[44px] sm:min-h-[38px] px-2 sm:px-1 text-left text-xs sm:text-[11px] font-mono text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)] truncate disabled:opacity-60 tabular-nums transition-colors"
                            >
                              <span className="sm:hidden text-[10px] uppercase mr-1 opacity-70">
                                {copy.prevPrefix}
                              </span>
                              {prevMark ? `${prevMark.weightKg}×${prevMark.reps}` : '—'}
                            </button>

                            {/* Done Toggle + Remove (Top-right on mobile, last col on desktop) */}
                            <div className="col-span-4 sm:col-span-2 order-3 sm:order-6 flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleSetCompletion(
                                    ex.id,
                                    ex.name,
                                    ex.restSeconds,
                                    setRow,
                                    prevMark
                                  )
                                }
                                aria-label={`${wt.done} ${sIdx + 1}`}
                                className={`min-h-[44px] sm:min-h-[40px] flex-1 rounded-lg flex items-center justify-center transition-colors ${
                                  setRow.completed
                                    ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                                    : 'bg-[var(--pe-surface)] border border-[var(--pe-input-border)] text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:border-[var(--pe-accent-teal)]/60'
                                }`}
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              {ex.sets.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setActiveSession((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            exercises: prev.exercises.map((item) =>
                                              item.id === ex.id
                                                ? {
                                                    ...item,
                                                    sets: item.sets.filter(
                                                      (st) => st.id !== setRow.id
                                                    ),
                                                  }
                                                : item
                                            ),
                                          }
                                        : prev
                                    )
                                  }
                                  aria-label="Remove set"
                                  className="min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[32px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            {/* Weight Stepper */}
                            <div
                              className={`${
                                ex.showRpe ? 'col-span-5 sm:col-span-3' : 'col-span-6 sm:col-span-4'
                              } order-4 sm:order-3`}
                            >
                              <div className="sm:hidden text-[10px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)] mb-1 px-0.5">
                                {wt.weight} ({weightUnit})
                              </div>
                              <div className="flex items-center rounded-lg border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] overflow-hidden focus-within:border-[var(--pe-accent-teal)]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSetField(ex.id, setRow.id, (st) => ({
                                      ...st,
                                      weightKg: roundStepValue(st.weightKg - weightStep),
                                    }))
                                  }
                                  aria-label={`${copy.decrease} ${wt.weight}`}
                                  className="min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[32px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors shrink-0"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <input
                                  ref={(el) => {
                                    weightInputRefs.current[setRow.id] = el;
                                  }}
                                  type="number"
                                  inputMode="decimal"
                                  min={0}
                                  step="0.5"
                                  value={setRow.weightKg}
                                  onFocus={(e) => e.currentTarget.select()}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      repsInputRefs.current[setRow.id]?.focus();
                                    }
                                  }}
                                  onChange={(e) => {
                                    const val = Math.max(0, Number(e.target.value) || 0);
                                    updateSetField(ex.id, setRow.id, (st) => ({
                                      ...st,
                                      weightKg: val,
                                    }));
                                  }}
                                  aria-label={`${ex.name} ${wt.weight}`}
                                  className="pe-num-input w-full min-w-0 min-h-[44px] sm:min-h-[40px] px-1 py-1 text-center font-mono text-sm font-semibold border-0 bg-transparent tabular-nums"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSetField(ex.id, setRow.id, (st) => ({
                                      ...st,
                                      weightKg: roundStepValue(st.weightKg + weightStep),
                                    }))
                                  }
                                  aria-label={`${copy.increase} ${wt.weight}`}
                                  className="min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[32px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors shrink-0"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Reps Stepper */}
                            <div
                              className={`${
                                ex.showRpe ? 'col-span-5 sm:col-span-2' : 'col-span-6 sm:col-span-3'
                              } order-5 sm:order-4`}
                            >
                              <div className="sm:hidden text-[10px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)] mb-1 px-0.5">
                                {wt.reps}
                              </div>
                              <div className="flex items-center rounded-lg border border-[var(--pe-input-border)] bg-[var(--pe-input-bg)] overflow-hidden focus-within:border-[var(--pe-accent-teal)]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSetField(ex.id, setRow.id, (st) => ({
                                      ...st,
                                      reps: Math.max(0, st.reps - 1),
                                    }))
                                  }
                                  aria-label={`${copy.decrease} ${wt.reps}`}
                                  className="min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[32px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors shrink-0"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <input
                                  ref={(el) => {
                                    repsInputRefs.current[setRow.id] = el;
                                  }}
                                  type="number"
                                  inputMode="numeric"
                                  min={0}
                                  value={setRow.reps}
                                  onFocus={(e) => e.currentTarget.select()}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      if (!setRow.completed) {
                                        toggleSetCompletion(
                                          ex.id,
                                          ex.name,
                                          ex.restSeconds,
                                          setRow,
                                          prevMark,
                                          true
                                        );
                                      }
                                      if (nextPendingAfterThis) {
                                        weightInputRefs.current[nextPendingAfterThis.id]?.focus();
                                      }
                                    }
                                  }}
                                  onChange={(e) => {
                                    const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                                    updateSetField(ex.id, setRow.id, (st) => ({ ...st, reps: val }));
                                  }}
                                  aria-label={`${ex.name} ${wt.reps}`}
                                  className="pe-num-input w-full min-w-0 min-h-[44px] sm:min-h-[40px] px-1 py-1 text-center font-mono text-sm font-semibold border-0 bg-transparent tabular-nums"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSetField(ex.id, setRow.id, (st) => ({
                                      ...st,
                                      reps: st.reps + 1,
                                    }))
                                  }
                                  aria-label={`${copy.increase} ${wt.reps}`}
                                  className="min-h-[44px] sm:min-h-[40px] min-w-[44px] sm:min-w-[32px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors shrink-0"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Optional RPE */}
                            {ex.showRpe && (
                              <div className="col-span-2 sm:col-span-2 order-6 sm:order-5">
                                <div className="sm:hidden text-[10px] font-semibold uppercase tracking-wider text-[var(--pe-text-muted)] mb-1 text-center">
                                  {wt.rpeLabel}
                                </div>
                                <select
                                  value={setRow.rpe ?? ''}
                                  onChange={(e) => {
                                    const raw = e.target.value;
                                    const val = raw ? Number(raw) : null;
                                    updateSetField(ex.id, setRow.id, (st) => ({ ...st, rpe: val }));
                                  }}
                                  aria-label={`${ex.name} ${wt.rpeLabel}`}
                                  className="w-full min-h-[44px] sm:min-h-[40px] px-1 py-1 text-center font-mono text-xs font-semibold border border-[var(--pe-input-border)] rounded-lg tabular-nums"
                                >
                                  <option value="">—</option>
                                  {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((v) => (
                                    <option key={v} value={v}>
                                      {v}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Logging Actions Bar */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      <button
                        type="button"
                        disabled={!nextPendingSet}
                        onClick={() => {
                          if (!nextPendingSet) return;
                          const prevMark = hist.previousSetsByNumber[nextPendingIdx + 1];
                          toggleSetCompletion(
                            ex.id,
                            ex.name,
                            ex.restSeconds,
                            nextPendingSet,
                            prevMark,
                            true
                          );
                        }}
                        className={`col-span-2 sm:col-span-1 min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                          nextPendingSet
                            ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] hover:opacity-90'
                            : 'bg-[var(--pe-inset)] border border-[var(--pe-accent-emerald)]/45 text-[var(--pe-accent-emerald)]'
                        }`}
                      >
                        <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {nextPendingSet
                            ? `${copy.completeNextSet} #${nextPendingIdx + 1}`
                            : copy.allSetsDone}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const last = ex.sets[ex.sets.length - 1];
                          setActiveSession((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  exercises: prev.exercises.map((item) =>
                                    item.id === ex.id
                                      ? {
                                          ...item,
                                          sets: [
                                            ...item.sets,
                                            {
                                              id: uid(),
                                              setType: 'normal',
                                              reps: last ? last.reps : 10,
                                              weightKg: last ? last.weightKg : 0,
                                              rpe: null,
                                              completed: false,
                                            },
                                          ],
                                        }
                                      : item
                                  ),
                                }
                              : prev
                          );
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" /> {wt.addSet}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const last = ex.sets[ex.sets.length - 1];
                          setActiveSession((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  exercises: prev.exercises.map((item) =>
                                    item.id === ex.id
                                      ? {
                                          ...item,
                                          sets: [
                                            ...item.sets,
                                            {
                                              id: uid(),
                                              setType: 'dropset',
                                              reps: last ? last.reps : 10,
                                              weightKg: last ? roundDropsetWeight(last.weightKg) : 0,
                                              rpe: 9.5,
                                              completed: false,
                                            },
                                          ],
                                        }
                                      : item
                                  ),
                                }
                              : prev
                          );
                        }}
                        className="min-h-[44px] px-3 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-accent-blue)]/40 text-xs font-semibold text-[var(--pe-accent-blue)] hover:bg-[var(--pe-control)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        {wt.addDropset}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const last = ex.sets[ex.sets.length - 1];
                          setActiveSession((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  exercises: prev.exercises.map((item) =>
                                    item.id === ex.id
                                      ? {
                                          ...item,
                                          sets: [
                                            ...item.sets,
                                            {
                                              id: uid(),
                                              setType: 'restpause',
                                              reps: 5,
                                              weightKg: last ? last.weightKg : 0,
                                              rpe: 9.5,
                                              completed: false,
                                            },
                                          ],
                                        }
                                      : item
                                  ),
                                }
                              : prev
                          );
                        }}
                        className="col-span-2 sm:col-span-1 min-h-[44px] px-3 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-accent-teal)]/40 text-xs font-semibold text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        {wt.addRestPause}
                      </button>
                    </div>
                  </>
                )}
              </Panel>
            );
          })}

          <Panel className="p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <button
                type="button"
                onClick={onOpenExercisePicker}
                className="sm:col-span-5 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-accent-teal)]/50 text-xs font-bold text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" /> {wt.addExercise}
              </button>
              <input
                type="text"
                value={activeSession.notes}
                onChange={(e) =>
                  setActiveSession((prev) => (prev ? { ...prev, notes: e.target.value } : prev))
                }
                placeholder={wt.sessionNotes}
                className="sm:col-span-7 min-h-[44px] px-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
              />
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
};
