import { useEffect, useState } from 'react';
import type { AppLanguage } from '../types/domain.ts';
import type {
  CrossLingualFoodMatch,
  FoodCategory,
  MultilingualFoodItem,
} from '../lib/nutrition/foodDatabase.ts';
import type {
  MultilingualRecipe,
  RecipeCategory,
} from '../lib/nutrition/recipeDatabase.ts';

export interface LoadedNutritionCatalogs {
  foods: MultilingualFoodItem[];
  foodsById: Map<string, MultilingualFoodItem>;
  foodCountries: string[];
  recipes: MultilingualRecipe[];
  recipeCountries: string[];
  getLocalizedFoodName: (item: MultilingualFoodItem, lang: AppLanguage) => string;
  getLocalizedRecipeTitle: (recipe: MultilingualRecipe, lang: AppLanguage) => string;
  getLocalizedRecipeInstructions: (recipe: MultilingualRecipe, lang: AppLanguage) => string;
  searchFoodsWithMeta: (
    query: string,
    category?: FoodCategory | 'all',
    country?: string,
    language?: AppLanguage
  ) => CrossLingualFoodMatch[];
  resolveLocalizedFoodMatch: (
    rawName: string,
    language?: AppLanguage
  ) => CrossLingualFoodMatch | null;
  searchRecipes: (
    query: string,
    category?: RecipeCategory | 'all',
    country?: string,
    language?: AppLanguage
  ) => MultilingualRecipe[];
}

let cachedCatalogs: LoadedNutritionCatalogs | null = null;
let inflightCatalogPromise: Promise<LoadedNutritionCatalogs> | null = null;

export function loadNutritionCatalogs(): Promise<LoadedNutritionCatalogs> {
  if (cachedCatalogs) {
    return Promise.resolve(cachedCatalogs);
  }
  if (!inflightCatalogPromise) {
    inflightCatalogPromise = Promise.all([
      import('../lib/nutrition/foodDatabase.ts'),
      import('../lib/nutrition/internationalFoods.ts'),
      import('../lib/nutrition/fitiaFoods.ts'),
      import('../lib/nutrition/recipeDatabase.ts'),
    ])
      .then(([foodDb, intlFoods, fitiaFoods, recipeDb]) => {
        const foods: MultilingualFoodItem[] = [
          ...foodDb.MULTILINGUAL_FOODS,
          ...intlFoods.EXTRA_USDA_NCCDB_AND_COUNTRY_FOODS,
          ...fitiaFoods.FITIA_DATABASE_FOODS,
        ];
        const foodsById = new Map<string, MultilingualFoodItem>();
        for (const item of foods) {
          foodsById.set(item.id, item);
        }

        const loaded: LoadedNutritionCatalogs = {
          foods,
          foodsById,
          foodCountries: foodDb.getAvailableFoodCountries(foods),
          recipes: recipeDb.MULTILINGUAL_RECIPES,
          recipeCountries: recipeDb.getAvailableRecipeCountries(),
          getLocalizedFoodName: foodDb.getLocalizedFoodName,
          getLocalizedRecipeTitle: recipeDb.getLocalizedRecipeTitle,
          getLocalizedRecipeInstructions: recipeDb.getLocalizedRecipeInstructions,
          searchFoodsWithMeta: (query, category = 'all', country = 'all', language = 'en') =>
            foodDb.searchMultilingualFoodsWithMeta(query, category, country, language, foods),
          resolveLocalizedFoodMatch: (rawName, language = 'en') =>
            foodDb.resolveLocalizedFoodMatch(rawName, language, foods),
          searchRecipes: (query, category = 'all', country = 'all', language = 'en') =>
            recipeDb.searchMultilingualRecipes(query, category, country, language),
        };
        cachedCatalogs = loaded;
        return loaded;
      })
      .catch((error) => {
        inflightCatalogPromise = null;
        throw error;
      });
  }
  return inflightCatalogPromise;
}

export function getCachedNutritionCatalogs(): LoadedNutritionCatalogs | null {
  return cachedCatalogs;
}

export function useNutritionCatalogs(): {
  catalogs: LoadedNutritionCatalogs | null;
  loading: boolean;
} {
  const [catalogs, setCatalogs] = useState<LoadedNutritionCatalogs | null>(() => cachedCatalogs);

  useEffect(() => {
    if (catalogs) return;
    let cancelled = false;
    void loadNutritionCatalogs().then((loaded) => {
      if (!cancelled) {
        setCatalogs(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [catalogs]);

  return {
    catalogs,
    loading: catalogs === null,
  };
}
