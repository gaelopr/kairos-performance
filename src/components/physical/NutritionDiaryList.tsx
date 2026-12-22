import React from 'react';
import {
  Check,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { getEntryNutritionDetail } from '../../lib/nutrition/nutritionMetrics.ts';
import { normalizeEntryToInspectorTarget, type CopiedNutritionTemplate, type MealType } from '../../hooks/useNutritionDiary.ts';
import { Panel } from '../ui/Primitives.tsx';
import { FoodIllustration } from './FoodIllustration.tsx';
import { MacroBreakdownCard } from './MacroBreakdownCard.tsx';
import { MacroLegendStrip, MacroProportionBar } from './MacroProportionBar.tsx';
import type { FoodInspectorTarget } from './FoodDetailModal.tsx';
import type { NutritionEntryItem } from '../../types/domain.ts';

interface NutritionDiaryListProps {
  mealSections: Array<{ id: MealType; label: string }>;
  byMeal: Record<MealType, NutritionEntryItem[]>;
  foodEntries: NutritionEntryItem[];
  selectedFoodEntries: NutritionEntryItem[];
  selectedIdSet: Set<number>;
  selectedTotals: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
  };
  dailyTargets: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
  batchBusy: boolean;
  mealClipboard: { label: string; items: CopiedNutritionTemplate[] } | null;
  confirmClearTarget: 'day' | MealType | null;
  setConfirmClearTarget: (target: 'day' | MealType | null) => void;
  onSelectAllDay: () => void;
  onClearSelection: () => void;
  onToggleSelectEntry: (id: number) => void;
  onToggleSelectMeal: (items: NutritionEntryItem[]) => void;
  onOpenLogger: (meal: MealType) => void;
  onRepeatMeal: (meal: MealType) => void;
  onCopyMeal: (meal: MealType, label: string) => void;
  onPasteMeal: (meal: MealType) => void;
  onClearMeal: (meal: MealType) => void;
  onDuplicateEntry: (item: NutritionEntryItem) => void;
  onCopySingleItem: (item: NutritionEntryItem) => void;
  onInspectEntry: (target: FoodInspectorTarget) => void;
  onDeleteEntry: (id: number) => void;
}

export const NutritionDiaryList: React.FC<NutritionDiaryListProps> = ({
  mealSections,
  byMeal,
  foodEntries,
  selectedFoodEntries,
  selectedIdSet,
  selectedTotals,
  dailyTargets,
  batchBusy,
  mealClipboard,
  confirmClearTarget,
  setConfirmClearTarget,
  onSelectAllDay,
  onClearSelection,
  onToggleSelectEntry,
  onToggleSelectMeal,
  onOpenLogger,
  onRepeatMeal,
  onCopyMeal,
  onPasteMeal,
  onClearMeal,
  onDuplicateEntry,
  onCopySingleItem,
  onInspectEntry,
  onDeleteEntry,
}) => {
  const { t } = useAppPreferences();

  return (
    <>
      {selectedFoodEntries.length > 0 && (
        <MacroBreakdownCard
          calories={selectedTotals.calories}
          proteinG={selectedTotals.proteinG}
          carbsG={selectedTotals.carbsG}
          fatG={selectedTotals.fatG}
          fiberG={selectedTotals.fiberG}
          targets={dailyTargets}
          title={`${t.physical.macroBreakdown.selectedTitle} (${selectedFoodEntries.length} ${t.physical.macroBreakdown.itemsSelectedCount})`}
          subtitle={`${selectedTotals.calories} kcal · ${selectedFoodEntries
            .slice(0, 3)
            .map((i) => i.foodName.replace(/\s*\([^)]*\)\s*$/, '').trim())
            .join(', ')}${selectedFoodEntries.length > 3 ? ` +${selectedFoodEntries.length - 3}` : ''}`}
          headerActions={
            <>
              {selectedFoodEntries.length < foodEntries.length && (
                <button
                  type="button"
                  onClick={onSelectAllDay}
                  className="min-h-[44px] sm:min-h-[34px] px-3 sm:px-2.5 py-1 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-[11px] font-semibold text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] whitespace-nowrap"
                >
                  {t.physical.macroBreakdown.selectAllDayBtn}
                </button>
              )}
              <button
                type="button"
                onClick={onClearSelection}
                className="min-h-[44px] sm:min-h-[34px] px-3 sm:px-2.5 py-1 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[11px] font-semibold text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] whitespace-nowrap"
              >
                {t.physical.macroBreakdown.clearSelectionBtn}
              </button>
            </>
          }
        />
      )}

      {foodEntries.length > 0 && (
        <div className="flex justify-end px-1">
          <MacroLegendStrip />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {mealSections.map((meal) => {
          const items = byMeal[meal.id];
          const mealKcal = items.reduce((s, i) => s + i.calories, 0);
          const mealP = Math.round(items.reduce((s, i) => s + i.proteinG, 0));
          const mealC = Math.round(items.reduce((s, i) => s + i.carbsG, 0));
          const mealF = Math.round(items.reduce((s, i) => s + i.fatG, 0));

          return (
            <Panel key={meal.id} className="p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex flex-col gap-2 pb-3 border-b border-[var(--pe-border)]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Utensils className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
                        <h3 className="font-display text-base font-semibold text-[var(--pe-text)] truncate">
                          {meal.label}
                        </h3>
                      </div>
                      <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums mt-0.5">
                        {items.length > 0 ? `${mealKcal} kcal · P ${mealP}g · C ${mealC}g · F ${mealF}g` : '—'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLogger(meal.id)}
                      className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] active:scale-[0.97] transition-all whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" /> {t.physical.addToMeal}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={batchBusy}
                      onClick={() => onRepeatMeal(meal.id)}
                      className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-[11px] font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] whitespace-nowrap disabled:opacity-50 transition-colors"
                    >
                      <RotateCcw className="w-3 h-3 text-[var(--pe-accent-teal)]" />
                      <span>{t.physical.mealActions.repeatMeal}</span>
                    </button>
                    {items.length > 0 && (
                      <button
                        type="button"
                        disabled={batchBusy}
                        onClick={() => onCopyMeal(meal.id, meal.label)}
                        className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-[11px] font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] whitespace-nowrap disabled:opacity-50 transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{t.physical.mealActions.copyMeal}</span>
                      </button>
                    )}
                    {mealClipboard && mealClipboard.items.length > 0 && (
                      <button
                        type="button"
                        disabled={batchBusy}
                        onClick={() => onPasteMeal(meal.id)}
                        className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded-lg bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy text-[11px] font-semibold whitespace-nowrap disabled:opacity-50 tabular-nums"
                      >
                        <ClipboardPaste className="w-3 h-3" />
                        <span>
                          {t.physical.mealActions.pasteHere} ({mealClipboard.items.length})
                        </span>
                      </button>
                    )}
                    {items.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onToggleSelectMeal(items)}
                        className={`inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded-lg border text-[11px] font-medium whitespace-nowrap transition-colors ${
                          items.every((i) => selectedIdSet.has(i.id))
                            ? 'border-[var(--pe-accent-teal)] bg-teal-50/70 text-[var(--pe-accent-teal)] dark:bg-[#112420]'
                            : 'border-[var(--pe-border)] bg-[var(--pe-inset)] text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)]'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        <span>
                          {items.every((i) => selectedIdSet.has(i.id))
                            ? t.physical.macroBreakdown.unselectMealBtn
                            : t.physical.macroBreakdown.selectMealBtn}
                        </span>
                      </button>
                    )}
                    {items.length > 0 &&
                      (confirmClearTarget === meal.id ? (
                        <>
                          <button
                            type="button"
                            disabled={batchBusy}
                            onClick={() => onClearMeal(meal.id)}
                            className="min-h-[44px] sm:min-h-[32px] px-3 sm:px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-[11px] font-semibold whitespace-nowrap"
                          >
                            {t.physical.mealActions.confirmClear}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClearTarget(null)}
                            className="min-h-[44px] sm:min-h-[32px] px-2.5 sm:px-2 py-1 rounded-lg text-[11px] text-[var(--pe-text-muted)] whitespace-nowrap"
                          >
                            {t.physical.mealActions.cancelClear}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={batchBusy}
                          onClick={() => setConfirmClearTarget(meal.id)}
                          className="ml-auto inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-2.5 sm:px-2 py-1 rounded-lg text-[11px] font-medium text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] whitespace-nowrap transition-colors"
                        >
                          {t.physical.mealActions.clearMeal}
                        </button>
                      ))}
                  </div>
                </div>

                {items.length === 0 ? (
                  <p className="py-4 text-xs text-[var(--pe-text-muted)]">0 kcal</p>
                ) : (
                  <div className="divide-y divide-[var(--pe-border)]">
                    {items.map((item) => {
                      const detail = getEntryNutritionDetail(item);
                      const isChecked = selectedIdSet.has(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
                            isChecked ? 'bg-teal-50/55 dark:bg-[#112420]/60 -mx-2 px-2 rounded-xl' : ''
                          }`}
                        >
                          <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onToggleSelectEntry(item.id)}
                              role="checkbox"
                              aria-checked={isChecked}
                              aria-label={`Select ${item.foodName}`}
                              className="min-h-[44px] min-w-[44px] sm:min-w-[36px] flex items-center justify-center shrink-0"
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                                  isChecked
                                    ? 'bg-[var(--pe-accent-teal)] border-[var(--pe-accent-teal)] text-white dark:text-[#0B0F17]'
                                    : 'bg-[var(--pe-surface)] border-[var(--pe-input-border)]'
                                }`}
                              >
                                {isChecked && <Check className="w-3 h-3" />}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onInspectEntry(normalizeEntryToInspectorTarget(item))}
                              className="flex items-center gap-3 min-w-0 flex-1 text-left rounded-xl p-1 -m-1 hover:bg-[var(--pe-inset)] transition-colors"
                            >
                              <FoodIllustration
                                foodName={item.foodName}
                                category={detail.category}
                                illustrationKey={detail.illustrationKey}
                                size="sm"
                              />
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="text-sm font-medium text-[var(--pe-text)] truncate">
                                  {item.foodName}
                                </div>
                                <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                                  {Math.round(detail.loggedGrams)}g · P {item.proteinG}g · C {item.carbsG}g · F {item.fatG}g
                                </div>
                                <MacroProportionBar
                                  calories={item.calories}
                                  proteinG={item.proteinG}
                                  carbsG={item.carbsG}
                                  fatG={item.fatG}
                                  fiberG={item.fiberG}
                                  heightClass="h-1"
                                />
                              </div>
                            </button>
                          </div>
                          <div className="flex items-center justify-between sm:justify-end gap-1 pl-10 sm:pl-0 shrink-0">
                            <span className="font-mono text-xs font-bold text-[var(--pe-text)] tabular-nums mr-1.5">
                              {item.calories} kcal
                            </span>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={batchBusy}
                                onClick={() => onDuplicateEntry(item)}
                                title={t.physical.mealActions.duplicateItem}
                                className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)] hover:bg-[var(--pe-inset)] transition-colors"
                                aria-label={`${t.physical.mealActions.duplicateItem}: ${item.foodName}`}
                              >
                                <CopyPlus className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onCopySingleItem(item)}
                                title={t.physical.mealActions.copyItem}
                                className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)] hover:bg-[var(--pe-inset)] transition-colors"
                                aria-label={`${t.physical.mealActions.copyItem}: ${item.foodName}`}
                              >
                                <Copy className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onInspectEntry(normalizeEntryToInspectorTarget(item))}
                                className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)] hover:bg-[var(--pe-inset)] transition-colors"
                                aria-label={`${t.physical.nutritionDetail.editLoggedFood}: ${item.foodName}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteEntry(item.id)}
                                className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors"
                                aria-label={`${t.physicalSuite.common.deleteItemPrefix} ${item.foodName}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
};
