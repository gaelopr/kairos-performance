import {
  type CrossLingualFoodMatch,
  MULTILINGUAL_FOODS,
  type MultilingualFoodItem,
  type FoodCategory,
  getAvailableFoodCountries,
  getLocalizedFoodName,
  resolveLocalizedFoodMatch,
  searchMultilingualFoods,
  searchMultilingualFoodsWithMeta,
} from './foodDatabase.ts';
import {
  MULTILINGUAL_RECIPES,
  type MultilingualRecipe,
  type RecipeCategory,
  getAvailableRecipeCountries,
  getLocalizedRecipeTitle,
  getLocalizedRecipeInstructions,
  searchMultilingualRecipes,
} from './recipeDatabase.ts';

export type {
  CrossLingualFoodMatch,
  MultilingualFoodItem,
  FoodCategory,
  MultilingualRecipe,
  RecipeCategory,
};

export {
  MULTILINGUAL_FOODS,
  MULTILINGUAL_RECIPES,
  getAvailableFoodCountries,
  getLocalizedFoodName,
  resolveLocalizedFoodMatch,
  searchMultilingualFoods,
  searchMultilingualFoodsWithMeta,
  getAvailableRecipeCountries,
  getLocalizedRecipeTitle,
  getLocalizedRecipeInstructions,
  searchMultilingualRecipes,
};

export interface CommonFoodPreset {
  id: string;
  name: string;
  servingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  defaultMeal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

export const COMMON_FOOD_PRESETS: CommonFoodPreset[] = MULTILINGUAL_FOODS.map((f) => ({
  id: f.id,
  name: f.names.en,
  servingLabel: f.servingLabel,
  calories: f.calories,
  proteinG: f.proteinG,
  carbsG: f.carbsG,
  fatG: f.fatG,
  fiberG: f.fiberG,
  defaultMeal: f.defaultMeal,
}));

export { compressImageFileToBase64 } from './imageCompression.ts';
