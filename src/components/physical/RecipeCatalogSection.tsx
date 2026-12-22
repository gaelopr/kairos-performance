import React from 'react';
import { BookOpen, ChevronDown, ChevronUp, Clock, Flag, Plus, Star, Trash2 } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import type { LoadedNutritionCatalogs } from '../../hooks/useNutritionCatalogs.ts';
import { inferNutritionDetail, scaleNutritionSnapshot } from '../../lib/nutrition/nutritionMetrics.ts';
import type { MultilingualRecipe } from '../../lib/nutrition/recipeDatabase.ts';
import type { NutritionDetail, RecipeItem } from '../../types/domain.ts';
import { openReportModal } from '../legal/ReportContentModal.tsx';
import { Panel } from '../ui/Primitives.tsx';
import type { FoodInspectorTarget } from './FoodDetailModal.tsx';
import { FoodIllustration } from './FoodIllustration.tsx';
import { MacroLegendStrip, MacroProportionBar } from './MacroProportionBar.tsx';

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

interface RecipeCatalogSectionProps {
  selectedMeal: MealType;
  portionMult: number;
  expandedRecipeId: string | null;
  onToggleExpand: (key: string) => void;
  filteredCustomRecipes: RecipeItem[];
  filteredBuiltInRecipes: MultilingualRecipe[];
  catalogs: LoadedNutritionCatalogs | null;
  catalogsLoading: boolean;
  onInspect: (target: FoodInspectorTarget) => void;
  onToggleFavorite: (recipe: RecipeItem) => void;
  onDeleteCustomRecipe: (id: number) => void;
  onAddRecipeToPlanner: (
    title: string,
    kcal: number,
    p: number,
    c: number,
    f: number,
    ingredients: string[]
  ) => void;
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

export const RecipeCatalogSection: React.FC<RecipeCatalogSectionProps> = ({
  selectedMeal,
  portionMult,
  expandedRecipeId,
  onToggleExpand,
  filteredCustomRecipes,
  filteredBuiltInRecipes,
  catalogs,
  catalogsLoading,
  onInspect,
  onToggleFavorite,
  onDeleteCustomRecipe,
  onAddRecipeToPlanner,
  onLogEntry,
  onNotice,
  onError,
}) => {
  const { language, t } = useAppPreferences();

  return (
    <div className="space-y-4">
      {(filteredCustomRecipes.length > 0 || filteredBuiltInRecipes.length > 0) && (
        <div className="flex justify-end px-1">
          <MacroLegendStrip />
        </div>
      )}

      {filteredCustomRecipes.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[var(--pe-accent-teal)] px-1">
            {t.physical.myItems} ({filteredCustomRecipes.length})
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {filteredCustomRecipes.map((recipe) => {
              const key = `custom-${recipe.id}`;
              const isOpen = expandedRecipeId === key;
              const baseDetail = inferNutritionDetail({
                foodName: recipe.title,
                category: recipe.category === 'smoothie' ? 'drinks' : 'dishes',
                baseGrams: 320,
                servingLabel: '1 serving',
                calories: recipe.caloriesPerServing,
                proteinG: recipe.proteinG,
                carbsG: recipe.carbsG,
                fatG: recipe.fatG,
                fiberG: recipe.fiberG,
              });
              const scaled = scaleNutritionSnapshot(
                {
                  calories: recipe.caloriesPerServing,
                  proteinG: recipe.proteinG,
                  carbsG: recipe.carbsG,
                  fatG: recipe.fatG,
                  fiberG: recipe.fiberG,
                  detail: baseDetail,
                },
                portionMult,
                'serving'
              );
              return (
                <Panel key={key} className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <FoodIllustration
                        foodName={recipe.title}
                        category={baseDetail.category}
                        illustrationKey={baseDetail.illustrationKey}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="font-display text-sm sm:text-base font-semibold text-[var(--pe-text)]">
                          {recipe.title}
                        </div>
                        <div className="text-xs text-[var(--pe-text-muted)] flex items-center gap-2 mt-0.5">
                          <span>{t.physical.categories[recipe.category] || recipe.category}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3" /> {recipe.prepMinutes}m
                          </span>
                          <span>·</span>
                          <span className="tabular-nums">{recipe.servings} serv</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <span className="font-mono text-sm font-bold text-[var(--pe-text)] tabular-nums mr-1.5">
                        {scaled.calories}{' '}
                        <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">kcal</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(recipe)}
                        className={`min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl transition-colors ${
                          recipe.isFavorite
                            ? 'text-[#B45309] dark:text-[#FBBF24]'
                            : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)]'
                        }`}
                        aria-label="Favorite recipe"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomRecipe(recipe.id)}
                        className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)] transition-colors"
                        aria-label={`${t.physicalSuite.common.deleteItemPrefix} ${recipe.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          openReportModal({
                            defaultCategory: 'ugc_abuse',
                            targetContext: `Receta personalizada: ${recipe.title}`,
                          })
                        }
                        title={t.physicalSuite.nutrition.reportContentAria}
                        aria-label={t.physicalSuite.nutrition.reportContentAria}
                        className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] hover:bg-[var(--pe-inset)] transition-colors"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <MacroProportionBar
                      calories={scaled.calories}
                      proteinG={scaled.proteinG}
                      carbsG={scaled.carbsG}
                      fatG={scaled.fatG}
                      fiberG={scaled.fiberG}
                    />
                    <div className="text-xs font-mono text-[var(--pe-text-secondary)] tabular-nums">
                      P {scaled.proteinG}g · C {scaled.carbsG}g · F {scaled.fatG}g
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        onError(null);
                        try {
                          await onLogEntry({
                            mealType: selectedMeal,
                            foodName: `${recipe.title} (${portionMult}×)`,
                            calories: scaled.calories,
                            proteinG: scaled.proteinG,
                            carbsG: scaled.carbsG,
                            fatG: scaled.fatG,
                            fiberG: scaled.fiberG,
                            nutritionDetail: scaled.detail,
                          });
                          onNotice(recipe.title);
                        } catch (err: unknown) {
                          const msg = (err as { message?: string })?.message;
                          onError(msg || t.physicalSuite.nutrition.catalog.logRecipeError);
                        }
                      }}
                      className="min-h-[44px] sm:min-h-[40px] px-3.5 py-1.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy text-xs font-semibold dark:hover:bg-[#25A882] active:scale-[0.98] transition-all inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.physical.addToMeal}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onInspect({
                          foodName: recipe.title,
                          category: baseDetail.category || 'dishes',
                          baseServingLabel: '1 serving (320g)',
                          calories: recipe.caloriesPerServing,
                          proteinG: recipe.proteinG,
                          carbsG: recipe.carbsG,
                          fatG: recipe.fatG,
                          fiberG: recipe.fiberG,
                          detail: baseDetail,
                          initialQuantity: portionMult,
                          initialUnit: 'serving',
                          initialMeal: selectedMeal,
                        })
                      }
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors whitespace-nowrap"
                    >
                      g / Micros
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAddRecipeToPlanner(
                          recipe.title,
                          recipe.caloriesPerServing,
                          recipe.proteinG,
                          recipe.carbsG,
                          recipe.fatG,
                          recipe.ingredientsJson.map((i) => `${i.name} (${i.amount})`)
                        )
                      }
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors"
                    >
                      + {t.physical.plannerTab}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleExpand(key)}
                      className="ml-auto inline-flex items-center gap-1 min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-0 justify-center px-2.5 text-xs text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] transition-colors"
                      aria-expanded={isOpen}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="pt-3 border-t border-[var(--pe-border)] space-y-2 text-xs text-[var(--pe-text-secondary)]">
                      {recipe.ingredientsJson.length > 0 && (
                        <div>
                          <div className="font-semibold text-[var(--pe-text)] mb-1">{t.physical.ingredients}</div>
                          <ul className="list-disc pl-4 space-y-0.5">
                            {recipe.ingredientsJson.map((ing, idx) => (
                              <li key={idx}>
                                {ing.name} — {ing.amount}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {recipe.instructions && (
                        <div>
                          <div className="font-semibold text-[var(--pe-text)] mb-1">{t.physical.instructions}</div>
                          <p className="leading-relaxed">{recipe.instructions}</p>
                        </div>
                      )}
                    </div>
                  )}
                </Panel>
              );
            })}
          </div>
        </div>
      )}

      {catalogsLoading ? (
        <Panel className="p-6 text-xs text-[var(--pe-text-muted)]">
          {t.physicalSuite.nutrition.catalog.loadingRecipeCatalog}
        </Panel>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filteredBuiltInRecipes.map((recipe) => {
            const title = catalogs ? catalogs.getLocalizedRecipeTitle(recipe, language) : recipe.titles.en;
            const instructions = catalogs
              ? catalogs.getLocalizedRecipeInstructions(recipe, language)
              : recipe.instructions.en;
            const isOpen = expandedRecipeId === recipe.id;
            const kcal = Math.round(recipe.caloriesPerServing * portionMult);
            const p = Math.round(recipe.proteinG * portionMult * 10) / 10;
            const c = Math.round(recipe.carbsG * portionMult * 10) / 10;
            const f = Math.round(recipe.fatG * portionMult * 10) / 10;

            return (
              <Panel key={recipe.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <FoodIllustration
                      foodName={title}
                      category={recipe.category === 'smoothie' ? 'drinks' : 'dishes'}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--pe-text)]">
                        {title}
                      </h3>
                      <div className="text-xs text-[var(--pe-text-muted)] flex flex-wrap items-center gap-1.5 mt-1">
                        <span>{t.physical.categories[recipe.category] || recipe.category}</span>
                        <span>·</span>
                        <span>{recipe.country || recipe.cuisine}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" /> {recipe.prepMinutes}m
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-[var(--pe-text)] tabular-nums shrink-0">
                    {kcal} <span className="text-[11px] font-medium text-[var(--pe-text-muted)]">kcal</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <MacroProportionBar calories={kcal} proteinG={p} carbsG={c} fatG={f} fiberG={recipe.fiberG} />
                  <div className="text-xs font-mono text-[var(--pe-text-secondary)] tabular-nums">
                    P {p}g · C {c}g · F {f}g · {t.physical.fiber} {recipe.fiberG}g
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      onError(null);
                      try {
                        const baseDetail = inferNutritionDetail({
                          foodName: title,
                          category: recipe.category === 'smoothie' ? 'drinks' : 'dishes',
                          baseGrams: 320,
                          servingLabel: '1 serving',
                          calories: recipe.caloriesPerServing,
                          proteinG: recipe.proteinG,
                          carbsG: recipe.carbsG,
                          fatG: recipe.fatG,
                          fiberG: recipe.fiberG,
                        });
                        const scaled = scaleNutritionSnapshot(
                          {
                            calories: recipe.caloriesPerServing,
                            proteinG: recipe.proteinG,
                            carbsG: recipe.carbsG,
                            fatG: recipe.fatG,
                            fiberG: recipe.fiberG,
                            detail: baseDetail,
                          },
                          portionMult,
                          'serving'
                        );
                        await onLogEntry({
                          mealType: selectedMeal,
                          foodName: `${title} (${portionMult}×)`,
                          calories: scaled.calories,
                          proteinG: scaled.proteinG,
                          carbsG: scaled.carbsG,
                          fatG: scaled.fatG,
                          fiberG: scaled.fiberG,
                          nutritionDetail: scaled.detail,
                        });
                        onNotice(title);
                      } catch (err: unknown) {
                        const msg = (err as { message?: string })?.message;
                        onError(msg || t.physicalSuite.nutrition.catalog.logRecipeError);
                      }
                    }}
                    className="min-h-[44px] sm:min-h-[40px] px-3.5 py-1.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy text-xs font-semibold dark:hover:bg-[#25A882] active:scale-[0.98] transition-all inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.physical.addToMeal}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const baseDetail = inferNutritionDetail({
                        foodName: title,
                        category: 'dishes',
                        baseGrams: 320,
                        servingLabel: '1 serving',
                        calories: recipe.caloriesPerServing,
                        proteinG: recipe.proteinG,
                        carbsG: recipe.carbsG,
                        fatG: recipe.fatG,
                        fiberG: recipe.fiberG,
                      });
                      onInspect({
                        foodName: title,
                        category: 'dishes',
                        baseServingLabel: '1 serving (320g)',
                        calories: recipe.caloriesPerServing,
                        proteinG: recipe.proteinG,
                        carbsG: recipe.carbsG,
                        fatG: recipe.fatG,
                        fiberG: recipe.fiberG,
                        detail: baseDetail,
                        initialQuantity: portionMult,
                        initialUnit: 'serving',
                        initialMeal: selectedMeal,
                      });
                    }}
                    className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors whitespace-nowrap"
                  >
                    g / Micros
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAddRecipeToPlanner(
                        title,
                        recipe.caloriesPerServing,
                        recipe.proteinG,
                        recipe.carbsG,
                        recipe.fatG,
                        recipe.ingredients.map((i) => `${i.names[language] || i.names.en} (${i.amount})`)
                      )
                    }
                    className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors"
                  >
                    + {t.physical.plannerTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleExpand(recipe.id)}
                    className="ml-auto inline-flex items-center gap-1 min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-0 justify-center px-2.5 text-xs text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] transition-colors"
                    aria-expanded={isOpen}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {isOpen && (
                  <div className="pt-3 border-t border-[var(--pe-border)] space-y-2 text-xs text-[var(--pe-text-secondary)]">
                    <div>
                      <div className="font-semibold text-[var(--pe-text)] mb-1">{t.physical.ingredients}</div>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {recipe.ingredients.map((ing, idx) => (
                          <li key={idx}>
                            {ing.names[language] || ing.names.en} — {ing.amount}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-semibold text-[var(--pe-text)] mb-1">{t.physical.instructions}</div>
                      <p className="leading-relaxed">{instructions}</p>
                    </div>
                  </div>
                )}
              </Panel>
            );
          })}
        </div>
      )}

      {!catalogsLoading && filteredCustomRecipes.length === 0 && filteredBuiltInRecipes.length === 0 && (
        <Panel className="p-6 text-xs text-[var(--pe-text-muted)]">{t.physical.noResults}</Panel>
      )}
    </div>
  );
};
