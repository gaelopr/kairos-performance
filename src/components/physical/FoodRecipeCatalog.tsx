import React, { useMemo, useState } from 'react';
import { Crown, Plus, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useNutritionCatalogs } from '../../hooks/useNutritionCatalogs.ts';
import { apiRequest } from '../../lib/api.ts';
import { FREE_MAX_CUSTOM_FOODS, FREE_MAX_CUSTOM_RECIPES, getPlanEntitlements } from '../../lib/billing/plans.ts';
import { normalizeSearchText } from '../../lib/i18n/crossLingualSearch.ts';
import type { FoodCategory } from '../../lib/nutrition/foodDatabase.ts';
import type { RecipeCategory } from '../../lib/nutrition/recipeDatabase.ts';
import type { CustomFoodItem, MealPlanItem, NutritionDetail, RecipeItem } from '../../types/domain.ts';
import { Panel } from '../ui/Primitives.tsx';
import { CustomFoodForm, FOOD_CATEGORIES } from './CustomFoodForm.tsx';
import { CustomRecipeForm, RECIPE_CATEGORIES } from './CustomRecipeForm.tsx';
import { FoodCatalogSection } from './FoodCatalogSection.tsx';
import { FoodDetailModal, type FoodInspectorTarget } from './FoodDetailModal.tsx';
import { RecipeCatalogSection } from './RecipeCatalogSection.tsx';

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

interface FoodRecipeCatalogProps {
  mode: 'foods' | 'recipes';
  selectedMeal: MealType;
  onSelectMeal: (meal: MealType) => void;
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
}

export const FoodRecipeCatalog: React.FC<FoodRecipeCatalogProps> = ({
  mode,
  selectedMeal,
  onSelectMeal,
  onLogEntry,
}) => {
  const { data, setData } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { catalogs, loading: catalogsLoading } = useNutritionCatalogs();

  const [query, setQuery] = useState('');
  const [foodCategory, setFoodCategory] = useState<FoodCategory | 'all' | 'custom'>('all');
  const [recipeCategory, setRecipeCategory] = useState<RecipeCategory | 'all' | 'custom'>('all');
  const [foodCountry, setFoodCountry] = useState<string>('all');
  const [recipeCountry, setRecipeCountry] = useState<string>('all');
  const [portionMult, setPortionMult] = useState<number>(1);
  const [visibleFoodLimit, setVisibleFoodLimit] = useState<number>(60);
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [inspectorTarget, setInspectorTarget] = useState<FoodInspectorTarget | null>(null);
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [showRecipeForm, setShowRecipeForm] = useState(false);

  const customFoods = data?.customFoods ?? [];
  const customRecipes = data?.recipes ?? [];
  const entitlements = getPlanEntitlements(data?.profile.planTier);
  const isAtFoodLimit = !entitlements.isPro && customFoods.length >= FREE_MAX_CUSTOM_FOODS;
  const isAtRecipeLimit = !entitlements.isPro && customRecipes.length >= FREE_MAX_CUSTOM_RECIPES;

  const filteredCustomFoods = useMemo(() => {
    const q = normalizeSearchText(query);
    return customFoods.filter((f) => {
      if (foodCategory !== 'all' && foodCategory !== 'custom' && f.category !== foodCategory) return false;
      if (!q) return true;
      return (
        normalizeSearchText(f.name).includes(q) ||
        normalizeSearchText(f.brand).includes(q) ||
        f.aliasesJson.some((a) => normalizeSearchText(a).includes(q))
      );
    });
  }, [customFoods, query, foodCategory]);

  const foodCountries = catalogs?.foodCountries ?? [];
  const recipeCountries = catalogs?.recipeCountries ?? [];

  const filteredBuiltInFoods = useMemo(() => {
    if (foodCategory === 'custom' || !catalogs) return [];
    return catalogs.searchFoodsWithMeta(query, foodCategory, foodCountry, language);
  }, [catalogs, query, foodCategory, foodCountry, language]);

  const topFoodCrossHint = useMemo(() => {
    if (!query.trim() || filteredBuiltInFoods.length === 0) return null;
    const top = filteredBuiltInFoods[0];
    if (!top || !top.matchedSourceTerm) return null;
    if (normalizeSearchText(top.matchedSourceTerm) === normalizeSearchText(top.localizedName)) return null;
    return { source: query.trim(), target: top.localizedName };
  }, [query, filteredBuiltInFoods]);

  const filteredCustomRecipes = useMemo(() => {
    const q = normalizeSearchText(query);
    return customRecipes.filter((r) => {
      if (recipeCategory !== 'all' && recipeCategory !== 'custom' && r.category !== recipeCategory) return false;
      if (recipeCountry !== 'all' && !normalizeSearchText(r.cuisine).includes(normalizeSearchText(recipeCountry))) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeSearchText(r.title).includes(q) ||
        normalizeSearchText(r.cuisine).includes(q) ||
        r.ingredientsJson.some((ing) => normalizeSearchText(ing.name).includes(q))
      );
    });
  }, [customRecipes, query, recipeCategory, recipeCountry]);

  const filteredBuiltInRecipes = useMemo(() => {
    if (recipeCategory === 'custom' || !catalogs) return [];
    return catalogs.searchRecipes(query, recipeCategory, recipeCountry, language);
  }, [catalogs, query, recipeCategory, recipeCountry, language]);

  const handleToggleFoodFavorite = async (item: CustomFoodItem) => {
    setActionError(null);
    try {
      const updated = await apiRequest<CustomFoodItem>(`/api/physical/foods/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isFavorite: !item.isFavorite }),
      });
      setData((prev) =>
        prev ? { ...prev, customFoods: prev.customFoods.map((f) => (f.id === item.id ? updated : f)) } : prev
      );
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      setActionError(msg || t.physicalSuite.nutrition.catalog.updateFavoriteError);
    }
  };

  const handleDeleteCustomFood = async (id: number) => {
    setActionError(null);
    try {
      await apiRequest(`/api/physical/foods/${id}`, { method: 'DELETE' });
      setData((prev) => (prev ? { ...prev, customFoods: prev.customFoods.filter((f) => f.id !== id) } : prev));
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      setActionError(msg || t.physicalSuite.nutrition.catalog.deleteFoodError);
    }
  };

  const handleToggleRecipeFavorite = async (recipe: RecipeItem) => {
    setActionError(null);
    try {
      const updated = await apiRequest<RecipeItem>(`/api/physical/recipes/${recipe.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isFavorite: !recipe.isFavorite }),
      });
      setData((prev) =>
        prev ? { ...prev, recipes: prev.recipes.map((r) => (r.id === recipe.id ? updated : r)) } : prev
      );
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      setActionError(msg || t.physicalSuite.nutrition.catalog.updateFavoriteError);
    }
  };

  const handleDeleteCustomRecipe = async (id: number) => {
    setActionError(null);
    try {
      await apiRequest(`/api/physical/recipes/${id}`, { method: 'DELETE' });
      setData((prev) => (prev ? { ...prev, recipes: prev.recipes.filter((r) => r.id !== id) } : prev));
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      setActionError(msg || t.physicalSuite.nutrition.catalog.deleteRecipeError);
    }
  };

  const handleAddRecipeToPlanner = async (
    title: string,
    kcal: number,
    p: number,
    c: number,
    f: number,
    ingredients: string[]
  ) => {
    setActionError(null);
    try {
      const created = await apiRequest<MealPlanItem>('/api/physical/meal-plans', {
        method: 'POST',
        body: JSON.stringify({
          dayOfWeek: 'Monday',
          mealType: selectedMeal,
          mealName: title,
          calories: kcal,
          proteinG: p,
          carbsG: c,
          fatG: f,
          ingredients,
        }),
      });
      setData((prev) => (prev ? { ...prev, mealPlans: [...prev.mealPlans, created] } : prev));
      setNotice(`${title} → ${t.physical.plannerTab}`);
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message;
      setActionError(msg || t.physicalSuite.nutrition.catalog.addPlannerError);
    }
  };

  return (
    <div className="space-y-4">
      <Panel className="p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--pe-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleFoodLimit(60);
              }}
              placeholder={t.physical.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={mode === 'foods' ? foodCountry : recipeCountry}
              onChange={(e) => {
                if (mode === 'foods') {
                  setFoodCountry(e.target.value);
                  setVisibleFoodLimit(60);
                } else {
                  setRecipeCountry(e.target.value);
                }
              }}
              aria-label={t.physical.allCountries}
              className="min-h-[44px] max-w-[200px] px-3 py-2 text-xs font-semibold bg-[var(--pe-surface)] text-[var(--pe-text)] border border-[var(--pe-input-border)] rounded-xl"
            >
              <option value="all">{t.physical.allCountries}</option>
              {(mode === 'foods' ? foodCountries : recipeCountries).map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>

            <select
              value={selectedMeal}
              onChange={(e) => onSelectMeal(e.target.value as MealType)}
              aria-label="Target meal"
              className="min-h-[44px] px-3 py-2 text-xs font-semibold bg-[var(--pe-surface)] text-[var(--pe-text)] border border-[var(--pe-input-border)] rounded-xl"
            >
              <option value="breakfast">{t.physical.breakfast}</option>
              <option value="lunch">{t.physical.lunch}</option>
              <option value="dinner">{t.physical.dinner}</option>
              <option value="snack">{t.physical.snack}</option>
            </select>

            <button
              type="button"
              onClick={() => {
                if (mode === 'foods') {
                  if (!showFoodForm && isAtFoodLimit) {
                    openPaywall('limits');
                    return;
                  }
                  setShowFoodForm((v) => !v);
                } else {
                  if (!showRecipeForm && isAtRecipeLimit) {
                    openPaywall('limits');
                    return;
                  }
                  setShowRecipeForm((v) => !v);
                }
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy text-xs font-semibold dark:hover:bg-[#25A882] whitespace-nowrap shrink-0 transition-colors"
            >
              {(mode === 'foods' ? isAtFoodLimit : isAtRecipeLimit) ? (
                <Crown className="w-4 h-4 text-[#FBBF24] dark:text-navy" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{mode === 'foods' ? t.physical.createFood : t.physical.createRecipe}</span>
              {!entitlements.isPro && (
                <span className="font-mono text-[10px] opacity-90 tabular-nums">
                  (
                  {mode === 'foods'
                    ? `${customFoods.length}/${FREE_MAX_CUSTOM_FOODS}`
                    : `${customRecipes.length}/${FREE_MAX_CUSTOM_RECIPES}`}
                  )
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1">
            {(mode === 'foods' ? FOOD_CATEGORIES : RECIPE_CATEGORIES).map((cat) => {
              const active = mode === 'foods' ? foodCategory === cat : recipeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    if (mode === 'foods') {
                      setFoodCategory(cat as FoodCategory | 'all' | 'custom');
                      setVisibleFoodLimit(60);
                    } else {
                      setRecipeCategory(cat as RecipeCategory | 'all' | 'custom');
                    }
                  }}
                  className={`min-h-[44px] sm:min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                      : 'bg-[var(--pe-inset)] border border-[var(--pe-border)] text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:border-[var(--pe-border-strong)]'
                  }`}
                >
                  {t.physical.categories[cat] || cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[11px] text-[var(--pe-text-muted)] mr-1">{t.physical.servingsMultiplier}:</span>
            {[0.5, 1, 1.5, 2].map((mult) => (
              <button
                key={mult}
                type="button"
                onClick={() => setPortionMult(mult)}
                className={`min-h-[44px] min-w-[44px] sm:min-h-[34px] sm:min-w-0 px-2.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors ${
                  portionMult === mult
                    ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy'
                    : 'bg-[var(--pe-inset)] border border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)]'
                }`}
              >
                {mult}×
              </button>
            ))}
          </div>
        </div>

        {!entitlements.isPro && ((mode === 'foods' && isAtFoodLimit) || (mode === 'recipes' && isAtRecipeLimit)) && (
          <div className="px-3.5 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--pe-text-secondary)] tabular-nums">
              {mode === 'foods'
                ? `${t.physicalSuite.nutrition.catalog.freeLimitPrefix} ${customFoods.length}/${FREE_MAX_CUSTOM_FOODS} ${t.physicalSuite.nutrition.catalog.customFoodsSuffix}`
                : `${t.physicalSuite.nutrition.catalog.freeLimitPrefix} ${customRecipes.length}/${FREE_MAX_CUSTOM_RECIPES} ${t.physicalSuite.nutrition.catalog.customRecipesSuffix}`}
            </span>
            <button
              type="button"
              onClick={() => openPaywall('limits')}
              className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 px-1 font-semibold text-[var(--pe-accent-teal)] hover:underline"
            >
              <Crown className="w-3.5 h-3.5 text-[#D97706] dark:text-[#FBBF24]" />
              <span>{t.physicalSuite.nutrition.catalog.unlimitedLibraryPro}</span>
            </button>
          </div>
        )}
        {notice && <div className="text-xs text-[var(--pe-accent-teal)] font-medium">+ {notice}</div>}
        {actionError && (
          <div className="p-2.5 rounded-xl border border-red-300 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 text-xs">
            {actionError}
          </div>
        )}
      </Panel>

      {mode === 'foods' && showFoodForm && (
        <CustomFoodForm
          onClose={() => setShowFoodForm(false)}
          onCreated={(created) => {
            setShowFoodForm(false);
            setActionError(null);
            setNotice(created.name);
          }}
          onError={(msg) => {
            setNotice(null);
            setActionError(msg);
          }}
        />
      )}

      {mode === 'recipes' && showRecipeForm && (
        <CustomRecipeForm
          onClose={() => setShowRecipeForm(false)}
          onCreated={(created) => {
            setShowRecipeForm(false);
            setActionError(null);
            setNotice(created.title);
          }}
          onError={(msg) => {
            setNotice(null);
            setActionError(msg);
          }}
        />
      )}

      {mode === 'foods' && (
        <FoodCatalogSection
          selectedMeal={selectedMeal}
          portionMult={portionMult}
          visibleFoodLimit={visibleFoodLimit}
          onShowMoreFoods={() => setVisibleFoodLimit((v) => v + 60)}
          filteredCustomFoods={filteredCustomFoods}
          filteredBuiltInFoods={filteredBuiltInFoods}
          topFoodCrossHint={topFoodCrossHint}
          catalogsLoading={catalogsLoading}
          onInspect={setInspectorTarget}
          onToggleFavorite={handleToggleFoodFavorite}
          onDeleteCustomFood={handleDeleteCustomFood}
          onLogEntry={onLogEntry}
          onNotice={setNotice}
          onError={setActionError}
        />
      )}

      {mode === 'recipes' && (
        <RecipeCatalogSection
          selectedMeal={selectedMeal}
          portionMult={portionMult}
          expandedRecipeId={expandedRecipeId}
          onToggleExpand={(key) => setExpandedRecipeId((prev) => (prev === key ? null : key))}
          filteredCustomRecipes={filteredCustomRecipes}
          filteredBuiltInRecipes={filteredBuiltInRecipes}
          catalogs={catalogs}
          catalogsLoading={catalogsLoading}
          onInspect={setInspectorTarget}
          onToggleFavorite={handleToggleRecipeFavorite}
          onDeleteCustomRecipe={handleDeleteCustomRecipe}
          onAddRecipeToPlanner={handleAddRecipeToPlanner}
          onLogEntry={onLogEntry}
          onNotice={setNotice}
          onError={setActionError}
        />
      )}

      {inspectorTarget && (
        <FoodDetailModal
          target={inspectorTarget}
          dailyTargets={
            data
              ? {
                  calories: data.preferences.dailyCalorieTarget || 2200,
                  proteinG: data.preferences.dailyProteinTarget || 140,
                  carbsG: data.preferences.dailyCarbsTarget || 240,
                  fatG: data.preferences.dailyFatTarget || 70,
                }
              : undefined
          }
          onClose={() => setInspectorTarget(null)}
          onConfirm={async (result) => {
            await onLogEntry({
              mealType: result.mealType,
              foodName: result.foodName,
              calories: result.calories,
              proteinG: result.proteinG,
              carbsG: result.carbsG,
              fatG: result.fatG,
              fiberG: result.fiberG,
              nutritionDetail: result.nutritionDetail,
            });
            setNotice(result.foodName);
          }}
        />
      )}
    </div>
  );
};
