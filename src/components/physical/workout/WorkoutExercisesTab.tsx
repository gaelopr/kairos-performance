import React, { useMemo, useState } from 'react';
import { Info, Plus, Search, Trash2, Trophy } from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import { normalizeSearchText } from '../../../lib/i18n/crossLingualSearch.ts';
import {
  findPresetExerciseByName,
  getExerciseHistoryStats,
  getLocalizedEquipmentLabel,
  getLocalizedMuscleGroupLabel,
  getPresetExerciseName,
  resolveExerciseDesignInfo,
  resolveLocalizedExerciseMatch,
  searchPresetExercisesCrossLingual,
  WORKOUT_MUSCLE_GROUPS,
} from '../../../lib/workout/exerciseCatalog.ts';
import type { WorkoutItem } from '../../../types/domain.ts';
import { Panel, SectionTitle } from '../../ui/Primitives.tsx';
import { ExerciseAnimation, MuscleEngagementDiagram } from '../ExerciseAnimation.tsx';
import type { GuideExerciseTarget } from './workoutTypes.ts';

interface CustomCatalogExercise {
  id: string;
  dbId: number | null;
  name: string;
  muscleGroup: string;
  equipment: string;
  defaultRestSeconds: number;
  isCustom: boolean;
}

interface WorkoutExercisesTabProps {
  customList: CustomCatalogExercise[];
  workouts: WorkoutItem[];
  weightUnit: string;
  onCreateCustomExercise: (payload: {
    name: string;
    muscleGroup: string;
    equipment: string;
  }) => Promise<void>;
  onDeleteCustomExercise: (id: number) => void;
  onInspectExercise: (target: GuideExerciseTarget) => void;
  onQuickAddExercise?: (item: {
    name: string;
    muscleGroup: string;
    equipment: string;
    defaultRestSeconds: number;
  }) => void;
  hasActiveSession?: boolean;
}

export const WorkoutExercisesTab: React.FC<WorkoutExercisesTabProps> = ({
  customList,
  workouts,
  weightUnit,
  onCreateCustomExercise,
  onDeleteCustomExercise,
  onInspectExercise,
  onQuickAddExercise,
  hasActiveSession = false,
}) => {
  const { language, t } = useAppPreferences();
  const wt = t.physical.workoutSuite;

  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryMuscle, setLibraryMuscle] = useState<string>('all');
  const [customExName, setCustomExName] = useState('');
  const [customExMuscle, setCustomExMuscle] = useState<string>('Chest');
  const [customExEquip, setCustomExEquip] = useState<string>('Dumbbell');
  const [savingCustomEx, setSavingCustomEx] = useState(false);

  const customExCrossMatch = useMemo(() => {
    const trimmed = customExName.trim();
    if (trimmed.length < 3) return null;
    const match = resolveLocalizedExerciseMatch(trimmed, language);
    if (!match) return null;
    if (normalizeSearchText(match.localizedName) === normalizeSearchText(trimmed)) return null;
    return match;
  }, [customExName, language]);

  const filteredCustom = useMemo(() => {
    const nq = normalizeSearchText(librarySearch);
    return customList.filter(
      (c) =>
        (libraryMuscle === 'all' || c.muscleGroup === libraryMuscle) &&
        (!nq ||
          normalizeSearchText(c.name).includes(nq) ||
          normalizeSearchText(c.equipment).includes(nq) ||
          normalizeSearchText(getLocalizedMuscleGroupLabel(c.muscleGroup, language)).includes(nq))
    );
  }, [customList, librarySearch, libraryMuscle, language]);

  const filteredPresets = useMemo(
    () => searchPresetExercisesCrossLingual(librarySearch, libraryMuscle, language),
    [librarySearch, libraryMuscle, language]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customExName.trim()) return;
    setSavingCustomEx(true);
    try {
      const exactPreset = findPresetExerciseByName(customExName.trim());
      const resolvedName = exactPreset ? getPresetExerciseName(exactPreset, language) : customExName.trim();
      const resolvedMuscle = exactPreset ? exactPreset.muscleGroup : customExMuscle;
      const resolvedEquip = exactPreset ? exactPreset.equipment : customExEquip.trim() || 'Barbell';
      await onCreateCustomExercise({
        name: resolvedName,
        muscleGroup: resolvedMuscle,
        equipment: resolvedEquip,
      });
      setCustomExName('');
    } finally {
      setSavingCustomEx(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <Panel className="lg:col-span-4 p-5 space-y-4">
        <SectionTitle title={wt.createCustomExercise} />
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            value={customExName}
            onChange={(e) => setCustomExName(e.target.value)}
            placeholder={wt.exerciseName}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
          />
          {customExCrossMatch && (
            <button
              type="button"
              onClick={() => {
                setCustomExName(customExCrossMatch.localizedName);
                setCustomExMuscle(customExCrossMatch.preset.muscleGroup);
                setCustomExEquip(customExCrossMatch.preset.equipment);
              }}
              className="w-full text-left px-3 py-2 rounded-xl border border-[var(--pe-accent-teal)]/40 bg-[var(--pe-inset)] text-[var(--pe-accent-teal)] text-xs font-medium hover:bg-[var(--pe-control)] transition-colors"
            >
              ↳ {t.physicalSuite.workouts.localizedCatalogMatch}{' '}
              <span className="font-semibold">{customExCrossMatch.localizedName}</span>{' '}
              <span className="opacity-80">
                ({getLocalizedMuscleGroupLabel(customExCrossMatch.preset.muscleGroup, language)} ·{' '}
                {getLocalizedEquipmentLabel(customExCrossMatch.preset.equipment, language)})
              </span>
            </button>
          )}
          <select
            value={customExMuscle}
            onChange={(e) => setCustomExMuscle(e.target.value)}
            aria-label={wt.muscleGroup}
            className="w-full min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
          >
            {WORKOUT_MUSCLE_GROUPS.map((g) => (
              <option key={g} value={g}>
                {getLocalizedMuscleGroupLabel(g, language)}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={customExEquip}
            onChange={(e) => setCustomExEquip(e.target.value)}
            placeholder={wt.equipment}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
          />
          <button
            type="submit"
            disabled={savingCustomEx}
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-xs font-bold hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50"
          >
            + {wt.createCustomExercise}
          </button>
        </form>
      </Panel>

      <Panel className="lg:col-span-8 p-5 sm:p-6 space-y-4">
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--pe-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={librarySearch}
              onChange={(e) => setLibrarySearch(e.target.value)}
              placeholder={wt.searchExercise}
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
            <button
              type="button"
              onClick={() => setLibraryMuscle('all')}
              className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                libraryMuscle === 'all'
                  ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                  : 'bg-[var(--pe-inset)] border border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:bg-[var(--pe-control)]'
              }`}
            >
              {wt.allMuscles}
            </button>
            {WORKOUT_MUSCLE_GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setLibraryMuscle(g)}
                className={`min-h-[44px] sm:min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  libraryMuscle === g
                    ? 'bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F]'
                    : 'bg-[var(--pe-inset)] border border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:bg-[var(--pe-control)]'
                }`}
              >
                {getLocalizedMuscleGroupLabel(g, language)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[580px] overflow-y-auto pr-0.5">
          {filteredCustom.map((c) => {
            const hist = getExerciseHistoryStats(workouts, c.name);
            const design = resolveExerciseDesignInfo(c.name, c.muscleGroup, c.equipment, language);
            return (
              <div
                key={c.id}
                className="p-3 rounded-2xl border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:border-[var(--pe-border-strong)] transition-colors flex items-start gap-3 min-w-0"
              >
                <button
                  type="button"
                  onClick={() =>
                    onInspectExercise({
                      name: c.name,
                      muscleGroup: c.muscleGroup,
                      equipment: c.equipment,
                    })
                  }
                  className="shrink-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--pe-accent-teal)]"
                  aria-label={`${wt.formGuide}: ${c.name}`}
                >
                  <ExerciseAnimation
                    exerciseName={c.name}
                    muscleGroup={c.muscleGroup}
                    equipment={c.equipment}
                    language={language}
                    size="md"
                  />
                </button>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onInspectExercise({
                          name: c.name,
                          muscleGroup: c.muscleGroup,
                          equipment: c.equipment,
                        })
                      }
                      className="min-w-0 flex-1 text-left group"
                    >
                      <div className="text-sm font-semibold text-[var(--pe-accent-teal)] group-hover:underline truncate">
                        ★ {c.name}
                      </div>
                      <div className="text-xs text-[var(--pe-text-muted)] truncate">
                        {getLocalizedMuscleGroupLabel(c.muscleGroup, language)}
                        {c.equipment ? ` · ${getLocalizedEquipmentLabel(c.equipment, language)}` : ''}
                      </div>
                    </button>
                    <MuscleEngagementDiagram engagement={design.engagement} size="xs" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[var(--pe-text-secondary)] font-medium truncate">
                      <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--pe-accent-teal)] shrink-0" />
                      <span className="truncate">{design.primaryMuscle}</span>
                    </span>
                    {design.secondaryMuscles.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-[var(--pe-text-muted)] truncate">
                        <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--pe-accent-amber)] shrink-0" />
                        <span className="truncate">{design.secondaryMuscles.join(' · ')}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[11px] font-mono tabular-nums text-[var(--pe-accent-amber)]">
                      {hist.bestEst1RM > 0 ? `1RM ${hist.bestEst1RM} ${weightUnit}` : ' '}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {onQuickAddExercise && (
                        <button
                          type="button"
                          onClick={() =>
                            onQuickAddExercise({
                              name: c.name,
                              muscleGroup: c.muscleGroup,
                              equipment: c.equipment,
                              defaultRestSeconds: c.defaultRestSeconds,
                            })
                          }
                          aria-label={`${hasActiveSession ? wt.addExercise : wt.startEmpty}: ${c.name}`}
                          className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] px-2.5 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-[11px] font-bold hover:opacity-90 transition-opacity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{wt.addExercise}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onInspectExercise({
                            name: c.name,
                            muscleGroup: c.muscleGroup,
                            equipment: c.equipment,
                          })
                        }
                        aria-label={`${wt.formGuide}: ${c.name}`}
                        className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] px-2 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-[11px] font-semibold text-[var(--pe-text-secondary)] hover:text-[var(--pe-accent-teal)] transition-colors"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                      {c.dbId && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomExercise(c.dbId!)}
                          className="min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] flex items-center justify-center rounded-lg text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                          aria-label={`${t.physicalSuite.common.deleteItemPrefix} ${c.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredPresets.map((match) => {
            const p = match.exercise;
            const localizedName = match.localizedName;
            const crossHint =
              match.matchedSourceTerm &&
              normalizeSearchText(match.matchedSourceTerm) !== normalizeSearchText(localizedName)
                ? match.matchedSourceTerm
                : null;
            const hist = getExerciseHistoryStats(workouts, localizedName);
            const design = resolveExerciseDesignInfo(localizedName, p.muscleGroup, p.equipment, language);

            return (
              <div
                key={p.id}
                className="p-3 rounded-2xl border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:border-[var(--pe-border-strong)] transition-colors flex items-start gap-3 min-w-0"
              >
                <button
                  type="button"
                  onClick={() =>
                    onInspectExercise({
                      name: localizedName,
                      muscleGroup: p.muscleGroup,
                      equipment: p.equipment,
                    })
                  }
                  className="shrink-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--pe-accent-teal)]"
                  aria-label={`${wt.formGuide}: ${localizedName}`}
                >
                  <ExerciseAnimation
                    exerciseName={localizedName}
                    muscleGroup={p.muscleGroup}
                    equipment={p.equipment}
                    language={language}
                    size="md"
                  />
                </button>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onInspectExercise({
                          name: localizedName,
                          muscleGroup: p.muscleGroup,
                          equipment: p.equipment,
                        })
                      }
                      className="min-w-0 flex-1 text-left group"
                    >
                      <div className="text-sm font-semibold text-[var(--pe-text)] group-hover:text-[var(--pe-accent-teal)] truncate transition-colors">
                        {localizedName}
                        {crossHint && (
                          <span className="ml-1.5 text-[11px] font-normal text-[var(--pe-accent-teal)]">
                            ⇄ {crossHint}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--pe-text-muted)] truncate">
                        {getLocalizedMuscleGroupLabel(p.muscleGroup, language)}
                        {p.equipment ? ` · ${getLocalizedEquipmentLabel(p.equipment, language)}` : ''}
                      </div>
                    </button>
                    <MuscleEngagementDiagram engagement={design.engagement} size="xs" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-[var(--pe-text-secondary)] font-medium truncate">
                      <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--pe-accent-teal)] shrink-0" />
                      <span className="truncate">{design.primaryMuscle}</span>
                    </span>
                    {design.secondaryMuscles.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-[var(--pe-text-muted)] truncate">
                        <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--pe-accent-amber)] shrink-0" />
                        <span className="truncate">{design.secondaryMuscles.join(' · ')}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    {hist.bestEst1RM > 0 ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[var(--pe-accent-amber)] tabular-nums truncate">
                        <Trophy className="w-3 h-3 shrink-0" />
                        <span>
                          1RM {hist.bestEst1RM} {weightUnit}
                        </span>
                      </span>
                    ) : (
                      <span />
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      {onQuickAddExercise && (
                        <button
                          type="button"
                          onClick={() =>
                            onQuickAddExercise({
                              name: localizedName,
                              muscleGroup: p.muscleGroup,
                              equipment: p.equipment,
                              defaultRestSeconds: p.defaultRestSeconds,
                            })
                          }
                          aria-label={`${hasActiveSession ? wt.addExercise : wt.startEmpty}: ${localizedName}`}
                          className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] px-2.5 rounded-lg bg-[var(--pe-accent-teal)] text-white dark:text-[#08120F] text-[11px] font-bold hover:opacity-90 transition-opacity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{wt.addExercise}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onInspectExercise({
                            name: localizedName,
                            muscleGroup: p.muscleGroup,
                            equipment: p.equipment,
                          })
                        }
                        aria-label={`${wt.formGuide}: ${localizedName}`}
                        className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-[34px] px-2 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)] text-[11px] font-semibold text-[var(--pe-text-secondary)] hover:text-[var(--pe-accent-teal)] transition-colors shrink-0"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
};
