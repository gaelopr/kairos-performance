import React from 'react';
import { ChevronRight, Flag, Plus, Star, Trash2 } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { normalizeSearchText } from '../../lib/i18n/crossLingualSearch.ts';
import type { CrossLingualFoodMatch } from '../../lib/nutrition/foodDatabase.ts';
import {
  getFoodDetailForCustomFood,
  getFoodDetailForMultilingual,
  scaleNutritionSnapshot,
} from '../../lib/nutrition/nutritionMetrics.ts';
import type { CustomFoodItem, NutritionDetail } from '../../types/domain.ts';
import { openReportModal } from '../legal/ReportContentModal.tsx';
import { Panel } from '../ui/Primitives.tsx';
import type { FoodInspectorTarget } from './FoodDetailModal.tsx';
import { FoodIllustration } from './FoodIllustration.tsx';
import { MacroLegendStrip, MacroProportionBar } from './MacroProportionBar.tsx';

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

interface FoodCatalogSectionProps {
  selectedMeal: MealType;
  portionMult: number;
  visibleFoodLimit: number;
  onShowMoreFoods: () => void;
  filteredCustomFoods: CustomFoodItem[];
  filteredBuiltInFoods: CrossLingualFoodMatch[];
  topFoodCrossHint: { source: string; target: string } | null;
  catalogsLoading: boolean;
  onInspect: (target: FoodInspectorTarget) => void;
  onToggleFavorite: (item: CustomFoodItem) => void;
  onDeleteCustomFood: (id: number) => void;
  onLogEntry: (payload: {
    mealType: MealType;
    foodName: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
    nutritionDetail?: NutritionDetail | null;
  }) => Promise<unknown>;
  onNotice: (msg: string) => void;
  onError: (msg: string | null) => void;
}

export const FoodCatalogSection: React.FC<FoodCatalogSectionProps> = ({
  selectedMeal,
  portionMult,
  visibleFoodLimit,
  onShowMoreFoods,
  filteredCustomFoods,
  filteredBuiltInFoods,
  topFoodCrossHint,
  catalogsLoading,
  onInspect,
  onToggleFavorite,
  onDeleteCustomFood,
  onLogEntry,
  onNotice,
  onError,
}) => {
  const { t } = useAppPreferences();

  return (
    <div className="space-y-4">
      {filteredCustomFoods.length > 0 && (
        <Panel className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[var(--pe-accent-teal)]">
              {t.physical.myItems} ({filteredCustomFoods.length})
            </div>
            <MacroLegendStrip />
          </div>
          <div className="divide-y divide-[var(--pe-border)]">
            {filteredCustomFoods.map((item) => {
              const baseDetail = getFoodDetailForCustomFood(item);
              const scaled = scaleNutritionSnapshot(
                {
                  calories: item.calories,
                  proteinG: item.proteinG,
                  carbsG: item.carbsG,
                  fatG: item.fatG,
                  fiberG: item.fiberG,
                  detail: baseDetail,
                },
                portionMult,
                'serving'
              );
              return (
                <div
                  key={item.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                >
                  <button
                    type="button"
                    onClick={() =>
                      onInspect({
                        foodName: item.name,
                        category: baseDetail.category || item.category || 'custom',
                        baseServingLabel: item.servingSize,
                        calories: item.calories,
                        proteinG: item.proteinG,
                        carbsG: item.carbsG,
                        fatG: item.fatG,
                        fiberG: item.fiberG,
                        detail: baseDetail,
                        initialQuantity: portionMult,
                        initialUnit: 'serving',
                        initialMeal: selectedMeal,
                      })
                    }
                    className="flex items-center gap-3 min-w-0 flex-1 text-left rounded-xl p-1.5 -m-1.5 hover:bg-[var(--pe-inset)] transition-colors"
                  >
                    <FoodIllustration
                      foodName={item.name}
                      category={baseDetail.category || item.category}
                      illustrationKey={baseDetail.illustrationKey}
                      size="md"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="text-sm font-semibold text-[var(--pe-text)] truncate">
                          {item.name}
                          {item.brand ? ` · ${item.brand}` : ''}
                        </div>
                        <span className="font-mono text-xs font-bold text-[var(--pe-text)] tabular-nums shrink-0">
                          {scaled.calories} kcal
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--pe-text-muted)] font-mono tabular-nums">
                        <span className="truncate">
                          {portionMult !== 1 ? `${portionMult}× ` : ''}
                          {item.servingSize}
                        </span>
                        <span className="text-[var(--pe-text-secondary)]">
                          P {scaled.proteinG}g · C {scaled.carbsG}g · F {scaled.fatG}g
                        </span>
                      </div>
                      <MacroProportionBar
                        calories={scaled.calories}
                        proteinG={scaled.proteinG}
                        carbsG={scaled.carbsG}
                        fatG={scaled.fatG}
                        fiberG={scaled.fiberG}
                      />
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(item)}
                      className={`min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl transition-colors ${
                        item.isFavorite
                          ? 'text-[#B45309] dark:text-[#FBBF24]'
                          : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)]'
                      }`}
                      aria-label="Favorite food"
                    >
                      <Star className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        onError(null);
                        try {
                          await onLogEntry({
                            mealType: selectedMeal,
                            foodName: `${item.name} (${portionMult !== 1 ? `${portionMult}× ` : ''}${item.servingSize})`,
                            calories: scaled.calories,
                            proteinG: scaled.proteinG,
                            carbsG: scaled.carbsG,
                            fatG: scaled.fatG,
                            fiberG: scaled.fiberG,
                            nutritionDetail: scaled.detail,
                          });
                          onNotice(item.name);
                        } catch (err: unknown) {
                          const msg = (err as { message?: string })?.message;
                          onError(msg || t.physicalSuite.nutrition.catalog.logFoodError);
                        }
                      }}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy text-xs font-semibold dark:hover:bg-[#25A882] active:scale-[0.98] transition-transform inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.physical.addToMeal}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomFood(item.id)}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors"
                      aria-label={`${t.physicalSuite.common.deleteItemPrefix} ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openReportModal({
                          defaultCategory: 'ugc_abuse',
                          targetContext: `Alimento personalizado: ${item.name}`,
                        })
                      }
                      title={t.physicalSuite.nutrition.reportContentAria}
                      aria-label={t.physicalSuite.nutrition.reportContentAria}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[var(--pe-inset)] transition-colors"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      <Panel className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <div className="text-xs font-semibold text-[var(--pe-text-muted)]">
              {t.physical.foodsDbTab} ({filteredBuiltInFoods.length})
            </div>
            {topFoodCrossHint && (
              <div className="text-xs font-medium text-[var(--pe-accent-teal)]">
                ↳ &ldquo;{topFoodCrossHint.source}&rdquo; → {topFoodCrossHint.target}
              </div>
            )}
          </div>
          <MacroLegendStrip />
        </div>
        {catalogsLoading ? (
          <p className="py-4 text-xs text-[var(--pe-text-muted)]">
            {t.physicalSuite.nutrition.catalog.loadingFoodCatalog}
          </p>
        ) : filteredBuiltInFoods.length === 0 ? (
          <p className="py-4 text-xs text-[var(--pe-text-muted)]">{t.physical.noResults}</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredBuiltInFoods.slice(0, visibleFoodLimit).map((match) => {
                const item = match.item;
                const localizedName = match.localizedName;
                const crossHint =
                  match.matchedSourceTerm &&
                  normalizeSearchText(match.matchedSourceTerm) !== normalizeSearchText(localizedName)
                    ? match.matchedSourceTerm
                    : null;
                const baseDetail = getFoodDetailForMultilingual(item);
                const scaled = scaleNutritionSnapshot(
                  {
                    calories: item.calories,
                    proteinG: item.proteinG,
                    carbsG: item.carbsG,
                    fatG: item.fatG,
                    fiberG: item.fiberG,
                    detail: baseDetail,
                  },
                  portionMult,
                  'serving'
                );
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl border border-[var(--pe-border)] bg-[var(--pe-inset)] hover:border-[var(--pe-border-strong)] transition-colors flex flex-col gap-3"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onInspect({
                          foodName: localizedName,
                          category: item.category,
                          baseServingLabel: item.servingLabel,
                          calories: item.calories,
                          proteinG: item.proteinG,
                          carbsG: item.carbsG,
                          fatG: item.fatG,
                          fiberG: item.fiberG,
                          detail: baseDetail,
                          initialQuantity: portionMult,
                          initialUnit: 'serving',
                          initialMeal: selectedMeal,
                        })
                      }
                      className="flex items-center gap-3 min-w-0 text-left group"
                    >
                      <FoodIllustration
                        foodName={localizedName}
                        category={item.category}
                        illustrationKey={baseDetail.illustrationKey}
                        size="md"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="text-sm font-semibold text-[var(--pe-text)] truncate group-hover:text-[var(--pe-accent-teal)] transition-colors">
                            {localizedName}
                            {crossHint && (
                              <span className="ml-1.5 text-[11px] font-normal text-[var(--pe-accent-teal)]">
                                ⇄ {crossHint}
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-sm font-bold text-[var(--pe-text)] tabular-nums shrink-0">
                            {scaled.calories}{' '}
                            <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">kcal</span>
                          </span>
                        </div>
                        <div className="text-xs text-[var(--pe-text-muted)] tabular-nums truncate">
                          {t.physical.categories[item.category] || item.category}
                          {item.originCountry ? ` · ${item.originCountry}` : ''}
                          {' · '}
                          {portionMult !== 1 ? `${portionMult}× ` : ''}
                          {item.servingLabel}
                        </div>
                      </div>
                    </button>

                    <div className="space-y-1.5">
                      <MacroProportionBar
                        calories={scaled.calories}
                        proteinG={scaled.proteinG}
                        carbsG={scaled.carbsG}
                        fatG={scaled.fatG}
                        fiberG={scaled.fiberG}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[11px] font-mono text-[var(--pe-text-secondary)] tabular-nums truncate">
                          P {scaled.proteinG}g · C {scaled.carbsG}g · F {scaled.fatG}g
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onInspect({
                                foodName: localizedName,
                                category: item.category,
                                baseServingLabel: item.servingLabel,
                                calories: item.calories,
                                proteinG: item.proteinG,
                                carbsG: item.carbsG,
                                fatG: item.fatG,
                                fiberG: item.fiberG,
                                detail: baseDetail,
                                initialQuantity: portionMult,
                                initialUnit: 'serving',
                                initialMeal: selectedMeal,
                              })
                            }
                            className="inline-flex items-center gap-0.5 min-h-[44px] sm:min-h-[34px] px-2.5 sm:px-2 py-1 rounded-lg text-[11px] font-medium text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-surface)] transition-colors whitespace-nowrap"
                          >
                            <span>g / Micros</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              onError(null);
                              try {
                                await onLogEntry({
                                  mealType: selectedMeal,
                                  foodName: `${localizedName} (${portionMult !== 1 ? `${portionMult}× ` : ''}${item.servingLabel})`,
                                  calories: scaled.calories,
                                  proteinG: scaled.proteinG,
                                  carbsG: scaled.carbsG,
                                  fatG: scaled.fatG,
                                  fiberG: scaled.fiberG,
                                  nutritionDetail: scaled.detail,
                                });
                                onNotice(localizedName);
                              } catch (err: unknown) {
                                const msg = (err as { message?: string })?.message;
                                onError(msg || t.physicalSuite.nutrition.catalog.logFoodError);
                              }
                            }}
                            className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[34px] px-3 py-1 rounded-xl bg-[var(--pe-surface)] border border-[var(--pe-border)] text-xs font-semibold text-[var(--pe-accent-teal)] hover:border-[var(--pe-border-strong)] active:scale-[0.98] transition-all whitespace-nowrap"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>{t.physical.addToMeal}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {filteredBuiltInFoods.length > visibleFoodLimit && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={onShowMoreFoods}
                  className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-semibold text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors"
                >
                  {`${t.physicalSuite.nutrition.searchPanel.showMoreBtn} (${filteredBuiltInFoods.length - visibleFoodLimit} ${t.physicalSuite.nutrition.searchPanel.remainingSuffix})`}
                </button>
              </div>
            )}
          </>
        )}
      </Panel>
    </div>
  );
};
