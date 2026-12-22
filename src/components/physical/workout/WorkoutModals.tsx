import React from 'react';
import { Info, Plus, Search, Trash2, X } from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import { normalizeSearchText } from '../../../lib/i18n/crossLingualSearch.ts';
import {
  getLocalizedEquipmentLabel,
  getLocalizedMuscleGroupLabel,
  resolveExerciseDesignInfo,
  searchPresetExercisesCrossLingual,
  WORKOUT_MUSCLE_GROUPS,
} from '../../../lib/workout/exerciseCatalog.ts';
import { ExerciseAnimation, MuscleEngagementDiagram } from '../ExerciseAnimation.tsx';
import type { GuideExerciseTarget, RoutineBuilderExercise } from './workoutTypes.ts';

interface RoutineBuilderModalProps {
  open: boolean;
  routineName: string;
  onChangeRoutineName: (val: string) => void;
  routineGoal: string;
  onChangeRoutineGoal: (val: string) => void;
  routineExercises: RoutineBuilderExercise[];
  setRoutineExercises: React.Dispatch<React.SetStateAction<RoutineBuilderExercise[]>>;
  savingRoutine: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onOpenExercisePicker: () => void;
}

export const RoutineBuilderModal: React.FC<RoutineBuilderModalProps> = ({
  open,
  routineName,
  onChangeRoutineName,
  routineGoal,
  onChangeRoutineGoal,
  routineExercises,
  setRoutineExercises,
  savingRoutine,
  onClose,
  onSubmit,
  onOpenExercisePicker,
}) => {
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={wt.newRoutine}
    >
      <div className="w-full sm:max-w-lg bg-[var(--pe-surface)] rounded-t-3xl sm:rounded-2xl border border-[var(--pe-border)] max-h-[90dvh] pb-[env(safe-area-inset-bottom)] sm:pb-0 flex flex-col overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-[var(--pe-border)] flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[var(--pe-text)]">{wt.newRoutine}</h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          <input
            type="text"
            required
            value={routineName}
            onChange={(e) => onChangeRoutineName(e.target.value)}
            placeholder={wt.routineName}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
          />
          <input
            type="text"
            value={routineGoal}
            onChange={(e) => onChangeRoutineGoal(e.target.value)}
            placeholder={wt.routineGoal}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
          />

          <div className="space-y-2">
            {routineExercises.map((rex, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-[var(--pe-text)] truncate">{rex.name}</div>
                  <div className="text-[11px] text-[var(--pe-text-muted)]">
                    {getLocalizedMuscleGroupLabel(rex.muscleGroup, language)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={rex.sets}
                    onChange={(e) =>
                      setRoutineExercises((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, sets: Math.max(1, Number(e.target.value) || 1) } : it))
                      )
                    }
                    className="w-14 min-h-[44px] sm:min-h-[36px] px-2 text-xs text-center font-mono border border-[var(--pe-input-border)] rounded-lg tabular-nums"
                    title={wt.completedSets}
                  />
                  <span className="text-xs text-[var(--pe-text-muted)]">×</span>
                  <input
                    type="text"
                    value={rex.reps}
                    onChange={(e) =>
                      setRoutineExercises((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, reps: e.target.value } : it))
                      )
                    }
                    className="w-14 min-h-[44px] sm:min-h-[36px] px-2 text-xs text-center font-mono border border-[var(--pe-input-border)] rounded-lg tabular-nums"
                    title={wt.reps}
                  />
                  <button
                    type="button"
                    onClick={() => setRoutineExercises((prev) => prev.filter((_, i) => i !== idx))}
                    className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={onOpenExercisePicker}
              className="w-full min-h-[44px] rounded-xl border border-dashed border-[var(--pe-border-strong)] text-xs font-semibold text-[var(--pe-accent-teal)] hover:border-[var(--pe-accent-teal)] inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" /> {wt.addExercise}
            </button>
          </div>

          <button
            type="submit"
            disabled={savingRoutine || !routineName.trim() || routineExercises.length === 0}
            className="w-full min-h-[48px] rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {savingRoutine ? '...' : wt.saveRoutine}
          </button>
        </form>
      </div>
    </div>
  );
};

interface PickerCustomItem {
  id: string;
  dbId: number | null;
  name: string;
  muscleGroup: string;
  equipment: string;
  defaultRestSeconds: number;
  isCustom: boolean;
}

interface ExercisePickerModalProps {
  open: boolean;
  pickerSearch: string;
  onChangeSearch: (val: string) => void;
  pickerMuscle: string;
  onChangeMuscle: (val: string) => void;
  customList: PickerCustomItem[];
  onClose: () => void;
  onSelectExercise: (item: {
    name: string;
    muscleGroup: string;
    equipment: string;
    defaultRestSeconds: number;
  }) => void;
  onInspectExercise: (target: GuideExerciseTarget) => void;
}

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  open,
  pickerSearch,
  onChangeSearch,
  pickerMuscle,
  onChangeMuscle,
  customList,
  onClose,
  onSelectExercise,
  onInspectExercise,
}) => {
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;
  if (!open) return null;

  const q = normalizeSearchText(pickerSearch);
  const custom = customList.filter((item) => {
    const matchMuscle = pickerMuscle === 'all' || item.muscleGroup === pickerMuscle;
    const matchQuery =
      !q ||
      normalizeSearchText(item.name).includes(q) ||
      normalizeSearchText(item.equipment).includes(q) ||
      normalizeSearchText(item.muscleGroup).includes(q) ||
      normalizeSearchText(getLocalizedMuscleGroupLabel(item.muscleGroup, language)).includes(q);
    return matchMuscle && matchQuery;
  });
  const preset = searchPresetExercisesCrossLingual(pickerSearch, pickerMuscle, language).map((m) => ({
    id: m.exercise.id,
    dbId: null as number | null,
    name: m.localizedName,
    canonicalName: m.exercise.canonicalName,
    muscleGroup: m.exercise.muscleGroup,
    equipment: m.exercise.equipment,
    defaultRestSeconds: m.exercise.defaultRestSeconds,
    isCustom: false,
    matchedSourceTerm:
      m.matchedSourceTerm && normalizeSearchText(m.matchedSourceTerm) !== normalizeSearchText(m.localizedName)
        ? m.matchedSourceTerm
        : undefined,
  }));
  const firstPreset = preset[0];
  const topRedirect =
    pickerSearch.trim() && firstPreset?.matchedSourceTerm
      ? { source: pickerSearch.trim(), target: firstPreset.name, item: firstPreset }
      : null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-xs flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={wt.addExercise}
    >
      <div className="w-full sm:max-w-lg bg-[var(--pe-surface)] rounded-t-3xl sm:rounded-2xl border border-[var(--pe-border)] max-h-[88dvh] pb-[env(safe-area-inset-bottom)] sm:pb-0 flex flex-col overflow-hidden shadow-xl">
        <div className="px-5 py-3.5 border-b border-[var(--pe-border)] flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[var(--pe-text)]">{wt.addExercise}</h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-2.5 border-b border-[var(--pe-border)] bg-[var(--pe-inset)]">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--pe-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={pickerSearch}
              onChange={(e) => onChangeSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && pickerSearch.trim()) {
                  const topMatch = custom[0] ?? preset[0];
                  if (topMatch) {
                    e.preventDefault();
                    onSelectExercise(topMatch);
                  }
                }
              }}
              placeholder={wt.searchExercise}
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
            />
          </div>
          {topRedirect && (
            <button
              type="button"
              onClick={() => onSelectExercise(topRedirect.item)}
              className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-accent-teal)]/35 text-xs font-medium text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] transition-colors"
            >
              <span className="truncate">
                ↳ "{topRedirect.source}" → <span className="font-semibold">{topRedirect.target}</span>
              </span>
              <span className="shrink-0 font-semibold">+ {wt.addExercise}</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
            <button
              type="button"
              onClick={() => onChangeMuscle('all')}
              className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                pickerMuscle === 'all'
                  ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                  : 'bg-[var(--pe-surface)] border border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:bg-[var(--pe-control)]'
              }`}
            >
              {wt.allMuscles}
            </button>
            {WORKOUT_MUSCLE_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChangeMuscle(g)}
                className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  pickerMuscle === g
                    ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                    : 'bg-[var(--pe-surface)] border border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:bg-[var(--pe-control)]'
                }`}
              >
                {getLocalizedMuscleGroupLabel(g, language)}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-[var(--pe-border)] overflow-y-auto flex-1">
          {custom.map((item) => {
            const design = resolveExerciseDesignInfo(
              item.name,
              item.muscleGroup,
              item.equipment,
              language
            );
            return (
              <div
                key={item.id}
                className="px-5 py-2.5 min-h-[64px] flex items-center justify-between gap-3 hover:bg-[var(--pe-inset)] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectExercise(item)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <ExerciseAnimation
                    exerciseName={item.name}
                    muscleGroup={item.muscleGroup}
                    equipment={item.equipment}
                    language={language}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--pe-accent-teal)] truncate">
                      ★ {item.name}
                    </div>
                    <div className="text-xs text-[var(--pe-text-muted)] truncate">
                      {getLocalizedMuscleGroupLabel(item.muscleGroup, language)}
                      {item.equipment
                        ? ` · ${getLocalizedEquipmentLabel(item.equipment, language)}`
                        : ''}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[var(--pe-text-secondary)] truncate mt-0.5">
                      <span className="inline-flex items-center gap-1 truncate">
                        <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--pe-accent-teal)] shrink-0" />
                        <span className="truncate">{design.primaryMuscle}</span>
                      </span>
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <MuscleEngagementDiagram
                    engagement={design.engagement}
                    size="xs"
                    className="hidden sm:flex mr-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onInspectExercise({
                        name: item.name,
                        muscleGroup: item.muscleGroup,
                        equipment: item.equipment,
                      })
                    }
                    aria-label={`${wt.formGuide}: ${item.name}`}
                    className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)] transition-colors"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectExercise(item)}
                    aria-label={`${wt.addExercise}: ${item.name}`}
                    className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
          {preset.map((item) => {
            const design = resolveExerciseDesignInfo(
              item.name,
              item.muscleGroup,
              item.equipment,
              language
            );
            return (
              <div
                key={item.id}
                className="px-5 py-2.5 min-h-[64px] flex items-center justify-between gap-3 hover:bg-[var(--pe-inset)] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectExercise(item)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left"
                >
                  <ExerciseAnimation
                    exerciseName={item.name}
                    muscleGroup={item.muscleGroup}
                    equipment={item.equipment}
                    language={language}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--pe-text)] truncate">
                      {item.name}
                      {item.matchedSourceTerm && (
                        <span className="ml-1.5 text-[11px] font-normal text-[var(--pe-accent-teal)]">
                          ⇄ {item.matchedSourceTerm}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--pe-text-muted)] truncate">
                      {getLocalizedMuscleGroupLabel(item.muscleGroup, language)}
                      {item.equipment
                        ? ` · ${getLocalizedEquipmentLabel(item.equipment, language)}`
                        : ''}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] truncate mt-0.5">
                      <span className="inline-flex items-center gap-1 text-[var(--pe-text-secondary)] truncate">
                        <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--pe-accent-teal)] shrink-0" />
                        <span className="truncate">{design.primaryMuscle}</span>
                      </span>
                      {design.secondaryMuscles.length > 0 && (
                        <span className="hidden sm:inline-flex items-center gap-1 text-[var(--pe-text-muted)] truncate">
                          <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--pe-accent-amber)] shrink-0" />
                          <span className="truncate">{design.secondaryMuscles[0]}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <MuscleEngagementDiagram
                    engagement={design.engagement}
                    size="xs"
                    className="hidden sm:flex mr-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onInspectExercise({
                        name: item.name,
                        muscleGroup: item.muscleGroup,
                        equipment: item.equipment,
                      })
                    }
                    aria-label={`${wt.formGuide}: ${item.name}`}
                    className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)] transition-colors"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectExercise(item)}
                    aria-label={`${wt.addExercise}: ${item.name}`}
                    className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
