import React from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import {
  findPresetExerciseById,
  getPresetExerciseName,
  STARTER_ROUTINES,
} from '../../../lib/workout/exerciseCatalog.ts';
import type { WorkoutProgramItem } from '../../../types/domain.ts';
import { Panel, SectionTitle } from '../../ui/Primitives.tsx';
import { ExerciseAnimation } from '../ExerciseAnimation.tsx';
import { RestTimerPanel } from './RestTimerPanel.tsx';
import type { RestTimerController } from './useRestTimer.ts';

interface WorkoutRoutinesLobbyProps {
  timer: RestTimerController;
  programs: WorkoutProgramItem[];
  onOpenNewRoutine: () => void;
  onStartFromProgram: (program: WorkoutProgramItem) => void;
  onDeleteProgram: (programId: number) => void;
  onStartFromStarter: (tplId: string) => void;
  onSaveStarterAsRoutine: (tplId: string) => void;
}

export const WorkoutRoutinesLobby: React.FC<WorkoutRoutinesLobbyProps> = ({
  timer,
  programs,
  onOpenNewRoutine,
  onStartFromProgram,
  onDeleteProgram,
  onStartFromStarter,
  onSaveStarterAsRoutine,
}) => {
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;

  return (
    <div className="space-y-6">
      <Panel className="p-4 sm:p-5">
        <RestTimerPanel timer={timer} hasActiveSession={false} />
      </Panel>
      <Panel className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SectionTitle title={wt.myRoutines} subtitle={`${programs.length}`} />
          <button
            type="button"
            onClick={onOpenNewRoutine}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--pe-text)] text-[var(--pe-surface)] hover:opacity-90 text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity"
          >
            <Plus className="w-4 h-4" /> {wt.newRoutine}
          </button>
        </div>

        {programs.length === 0 ? (
          <p className="text-xs text-[var(--pe-text-muted)]">{wt.noWorkoutsYet}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {programs.map((prog) => {
              const exList = prog.scheduleJson?.flatMap((d) => d.exercises ?? []) ?? [];
              const totalSets = exList.reduce((acc, item) => acc + (Number(item.sets) || 0), 0);
              return (
                <div
                  key={prog.id}
                  className="p-4 rounded-2xl border border-[var(--pe-border)] bg-[var(--pe-inset)] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-display text-sm font-bold text-[var(--pe-text)] truncate">
                          {prog.name}
                        </h4>
                        <p className="text-xs text-[var(--pe-text-muted)] truncate">
                          {prog.goal}
                          {totalSets > 0 && (
                            <span className="font-mono tabular-nums">
                              {' '}
                              · {totalSets} {wt.setsLabel}
                            </span>
                          )}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteProgram(prog.id)}
                        className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                        aria-label={`${t.physicalSuite.common.deleteItemPrefix} ${prog.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {exList.length > 0 && (
                      <div className="flex items-center gap-2 overflow-hidden">
                        {exList.slice(0, 3).map((ex, idx) => (
                          <ExerciseAnimation
                            key={idx}
                            exerciseName={ex.name}
                            muscleGroup={ex.muscleGroup || 'Chest'}
                            equipment={ex.equipment || ''}
                            language={language}
                            size="sm"
                          />
                        ))}
                        {exList.length > 3 && (
                          <span className="text-[11px] font-mono font-semibold text-[var(--pe-text-muted)] tabular-nums pl-1">
                            +{exList.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="text-xs text-[var(--pe-text-secondary)] space-y-0.5">
                      {exList.slice(0, 4).map((ex, idx) => (
                        <div key={idx} className="truncate font-mono tabular-nums">
                          · {ex.sets}×{ex.reps}{' '}
                          <span className="font-sans font-medium">{ex.name}</span>
                        </div>
                      ))}
                      {exList.length > 4 && (
                        <div className="text-[11px] text-[var(--pe-text-muted)]">
                          +{exList.length - 4} {t.physicalSuite.common.moreWord}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartFromProgram(prog)}
                    className="w-full min-h-[44px] py-2 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold hover:opacity-90 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> {wt.startRoutine}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <Panel className="p-5 sm:p-6 space-y-4">
        <SectionTitle title={wt.starterTemplates} subtitle="Push / Pull / Legs / Full Body" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STARTER_ROUTINES.map((tpl) => {
            const totalSets = tpl.exercises.reduce((acc, item) => acc + item.sets, 0);
            return (
              <div
                key={tpl.id}
                className="p-4 rounded-2xl border border-[var(--pe-border)] bg-[var(--pe-inset)] flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  <div>
                    <h4 className="font-display text-sm font-bold text-[var(--pe-text)]">
                      {tpl.titles[language] || tpl.titles.en}
                    </h4>
                    <p className="text-xs text-[var(--pe-text-muted)]">
                      {tpl.goal[language] || tpl.goal.en}
                      <span className="font-mono tabular-nums">
                        {' '}
                        · {totalSets} {wt.setsLabel}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 overflow-hidden">
                    {tpl.exercises.slice(0, 3).map((item) => {
                      const ex = findPresetExerciseById(item.exerciseId);
                      if (!ex) return null;
                      return (
                        <ExerciseAnimation
                          key={item.exerciseId}
                          exerciseName={getPresetExerciseName(ex, language)}
                          muscleGroup={ex.muscleGroup}
                          equipment={ex.equipment}
                          language={language}
                          size="sm"
                        />
                      );
                    })}
                    {tpl.exercises.length > 3 && (
                      <span className="text-[11px] font-mono font-semibold text-[var(--pe-text-muted)] tabular-nums pl-1">
                        +{tpl.exercises.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-[var(--pe-text-secondary)] space-y-0.5">
                    {tpl.exercises.map((item) => {
                      const ex = findPresetExerciseById(item.exerciseId);
                      if (!ex) return null;
                      return (
                        <div key={item.exerciseId} className="truncate font-mono tabular-nums">
                          · {item.sets}×{item.targetReps}{' '}
                          <span className="font-sans font-medium">{getPresetExerciseName(ex, language)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onStartFromStarter(tpl.id)}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold hover:opacity-90 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> {wt.startRoutine}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveStarterAsRoutine(tpl.id)}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-surface)] text-xs font-semibold text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                  >
                    + {wt.saveRoutine}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
};
