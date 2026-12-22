import React from 'react';
import { Clock, RotateCcw, Trash2, Trophy } from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import type { WorkoutItem } from '../../../types/domain.ts';
import { EmptyBlock, Panel, SectionTitle } from '../../ui/Primitives.tsx';
import { type GuideExerciseTarget, SET_TYPE_BADGES } from './workoutTypes.ts';

interface WorkoutHistoryTabProps {
  workouts: WorkoutItem[];
  weightUnit: string;
  historyLoading: boolean;
  onStartEmptyWorkout: () => void;
  onRepeatWorkout: (w: WorkoutItem) => void;
  onDeleteWorkout: (id: number) => void;
  onInspectExercise: (target: GuideExerciseTarget) => void;
}

export const WorkoutHistoryTab: React.FC<WorkoutHistoryTabProps> = ({
  workouts,
  weightUnit,
  historyLoading,
  onStartEmptyWorkout,
  onRepeatWorkout,
  onDeleteWorkout,
  onInspectExercise,
}) => {
  const { t } = useAppPreferences();
  const wt = t.physical.workoutSuite;

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <SectionTitle
        title={wt.historyTab}
        subtitle={
          historyLoading
            ? `${workouts.length} ${t.physicalSuite.workouts.sessionsLoadingHistory}`
            : `${workouts.length} ${t.physicalSuite.workouts.sessionsLabel}`
        }
      />
      {workouts.length === 0 ? (
        <EmptyBlock
          title={wt.historyTab}
          description={wt.noWorkoutsYet}
          actionLabel={wt.startEmpty}
          onAction={onStartEmptyWorkout}
        />
      ) : (
        <div className="space-y-4">
          {workouts.map((w) => {
            const grouped = new Map<string, typeof w.sets>();
            for (const s of w.sets ?? []) {
              const arr = grouped.get(s.exerciseName) ?? [];
              arr.push(s);
              grouped.set(s.exerciseName, arr);
            }
            const prsInWorkout = (w.sets ?? []).filter((s) => s.isPr).length;

            return (
              <div
                key={w.id}
                className="p-4 rounded-2xl border border-[var(--pe-border)] bg-[var(--pe-inset)] space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-display text-base font-bold text-[var(--pe-text)]">{w.title}</h4>
                      {prsInWorkout > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--pe-surface)] border border-[var(--pe-accent-amber)]/45 text-[var(--pe-accent-amber)] text-[10px] font-bold">
                          <Trophy className="w-3 h-3" /> {prsInWorkout} {wt.prBadge}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[var(--pe-text-muted)] font-mono tabular-nums mt-0.5">
                      <span>{w.performedOn}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {w.durationMinutes}m
                      </span>
                      <span>
                        {w.totalVolume} {weightUnit}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onRepeatWorkout(w)}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-surface)] text-xs font-semibold text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> {wt.repeatWorkout}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWorkout(w.id)}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                      aria-label={`${t.physicalSuite.common.deleteItemPrefix} ${w.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {grouped.size > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[var(--pe-border)]">
                    {Array.from(grouped.entries()).map(([exName, sets]) => {
                      const ssGroup = sets?.find((s) => s.supersetGroup)?.supersetGroup;
                      const muscleGroup = sets?.[0]?.muscleGroup || 'Chest';
                      return (
                        <div
                          key={exName}
                          className="p-2.5 rounded-xl bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                onInspectExercise({
                                  name: exName,
                                  muscleGroup,
                                  equipment: '',
                                })
                              }
                              className="min-h-[44px] sm:min-h-0 flex items-center font-semibold text-[var(--pe-text)] hover:text-[var(--pe-accent-teal)] truncate text-left transition-colors"
                            >
                              {exName}
                            </button>
                            {ssGroup && (
                              <span className="text-[10px] font-mono font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                                SS-{ssGroup}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono text-[var(--pe-text-secondary)] tabular-nums">
                            {(sets ?? []).map((s) => {
                              const stCode =
                                s.setType && s.setType !== 'normal' ? SET_TYPE_BADGES[s.setType]?.code : '';
                              return (
                                <span
                                  key={s.id}
                                  className={`px-1.5 py-0.5 rounded ${
                                    s.isPr
                                      ? 'bg-[var(--pe-inset)] border border-[var(--pe-accent-amber)]/45 text-[var(--pe-accent-amber)] font-semibold'
                                      : 'bg-[var(--pe-inset)] text-[var(--pe-text-secondary)]'
                                  }`}
                                >
                                  {stCode ? `${stCode} ` : ''}
                                  {s.weightKg}
                                  {weightUnit}×{s.reps}
                                  {s.rpe ? ` @${s.rpe}` : ''}
                                  {s.isPr ? ' ★' : ''}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {w.notes && <p className="text-xs text-[var(--pe-text-muted)] italic">{w.notes}</p>}
              </div>
            );
          })}
        </div>
      )}
    </Panel>
  );
};
