import type {
  CustomFoodItem,
  FoodUnit,
  MicronutrientProfile,
  NutritionDetail,
  NutritionEntryItem,
} from '../../types/domain.ts';
import type { FoodCategory, MultilingualFoodItem } from './foodDatabase.ts';
import { EXTRA_FOOD_DETAIL_PROFILES } from './internationalFoodDetails.ts';
import { FITIA_FOOD_DETAIL_PROFILES } from './fitiaFoodDetails.ts';

export const MICRONUTRIENT_DAILY_VALUES: MicronutrientProfile = {
  vitaminAMcg: 900,
  vitaminCMg: 90,
  vitaminDMcg: 20,
  vitaminEMg: 15,
  vitaminB12Mcg: 2.4,
  folateMcg: 400,
  calciumMg: 1300,
  ironMg: 18,
  magnesiumMg: 420,
  potassiumMg: 4700,
  zincMg: 11,
  sodiumMg: 2300,
};

export interface FoodDetailSeed {
  illustrationKey: string;
  sugarG: number;
  saturatedFatG: number;
  monounsaturatedFatG: number;
  polyunsaturatedFatG: number;
  omega3G: number;
  cholesterolMg: number;
  waterG: number;
  antioxidantPct: number;
  glycemicIndex?: number;
  micronutrients: MicronutrientProfile;
}

const emptyMicro = (partial: Partial<MicronutrientProfile>): MicronutrientProfile => ({
  vitaminAMcg: 0,
  vitaminCMg: 0,
  vitaminDMcg: 0,
  vitaminEMg: 0,
  vitaminB12Mcg: 0,
  folateMcg: 0,
  calciumMg: 0,
  ironMg: 0,
  magnesiumMg: 0,
  potassiumMg: 0,
  zincMg: 0,
  sodiumMg: 0,
  ...partial,
});

// All values below correspond to the default servingGrams of each food in MULTILINGUAL_FOODS (USDA SR Legacy / FDC reference)
const BASE_FOOD_DETAIL_PROFILES: Record<string, FoodDetailSeed> = {
  // PROTEINS
  'chicken-breast': {
    illustrationKey: 'chicken',
    sugarG: 0,
    saturatedFatG: 1.5,
    monounsaturatedFatG: 2.1,
    polyunsaturatedFatG: 1.2,
    omega3G: 0.06,
    cholesterolMg: 128,
    waterG: 98,
    antioxidantPct: 12,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 9,
      vitaminEMg: 0.4,
      vitaminB12Mcg: 0.5,
      folateMcg: 6,
      calciumMg: 22,
      ironMg: 1.5,
      magnesiumMg: 44,
      potassiumMg: 384,
      zincMg: 1.5,
      sodiumMg: 111,
    }),
  },
  'chicken-thigh': {
    illustrationKey: 'chicken',
    sugarG: 0,
    saturatedFatG: 3.4,
    monounsaturatedFatG: 5.1,
    polyunsaturatedFatG: 2.9,
    omega3G: 0.1,
    cholesterolMg: 142,
    waterG: 97,
    antioxidantPct: 14,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 24,
      vitaminEMg: 0.5,
      vitaminB12Mcg: 0.7,
      folateMcg: 11,
      calciumMg: 18,
      ironMg: 1.8,
      magnesiumMg: 36,
      potassiumMg: 345,
      zincMg: 3.1,
      sodiumMg: 132,
    }),
  },
  'eggs-2': {
    illustrationKey: 'egg',
    sugarG: 0.4,
    saturatedFatG: 3.1,
    monounsaturatedFatG: 3.7,
    polyunsaturatedFatG: 1.9,
    omega3G: 0.12,
    cholesterolMg: 372,
    waterG: 76,
    antioxidantPct: 24,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 160,
      vitaminDMcg: 2.0,
      vitaminEMg: 1.05,
      vitaminB12Mcg: 0.89,
      folateMcg: 47,
      calciumMg: 56,
      ironMg: 1.75,
      magnesiumMg: 12,
      potassiumMg: 138,
      zincMg: 1.29,
      sodiumMg: 142,
    }),
  },
  'egg-whites': {
    illustrationKey: 'egg_whites',
    sugarG: 0.9,
    saturatedFatG: 0,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0,
    omega3G: 0,
    cholesterolMg: 0,
    waterG: 131,
    antioxidantPct: 8,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminB12Mcg: 0.14,
      folateMcg: 6,
      calciumMg: 11,
      ironMg: 0.12,
      magnesiumMg: 17,
      potassiumMg: 245,
      zincMg: 0.05,
      sodiumMg: 249,
    }),
  },
  'salmon-150': {
    illustrationKey: 'salmon',
    sugarG: 0,
    saturatedFatG: 3.8,
    monounsaturatedFatG: 6.9,
    polyunsaturatedFatG: 6.4,
    omega3G: 3.1,
    cholesterolMg: 95,
    waterG: 96,
    antioxidantPct: 44,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 78,
      vitaminDMcg: 16.5,
      vitaminEMg: 2.8,
      vitaminB12Mcg: 4.8,
      folateMcg: 39,
      calciumMg: 18,
      ironMg: 0.7,
      magnesiumMg: 44,
      potassiumMg: 575,
      zincMg: 0.7,
      sodiumMg: 92,
    }),
  },
  'tuna-can': {
    illustrationKey: 'tuna',
    sugarG: 0,
    saturatedFatG: 0.3,
    monounsaturatedFatG: 0.2,
    polyunsaturatedFatG: 0.5,
    omega3G: 0.32,
    cholesterolMg: 48,
    waterG: 87,
    antioxidantPct: 22,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 18,
      vitaminDMcg: 2.4,
      vitaminEMg: 0.6,
      vitaminB12Mcg: 3.6,
      folateMcg: 5,
      calciumMg: 14,
      ironMg: 1.8,
      magnesiumMg: 34,
      potassiumMg: 284,
      zincMg: 0.9,
      sodiumMg: 295,
    }),
  },
  'lean-beef': {
    illustrationKey: 'beef',
    sugarG: 0,
    saturatedFatG: 4.3,
    monounsaturatedFatG: 4.8,
    polyunsaturatedFatG: 0.5,
    omega3G: 0.08,
    cholesterolMg: 118,
    waterG: 94,
    antioxidantPct: 18,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminEMg: 0.3,
      vitaminB12Mcg: 2.9,
      folateMcg: 12,
      calciumMg: 21,
      ironMg: 3.6,
      magnesiumMg: 36,
      potassiumMg: 495,
      zincMg: 7.4,
      sodiumMg: 88,
    }),
  },
  'pork-tenderloin': {
    illustrationKey: 'pork',
    sugarG: 0,
    saturatedFatG: 1.9,
    monounsaturatedFatG: 2.4,
    polyunsaturatedFatG: 0.7,
    omega3G: 0.05,
    cholesterolMg: 109,
    waterG: 103,
    antioxidantPct: 12,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminB12Mcg: 0.9,
      folateMcg: 6,
      calciumMg: 11,
      ironMg: 1.7,
      magnesiumMg: 45,
      potassiumMg: 615,
      zincMg: 3.2,
      sodiumMg: 84,
    }),
  },
  shrimp: {
    illustrationKey: 'shrimp',
    sugarG: 0,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.2,
    omega3G: 0.14,
    cholesterolMg: 284,
    waterG: 113,
    antioxidantPct: 48,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 125,
      vitaminEMg: 3.3,
      vitaminB12Mcg: 2.5,
      folateMcg: 36,
      calciumMg: 105,
      ironMg: 0.8,
      magnesiumMg: 58,
      potassiumMg: 388,
      zincMg: 2.4,
      sodiumMg: 166,
    }),
  },
  'turkey-breast': {
    illustrationKey: 'turkey',
    sugarG: 0,
    saturatedFatG: 0.6,
    monounsaturatedFatG: 0.7,
    polyunsaturatedFatG: 0.5,
    omega3G: 0.04,
    cholesterolMg: 92,
    waterG: 83,
    antioxidantPct: 12,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminB12Mcg: 0.7,
      folateMcg: 10,
      calciumMg: 14,
      ironMg: 1.1,
      magnesiumMg: 38,
      potassiumMg: 368,
      zincMg: 2.1,
      sodiumMg: 94,
    }),
  },
  'tofu-firm': {
    illustrationKey: 'tofu',
    sugarG: 0.9,
    saturatedFatG: 1.1,
    monounsaturatedFatG: 1.6,
    polyunsaturatedFatG: 4.1,
    omega3G: 0.52,
    cholesterolMg: 0,
    waterG: 119,
    antioxidantPct: 54,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminCMg: 0.2,
      folateMcg: 28,
      calciumMg: 525,
      ironMg: 4.0,
      magnesiumMg: 56,
      potassiumMg: 222,
      zincMg: 1.5,
      sodiumMg: 12,
    }),
  },
  'whey-scoop': {
    illustrationKey: 'whey',
    sugarG: 0.8,
    saturatedFatG: 0.3,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.05,
    omega3G: 0,
    cholesterolMg: 12,
    waterG: 1.5,
    antioxidantPct: 10,
    glycemicIndex: 18,
    micronutrients: emptyMicro({
      vitaminB12Mcg: 1.1,
      calciumMg: 140,
      ironMg: 0.3,
      magnesiumMg: 24,
      potassiumMg: 175,
      zincMg: 0.4,
      sodiumMg: 75,
    }),
  },

  // DAIRY
  'greek-yogurt': {
    illustrationKey: 'yogurt',
    sugarG: 5.5,
    saturatedFatG: 0.3,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0,
    omega3G: 0,
    cholesterolMg: 8,
    waterG: 144,
    antioxidantPct: 16,
    glycemicIndex: 12,
    micronutrients: emptyMicro({
      vitaminAMcg: 4,
      vitaminB12Mcg: 1.25,
      folateMcg: 12,
      calciumMg: 187,
      ironMg: 0.1,
      magnesiumMg: 19,
      potassiumMg: 240,
      zincMg: 0.9,
      sodiumMg: 61,
    }),
  },
  'cottage-cheese': {
    illustrationKey: 'cottage_cheese',
    sugarG: 4.1,
    saturatedFatG: 1.4,
    monounsaturatedFatG: 0.6,
    polyunsaturatedFatG: 0.1,
    omega3G: 0,
    cholesterolMg: 15,
    waterG: 121,
    antioxidantPct: 12,
    glycemicIndex: 10,
    micronutrients: emptyMicro({
      vitaminAMcg: 34,
      vitaminB12Mcg: 0.9,
      folateMcg: 18,
      calciumMg: 124,
      ironMg: 0.2,
      magnesiumMg: 12,
      potassiumMg: 156,
      zincMg: 0.6,
      sodiumMg: 480,
    }),
  },
  'queso-fresco': {
    illustrationKey: 'cheese',
    sugarG: 1.2,
    saturatedFatG: 7.4,
    monounsaturatedFatG: 3.4,
    polyunsaturatedFatG: 0.4,
    omega3G: 0.06,
    cholesterolMg: 46,
    waterG: 33,
    antioxidantPct: 15,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 112,
      vitaminB12Mcg: 0.7,
      folateMcg: 10,
      calciumMg: 396,
      ironMg: 0.2,
      magnesiumMg: 16,
      potassiumMg: 64,
      zincMg: 1.6,
      sodiumMg: 365,
    }),
  },
  mozzarella: {
    illustrationKey: 'cheese',
    sugarG: 0.6,
    saturatedFatG: 6.4,
    monounsaturatedFatG: 2.9,
    polyunsaturatedFatG: 0.3,
    omega3G: 0.05,
    cholesterolMg: 39,
    waterG: 26,
    antioxidantPct: 14,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 89,
      vitaminB12Mcg: 1.1,
      folateMcg: 4,
      calciumMg: 252,
      ironMg: 0.2,
      magnesiumMg: 10,
      potassiumMg: 38,
      zincMg: 1.4,
      sodiumMg: 245,
    }),
  },
  'milk-semi': {
    illustrationKey: 'milk',
    sugarG: 12,
    saturatedFatG: 3.0,
    monounsaturatedFatG: 1.4,
    polyunsaturatedFatG: 0.2,
    omega3G: 0.04,
    cholesterolMg: 20,
    waterG: 223,
    antioxidantPct: 14,
    glycemicIndex: 31,
    micronutrients: emptyMicro({
      vitaminAMcg: 138,
      vitaminDMcg: 2.9,
      vitaminB12Mcg: 1.3,
      folateMcg: 12,
      calciumMg: 300,
      ironMg: 0.1,
      magnesiumMg: 28,
      potassiumMg: 366,
      zincMg: 1.1,
      sodiumMg: 115,
    }),
  },
  'almond-milk': {
    illustrationKey: 'almond_milk',
    sugarG: 0.2,
    saturatedFatG: 0.2,
    monounsaturatedFatG: 1.9,
    polyunsaturatedFatG: 0.7,
    omega3G: 0,
    cholesterolMg: 0,
    waterG: 242,
    antioxidantPct: 38,
    glycemicIndex: 25,
    micronutrients: emptyMicro({
      vitaminAMcg: 110,
      vitaminDMcg: 2.5,
      vitaminEMg: 8.2,
      calciumMg: 450,
      ironMg: 0.4,
      magnesiumMg: 16,
      potassiumMg: 85,
      zincMg: 0.2,
      sodiumMg: 160,
    }),
  },

  // CARBS & GRAINS
  'oats-50': {
    illustrationKey: 'oats',
    sugarG: 0.5,
    saturatedFatG: 0.6,
    monounsaturatedFatG: 1.1,
    polyunsaturatedFatG: 1.3,
    omega3G: 0.06,
    cholesterolMg: 0,
    waterG: 4.5,
    antioxidantPct: 68,
    glycemicIndex: 55,
    micronutrients: emptyMicro({
      vitaminEMg: 0.4,
      folateMcg: 28,
      calciumMg: 27,
      ironMg: 2.3,
      magnesiumMg: 88,
      potassiumMg: 214,
      zincMg: 1.9,
      sodiumMg: 2,
    }),
  },
  'white-rice': {
    illustrationKey: 'white_rice',
    sugarG: 0.1,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.1,
    omega3G: 0,
    cholesterolMg: 0,
    waterG: 102,
    antioxidantPct: 8,
    glycemicIndex: 72,
    micronutrients: emptyMicro({
      folateMcg: 4,
      calciumMg: 15,
      ironMg: 0.3,
      magnesiumMg: 18,
      potassiumMg: 52,
      zincMg: 0.7,
      sodiumMg: 2,
    }),
  },
  'brown-rice': {
    illustrationKey: 'brown_rice',
    sugarG: 0.4,
    saturatedFatG: 0.3,
    monounsaturatedFatG: 0.5,
    polyunsaturatedFatG: 0.5,
    omega3G: 0.02,
    cholesterolMg: 0,
    waterG: 105,
    antioxidantPct: 45,
    glycemicIndex: 50,
    micronutrients: emptyMicro({
      vitaminEMg: 0.2,
      folateMcg: 14,
      calciumMg: 15,
      ironMg: 0.8,
      magnesiumMg: 65,
      potassiumMg: 129,
      zincMg: 1.1,
      sodiumMg: 6,
    }),
  },
  'quinoa-cooked': {
    illustrationKey: 'quinoa',
    sugarG: 1.3,
    saturatedFatG: 0.3,
    monounsaturatedFatG: 0.8,
    polyunsaturatedFatG: 1.6,
    omega3G: 0.18,
    cholesterolMg: 0,
    waterG: 107,
    antioxidantPct: 72,
    glycemicIndex: 53,
    micronutrients: emptyMicro({
      vitaminEMg: 0.9,
      folateMcg: 63,
      calciumMg: 26,
      ironMg: 2.2,
      magnesiumMg: 96,
      potassiumMg: 258,
      zincMg: 1.6,
      sodiumMg: 10,
    }),
  },
  'whole-wheat-toast': {
    illustrationKey: 'bread',
    sugarG: 3.1,
    saturatedFatG: 0.4,
    monounsaturatedFatG: 0.5,
    polyunsaturatedFatG: 1.0,
    omega3G: 0.08,
    cholesterolMg: 0,
    waterG: 22,
    antioxidantPct: 36,
    glycemicIndex: 51,
    micronutrients: emptyMicro({
      vitaminEMg: 0.5,
      folateMcg: 25,
      calciumMg: 72,
      ironMg: 1.5,
      magnesiumMg: 46,
      potassiumMg: 148,
      zincMg: 1.1,
      sodiumMg: 270,
    }),
  },
  'corn-tortilla': {
    illustrationKey: 'tortilla',
    sugarG: 0.5,
    saturatedFatG: 0.2,
    monounsaturatedFatG: 0.4,
    polyunsaturatedFatG: 0.8,
    omega3G: 0.02,
    cholesterolMg: 0,
    waterG: 27,
    antioxidantPct: 34,
    glycemicIndex: 46,
    micronutrients: emptyMicro({
      folateMcg: 3,
      calciumMg: 49,
      ironMg: 0.7,
      magnesiumMg: 43,
      potassiumMg: 112,
      zincMg: 0.8,
      sodiumMg: 27,
    }),
  },
  'arepa-maiz': {
    illustrationKey: 'arepa',
    sugarG: 0.8,
    saturatedFatG: 0.3,
    monounsaturatedFatG: 0.6,
    polyunsaturatedFatG: 0.9,
    omega3G: 0.02,
    cholesterolMg: 0,
    waterG: 56,
    antioxidantPct: 26,
    glycemicIndex: 58,
    micronutrients: emptyMicro({
      vitaminAMcg: 25,
      folateMcg: 32,
      calciumMg: 18,
      ironMg: 1.4,
      magnesiumMg: 34,
      potassiumMg: 98,
      zincMg: 0.7,
      sodiumMg: 185,
    }),
  },
  'sweet-potato': {
    illustrationKey: 'sweet_potato',
    sugarG: 9.7,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.01,
    cholesterolMg: 0,
    waterG: 114,
    antioxidantPct: 84,
    glycemicIndex: 54,
    micronutrients: emptyMicro({
      vitaminAMcg: 1440,
      vitaminCMg: 29,
      vitaminEMg: 1.1,
      folateMcg: 9,
      calciumMg: 57,
      ironMg: 1.0,
      magnesiumMg: 40,
      potassiumMg: 712,
      zincMg: 0.5,
      sodiumMg: 54,
    }),
  },
  'baked-potato': {
    illustrationKey: 'potato',
    sugarG: 1.6,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.01,
    cholesterolMg: 0,
    waterG: 139,
    antioxidantPct: 48,
    glycemicIndex: 66,
    micronutrients: emptyMicro({
      vitaminCMg: 23,
      vitaminEMg: 0.1,
      folateMcg: 18,
      calciumMg: 14,
      ironMg: 0.6,
      magnesiumMg: 40,
      potassiumMg: 682,
      zincMg: 0.5,
      sodiumMg: 9,
    }),
  },
  'pasta-cooked': {
    illustrationKey: 'pasta',
    sugarG: 1.4,
    saturatedFatG: 0.2,
    monounsaturatedFatG: 0.2,
    polyunsaturatedFatG: 0.4,
    omega3G: 0.02,
    cholesterolMg: 0,
    waterG: 120,
    antioxidantPct: 32,
    glycemicIndex: 42,
    micronutrients: emptyMicro({
      vitaminEMg: 0.5,
      folateMcg: 12,
      calciumMg: 27,
      ironMg: 1.9,
      magnesiumMg: 54,
      potassiumMg: 79,
      zincMg: 1.4,
      sodiumMg: 5,
    }),
  },
  'plantain-boiled': {
    illustrationKey: 'plantain',
    sugarG: 21,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.02,
    cholesterolMg: 0,
    waterG: 100,
    antioxidantPct: 58,
    glycemicIndex: 55,
    micronutrients: emptyMicro({
      vitaminAMcg: 68,
      vitaminCMg: 16.4,
      vitaminEMg: 0.2,
      folateMcg: 39,
      calciumMg: 3,
      ironMg: 0.9,
      magnesiumMg: 48,
      potassiumMg: 697,
      zincMg: 0.2,
      sodiumMg: 8,
    }),
  },

  // LEGUMES
  'black-beans': {
    illustrationKey: 'black_beans',
    sugarG: 0.5,
    saturatedFatG: 0.2,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.4,
    omega3G: 0.14,
    cholesterolMg: 0,
    waterG: 99,
    antioxidantPct: 86,
    glycemicIndex: 30,
    micronutrients: emptyMicro({
      folateMcg: 223,
      calciumMg: 41,
      ironMg: 3.1,
      magnesiumMg: 105,
      potassiumMg: 532,
      zincMg: 1.7,
      sodiumMg: 2,
    }),
  },
  lentils: {
    illustrationKey: 'lentils',
    sugarG: 2.7,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.3,
    omega3G: 0.06,
    cholesterolMg: 0,
    waterG: 104,
    antioxidantPct: 79,
    glycemicIndex: 32,
    micronutrients: emptyMicro({
      vitaminCMg: 2.3,
      folateMcg: 271,
      calciumMg: 29,
      ironMg: 5.0,
      magnesiumMg: 54,
      potassiumMg: 553,
      zincMg: 1.9,
      sodiumMg: 3,
    }),
  },
  chickpeas: {
    illustrationKey: 'chickpeas',
    sugarG: 7.2,
    saturatedFatG: 0.4,
    monounsaturatedFatG: 0.9,
    polyunsaturatedFatG: 1.7,
    omega3G: 0.06,
    cholesterolMg: 0,
    waterG: 90,
    antioxidantPct: 64,
    glycemicIndex: 28,
    micronutrients: emptyMicro({
      vitaminCMg: 2.0,
      vitaminEMg: 0.5,
      folateMcg: 258,
      calciumMg: 74,
      ironMg: 4.3,
      magnesiumMg: 72,
      potassiumMg: 436,
      zincMg: 2.3,
      sodiumMg: 11,
    }),
  },
  edamame: {
    illustrationKey: 'edamame',
    sugarG: 2.2,
    saturatedFatG: 0.6,
    monounsaturatedFatG: 1.2,
    polyunsaturatedFatG: 2.9,
    omega3G: 0.36,
    cholesterolMg: 0,
    waterG: 73,
    antioxidantPct: 74,
    glycemicIndex: 18,
    micronutrients: emptyMicro({
      vitaminAMcg: 15,
      vitaminCMg: 6.1,
      vitaminEMg: 0.7,
      folateMcg: 311,
      calciumMg: 63,
      ironMg: 2.3,
      magnesiumMg: 64,
      potassiumMg: 436,
      zincMg: 1.4,
      sodiumMg: 6,
    }),
  },

  // HEALTHY FATS & NUTS
  'avocado-half': {
    illustrationKey: 'avocado',
    sugarG: 0.5,
    saturatedFatG: 1.6,
    monounsaturatedFatG: 7.4,
    polyunsaturatedFatG: 1.4,
    omega3G: 0.08,
    cholesterolMg: 0,
    waterG: 55,
    antioxidantPct: 78,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminAMcg: 5,
      vitaminCMg: 7.5,
      vitaminEMg: 1.6,
      folateMcg: 61,
      calciumMg: 9,
      ironMg: 0.4,
      magnesiumMg: 22,
      potassiumMg: 364,
      zincMg: 0.5,
      sodiumMg: 5,
    }),
  },
  'olive-oil-tbsp': {
    illustrationKey: 'olive_oil',
    sugarG: 0,
    saturatedFatG: 1.9,
    monounsaturatedFatG: 9.9,
    polyunsaturatedFatG: 1.4,
    omega3G: 0.1,
    cholesterolMg: 0,
    waterG: 0,
    antioxidantPct: 86,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminEMg: 2.0,
      ironMg: 0.1,
    }),
  },
  'almonds-30': {
    illustrationKey: 'almonds',
    sugarG: 1.3,
    saturatedFatG: 1.1,
    monounsaturatedFatG: 9.5,
    polyunsaturatedFatG: 3.7,
    omega3G: 0.01,
    cholesterolMg: 0,
    waterG: 1.3,
    antioxidantPct: 82,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminEMg: 7.7,
      folateMcg: 13,
      calciumMg: 81,
      ironMg: 1.1,
      magnesiumMg: 81,
      potassiumMg: 220,
      zincMg: 0.9,
      sodiumMg: 0,
    }),
  },
  'peanut-butter': {
    illustrationKey: 'peanut_butter',
    sugarG: 2.3,
    saturatedFatG: 2.5,
    monounsaturatedFatG: 6.1,
    polyunsaturatedFatG: 3.1,
    omega3G: 0.01,
    cholesterolMg: 0,
    waterG: 0.5,
    antioxidantPct: 65,
    glycemicIndex: 14,
    micronutrients: emptyMicro({
      vitaminEMg: 2.3,
      folateMcg: 21,
      calciumMg: 12,
      ironMg: 0.5,
      magnesiumMg: 42,
      potassiumMg: 162,
      zincMg: 0.7,
      sodiumMg: 4,
    }),
  },
  'chia-seeds': {
    illustrationKey: 'chia',
    sugarG: 0,
    saturatedFatG: 0.7,
    monounsaturatedFatG: 0.5,
    polyunsaturatedFatG: 4.7,
    omega3G: 3.56,
    cholesterolMg: 0,
    waterG: 1.2,
    antioxidantPct: 88,
    glycemicIndex: 1,
    micronutrients: emptyMicro({
      vitaminCMg: 0.3,
      folateMcg: 10,
      calciumMg: 126,
      ironMg: 1.5,
      magnesiumMg: 67,
      potassiumMg: 81,
      zincMg: 0.9,
      sodiumMg: 3,
    }),
  },
  walnuts: {
    illustrationKey: 'walnuts',
    sugarG: 0.8,
    saturatedFatG: 1.8,
    monounsaturatedFatG: 2.7,
    polyunsaturatedFatG: 14.2,
    omega3G: 2.72,
    cholesterolMg: 0,
    waterG: 1.2,
    antioxidantPct: 91,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminCMg: 0.4,
      vitaminEMg: 0.2,
      folateMcg: 29,
      calciumMg: 29,
      ironMg: 0.9,
      magnesiumMg: 47,
      potassiumMg: 132,
      zincMg: 0.9,
      sodiumMg: 1,
    }),
  },

  // FRUITS
  'banana-1': {
    illustrationKey: 'banana',
    sugarG: 14.4,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.03,
    cholesterolMg: 0,
    waterG: 88,
    antioxidantPct: 56,
    glycemicIndex: 51,
    micronutrients: emptyMicro({
      vitaminAMcg: 4,
      vitaminCMg: 10.3,
      vitaminEMg: 0.1,
      folateMcg: 24,
      calciumMg: 6,
      ironMg: 0.3,
      magnesiumMg: 32,
      potassiumMg: 422,
      zincMg: 0.2,
      sodiumMg: 1,
    }),
  },
  'apple-1': {
    illustrationKey: 'apple',
    sugarG: 18.7,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.02,
    cholesterolMg: 0,
    waterG: 154,
    antioxidantPct: 76,
    glycemicIndex: 36,
    micronutrients: emptyMicro({
      vitaminAMcg: 5,
      vitaminCMg: 8.3,
      vitaminEMg: 0.3,
      folateMcg: 5,
      calciumMg: 11,
      ironMg: 0.2,
      magnesiumMg: 9,
      potassiumMg: 193,
      zincMg: 0.1,
      sodiumMg: 2,
    }),
  },
  blueberries: {
    illustrationKey: 'blueberries',
    sugarG: 10.0,
    saturatedFatG: 0,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.06,
    cholesterolMg: 0,
    waterG: 84,
    antioxidantPct: 95,
    glycemicIndex: 53,
    micronutrients: emptyMicro({
      vitaminAMcg: 3,
      vitaminCMg: 9.7,
      vitaminEMg: 0.6,
      folateMcg: 6,
      calciumMg: 6,
      ironMg: 0.3,
      magnesiumMg: 6,
      potassiumMg: 77,
      zincMg: 0.2,
      sodiumMg: 1,
    }),
  },
  strawberries: {
    illustrationKey: 'strawberries',
    sugarG: 7.3,
    saturatedFatG: 0,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.2,
    omega3G: 0.1,
    cholesterolMg: 0,
    waterG: 136,
    antioxidantPct: 90,
    glycemicIndex: 40,
    micronutrients: emptyMicro({
      vitaminAMcg: 1,
      vitaminCMg: 88.2,
      vitaminEMg: 0.4,
      folateMcg: 36,
      calciumMg: 24,
      ironMg: 0.6,
      magnesiumMg: 20,
      potassiumMg: 230,
      zincMg: 0.2,
      sodiumMg: 2,
    }),
  },
  mango: {
    illustrationKey: 'mango',
    sugarG: 20.5,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0.2,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.06,
    cholesterolMg: 0,
    waterG: 125,
    antioxidantPct: 82,
    glycemicIndex: 51,
    micronutrients: emptyMicro({
      vitaminAMcg: 81,
      vitaminCMg: 54.6,
      vitaminEMg: 1.4,
      folateMcg: 65,
      calciumMg: 17,
      ironMg: 0.2,
      magnesiumMg: 15,
      potassiumMg: 252,
      zincMg: 0.1,
      sodiumMg: 2,
    }),
  },
  orange: {
    illustrationKey: 'orange',
    sugarG: 14.0,
    saturatedFatG: 0,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0,
    omega3G: 0.01,
    cholesterolMg: 0,
    waterG: 130,
    antioxidantPct: 86,
    glycemicIndex: 43,
    micronutrients: emptyMicro({
      vitaminAMcg: 17,
      vitaminCMg: 79.8,
      vitaminEMg: 0.3,
      folateMcg: 45,
      calciumMg: 60,
      ironMg: 0.2,
      magnesiumMg: 15,
      potassiumMg: 272,
      zincMg: 0.1,
      sodiumMg: 0,
    }),
  },
  papaya: {
    illustrationKey: 'papaya',
    sugarG: 11.7,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.04,
    cholesterolMg: 0,
    waterG: 132,
    antioxidantPct: 84,
    glycemicIndex: 56,
    micronutrients: emptyMicro({
      vitaminAMcg: 71,
      vitaminCMg: 91.4,
      vitaminEMg: 0.5,
      folateMcg: 56,
      calciumMg: 30,
      ironMg: 0.4,
      magnesiumMg: 32,
      potassiumMg: 273,
      zincMg: 0.1,
      sodiumMg: 12,
    }),
  },

  // VEGETABLES
  'broccoli-150': {
    illustrationKey: 'broccoli',
    sugarG: 2.1,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.3,
    omega3G: 0.18,
    cholesterolMg: 0,
    waterG: 134,
    antioxidantPct: 88,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminAMcg: 116,
      vitaminCMg: 97.4,
      vitaminEMg: 2.2,
      folateMcg: 162,
      calciumMg: 60,
      ironMg: 1.0,
      magnesiumMg: 32,
      potassiumMg: 440,
      zincMg: 0.7,
      sodiumMg: 62,
    }),
  },
  'spinach-100': {
    illustrationKey: 'spinach',
    sugarG: 0.4,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.2,
    omega3G: 0.14,
    cholesterolMg: 0,
    waterG: 91,
    antioxidantPct: 92,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminAMcg: 469,
      vitaminCMg: 28.1,
      vitaminEMg: 2.0,
      folateMcg: 194,
      calciumMg: 99,
      ironMg: 2.7,
      magnesiumMg: 79,
      potassiumMg: 558,
      zincMg: 0.5,
      sodiumMg: 79,
    }),
  },
  'mixed-salad': {
    illustrationKey: 'salad',
    sugarG: 3.4,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.2,
    omega3G: 0.08,
    cholesterolMg: 0,
    waterG: 189,
    antioxidantPct: 83,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminAMcg: 210,
      vitaminCMg: 24,
      vitaminEMg: 0.5,
      folateMcg: 76,
      calciumMg: 42,
      ironMg: 1.1,
      magnesiumMg: 26,
      potassiumMg: 410,
      zincMg: 0.4,
      sodiumMg: 28,
    }),
  },
  asparagus: {
    illustrationKey: 'asparagus',
    sugarG: 1.6,
    saturatedFatG: 0,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.04,
    cholesterolMg: 0,
    waterG: 111,
    antioxidantPct: 85,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminAMcg: 60,
      vitaminCMg: 9.2,
      vitaminEMg: 1.8,
      folateMcg: 178,
      calciumMg: 28,
      ironMg: 1.1,
      magnesiumMg: 17,
      potassiumMg: 268,
      zincMg: 0.7,
      sodiumMg: 17,
    }),
  },
  'bell-peppers': {
    illustrationKey: 'peppers',
    sugarG: 5.0,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0.2,
    omega3G: 0.04,
    cholesterolMg: 0,
    waterG: 111,
    antioxidantPct: 91,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminAMcg: 188,
      vitaminCMg: 153,
      vitaminEMg: 1.9,
      folateMcg: 55,
      calciumMg: 8,
      ironMg: 0.5,
      magnesiumMg: 14,
      potassiumMg: 253,
      zincMg: 0.3,
      sodiumMg: 5,
    }),
  },

  // POPULAR DISHES
  'guacamole-100': {
    illustrationKey: 'guacamole',
    sugarG: 1.1,
    saturatedFatG: 2.0,
    monounsaturatedFatG: 9.2,
    polyunsaturatedFatG: 1.8,
    omega3G: 0.1,
    cholesterolMg: 0,
    waterG: 73,
    antioxidantPct: 80,
    glycemicIndex: 15,
    micronutrients: emptyMicro({
      vitaminAMcg: 14,
      vitaminCMg: 12.5,
      vitaminEMg: 1.9,
      folateMcg: 74,
      calciumMg: 15,
      ironMg: 0.6,
      magnesiumMg: 27,
      potassiumMg: 455,
      zincMg: 0.6,
      sodiumMg: 240,
    }),
  },
  'tacos-pollo': {
    illustrationKey: 'tacos',
    sugarG: 2.2,
    saturatedFatG: 2.3,
    monounsaturatedFatG: 3.6,
    polyunsaturatedFatG: 2.1,
    omega3G: 0.09,
    cholesterolMg: 78,
    waterG: 138,
    antioxidantPct: 44,
    glycemicIndex: 48,
    micronutrients: emptyMicro({
      vitaminAMcg: 34,
      vitaminCMg: 14,
      vitaminEMg: 0.8,
      vitaminB12Mcg: 0.4,
      folateMcg: 24,
      calciumMg: 72,
      ironMg: 2.1,
      magnesiumMg: 74,
      potassiumMg: 540,
      zincMg: 2.0,
      sodiumMg: 460,
    }),
  },
  ceviche: {
    illustrationKey: 'ceviche',
    sugarG: 2.4,
    saturatedFatG: 0.5,
    monounsaturatedFatG: 0.7,
    polyunsaturatedFatG: 1.0,
    omega3G: 0.58,
    cholesterolMg: 84,
    waterG: 172,
    antioxidantPct: 68,
    glycemicIndex: 22,
    micronutrients: emptyMicro({
      vitaminAMcg: 42,
      vitaminCMg: 36,
      vitaminDMcg: 1.8,
      vitaminEMg: 0.9,
      vitaminB12Mcg: 2.6,
      folateMcg: 26,
      calciumMg: 44,
      ironMg: 1.1,
      magnesiumMg: 62,
      potassiumMg: 680,
      zincMg: 1.1,
      sodiumMg: 420,
    }),
  },
  'sushi-salmon-8': {
    illustrationKey: 'sushi',
    sugarG: 5.8,
    saturatedFatG: 1.4,
    monounsaturatedFatG: 2.6,
    polyunsaturatedFatG: 2.3,
    omega3G: 1.15,
    cholesterolMg: 36,
    waterG: 122,
    antioxidantPct: 40,
    glycemicIndex: 54,
    micronutrients: emptyMicro({
      vitaminAMcg: 44,
      vitaminCMg: 2.5,
      vitaminDMcg: 5.5,
      vitaminEMg: 1.1,
      vitaminB12Mcg: 2.1,
      folateMcg: 18,
      calciumMg: 28,
      ironMg: 0.9,
      magnesiumMg: 36,
      potassiumMg: 295,
      zincMg: 1.0,
      sodiumMg: 540,
    }),
  },
  hummus: {
    illustrationKey: 'hummus',
    sugarG: 0.4,
    saturatedFatG: 0.9,
    monounsaturatedFatG: 2.9,
    polyunsaturatedFatG: 1.7,
    omega3G: 0.05,
    cholesterolMg: 0,
    waterG: 39,
    antioxidantPct: 66,
    glycemicIndex: 20,
    micronutrients: emptyMicro({
      vitaminCMg: 2.1,
      vitaminEMg: 0.7,
      folateMcg: 50,
      calciumMg: 23,
      ironMg: 1.5,
      magnesiumMg: 43,
      potassiumMg: 137,
      zincMg: 1.1,
      sodiumMg: 228,
    }),
  },
  'paella-mariscos': {
    illustrationKey: 'paella',
    sugarG: 2.1,
    saturatedFatG: 2.4,
    monounsaturatedFatG: 6.2,
    polyunsaturatedFatG: 2.4,
    omega3G: 0.45,
    cholesterolMg: 145,
    waterG: 185,
    antioxidantPct: 52,
    glycemicIndex: 56,
    micronutrients: emptyMicro({
      vitaminAMcg: 95,
      vitaminCMg: 22,
      vitaminEMg: 1.8,
      vitaminB12Mcg: 3.1,
      folateMcg: 42,
      calciumMg: 68,
      ironMg: 3.2,
      magnesiumMg: 72,
      potassiumMg: 590,
      zincMg: 2.6,
      sodiumMg: 740,
    }),
  },

  // SNACKS & DRINKS
  'dark-chocolate': {
    illustrationKey: 'dark_chocolate',
    sugarG: 2.8,
    saturatedFatG: 6.1,
    monounsaturatedFatG: 3.3,
    polyunsaturatedFatG: 0.4,
    omega3G: 0.02,
    cholesterolMg: 1,
    waterG: 0.3,
    antioxidantPct: 96,
    glycemicIndex: 23,
    micronutrients: emptyMicro({
      vitaminEMg: 0.2,
      folateMcg: 3,
      calciumMg: 15,
      ironMg: 2.4,
      magnesiumMg: 46,
      potassiumMg: 143,
      zincMg: 0.7,
      sodiumMg: 4,
    }),
  },
  'rice-cakes': {
    illustrationKey: 'rice_cakes',
    sugarG: 0.2,
    saturatedFatG: 0.2,
    monounsaturatedFatG: 0.2,
    polyunsaturatedFatG: 0.3,
    omega3G: 0.01,
    cholesterolMg: 0,
    waterG: 1.6,
    antioxidantPct: 16,
    glycemicIndex: 82,
    micronutrients: emptyMicro({
      folateMcg: 6,
      calciumMg: 3,
      ironMg: 0.4,
      magnesiumMg: 35,
      potassiumMg: 78,
      zincMg: 0.8,
      sodiumMg: 78,
    }),
  },
  'protein-bar': {
    illustrationKey: 'protein_bar',
    sugarG: 3.5,
    saturatedFatG: 2.8,
    monounsaturatedFatG: 2.4,
    polyunsaturatedFatG: 1.3,
    omega3G: 0.05,
    cholesterolMg: 10,
    waterG: 4.5,
    antioxidantPct: 24,
    glycemicIndex: 35,
    micronutrients: emptyMicro({
      vitaminCMg: 4,
      vitaminEMg: 1.5,
      vitaminB12Mcg: 0.6,
      folateMcg: 22,
      calciumMg: 150,
      ironMg: 1.8,
      magnesiumMg: 48,
      potassiumMg: 185,
      zincMg: 1.4,
      sodiumMg: 195,
    }),
  },
  'black-coffee': {
    illustrationKey: 'coffee',
    sugarG: 0,
    saturatedFatG: 0,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0,
    omega3G: 0,
    cholesterolMg: 0,
    waterG: 248,
    antioxidantPct: 89,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      folateMcg: 5,
      calciumMg: 5,
      magnesiumMg: 8,
      potassiumMg: 122,
      sodiumMg: 5,
    }),
  },
  'matcha-green-tea': {
    illustrationKey: 'matcha',
    sugarG: 0,
    saturatedFatG: 0,
    monounsaturatedFatG: 0,
    polyunsaturatedFatG: 0,
    omega3G: 0,
    cholesterolMg: 0,
    waterG: 247,
    antioxidantPct: 98,
    glycemicIndex: 0,
    micronutrients: emptyMicro({
      vitaminAMcg: 68,
      vitaminCMg: 4.2,
      vitaminEMg: 0.4,
      folateMcg: 12,
      calciumMg: 8,
      ironMg: 0.3,
      magnesiumMg: 14,
      potassiumMg: 92,
      sodiumMg: 2,
    }),
  },
  'orange-juice': {
    illustrationKey: 'orange_juice',
    sugarG: 20.8,
    saturatedFatG: 0.1,
    monounsaturatedFatG: 0.1,
    polyunsaturatedFatG: 0.1,
    omega3G: 0.02,
    cholesterolMg: 0,
    waterG: 221,
    antioxidantPct: 82,
    glycemicIndex: 50,
    micronutrients: emptyMicro({
      vitaminAMcg: 25,
      vitaminCMg: 124,
      vitaminEMg: 0.1,
      folateMcg: 74,
      calciumMg: 27,
      ironMg: 0.5,
      magnesiumMg: 27,
      potassiumMg: 496,
      zincMg: 0.1,
      sodiumMg: 2,
    }),
  },
};

export const FOOD_DETAIL_PROFILES: Record<string, FoodDetailSeed> = {
  ...BASE_FOOD_DETAIL_PROFILES,
  ...EXTRA_FOOD_DETAIL_PROFILES,
  ...FITIA_FOOD_DETAIL_PROFILES,
};

const round1 = (n: number) => Math.max(0, Math.round(n * 10) / 10);
const round2 = (n: number) => Math.max(0, Math.round(n * 100) / 100);

export function computeGramsFromUnit(quantity: number, unit: FoodUnit, baseGrams: number): number {
  const q = Math.max(0, Number(quantity) || 0);
  if (unit === 'g' || unit === 'ml') return q;
  if (unit === 'oz') return q * 28.3495;
  return q * Math.max(1, baseGrams);
}

export function computeQuantityFromGrams(grams: number, unit: FoodUnit, baseGrams: number): number {
  const g = Math.max(0, Number(grams) || 0);
  if (unit === 'g' || unit === 'ml') return Math.round(g * 10) / 10;
  if (unit === 'oz') return Math.round((g / 28.3495) * 100) / 100;
  return Math.round((g / Math.max(1, baseGrams)) * 100) / 100;
}

export function inferFoodCategoryFromName(name: string, fallback = 'dishes'): FoodCategory | 'custom' {
  const n = name.toLowerCase();
  if (/\b(water|agua|eau|coffee|caf[eé]|tea|t[eé]|matcha|juice|jugo|suco|smoothie|batido|mate|jamaica|hibisc)\b/.test(n)) return 'drinks';
  if (/\b(tacos?|ceviche|sushi|paella|guacamole|hummus|bowl|burrito|curry|chilaquil|pozole|ranchero|tortilla espa|gazpacho|pulpo|lomo saltado|causa|reina pepiada|pabell[oó]n|empanada|feijoada|moqueca|a[cç]a[ií]|risotto|caprese|lasa[nñ]a|lasagna|ratatouille|quiche|schnitzel|shakshuka|falafel|shawarma|gyros|tabul[eé]|tabbouleh|poke|ramen|miso|bibimbap|pad thai|pho|tikka|masala|dumpling|gyoza|taj[ií]n|tagine|pancake|hotcake)\b/.test(n)) return 'dishes';
  if (/\b(pollo|chicken|frango|poulet|salmon|salm[oó]n|tuna|at[uú]n|cod|bacalao|merluza|sardina|sardine|tilapia|lamb|cordero|beef|res|carne|ternera|steak|pork|cerdo|shrimp|camar[oó]n|gamba|turkey|pavo|tofu|tempeh|egg|huevo|clara|whey|prote[ií]n)\b/.test(n)) return 'protein';
  if (/\b(yogur|skyr|kefir|k[eé]fir|milk|leche|leite|lait|cheese|queso|queijo|mozzarella|cottage|feta|parmesan|parmigiano)\b/.test(n)) return 'dairy';
  if (/\b(blueberr|ar[aá]ndano|strawberr|fresa|frutilla|banana|pl[aá]tano|apple|manzana|mango|orange|naranja|papaya|berry|frambuesa|raspberr|kiwi|uva|watermelon|sand[ií]a|melon|pi[nñ]a|abacaxi|pineapple|granada|pomegranate)\b/.test(n)) return 'fruit';
  if (/\b(broccoli|br[oó]coli|spinach|espinaca|kale|col rizada|salad|ensalada|asparagus|esp[aá]rrago|pepper|pimiento|lettuce|lechuga|tomato|tomate|jitomate|cucumber|pepino|zucchini|calabac[ií]n|abobrinha|carrot|zanahoria|cenoura|beet|betabel|remolacha|beterraba|mushroom|champi[nñ][oó]n|seta|funghi|nopal)\b/.test(n)) return 'vegetable';
  if (/\b(avocado|aguacate|palta|olive oil|aceite|almond|almendra|peanut|cacahuate|man[ií]|walnut|nuez|pistach|pepita|pumpkin seed|tahini|tahine|chia|ch[ií]a|flax|linaza|linha[cç]a|butter|mantequilla)\b/.test(n)) return 'fats';
  if (/\b(bean|frijol|poroto|feij[aã]o|lentil|lenteja|chickpea|garbanzo|edamame|pea|arveja|guisante|ch[ií]charo)\b/.test(n)) return 'legumes';
  if (/\b(oat|avena|rice|arroz|basmati|quinoa|quinua|couscous|cusc[uú]s|buckwheat|sarraceno|yuca|mandioca|cassava|bread|pan|p[aã]o|sourdough|masa madre|toast|tostada|tortilla|arepa|potato|papa|patata|camote|boniato|pasta|macarr[oó]n|plantain|cereal)\b/.test(n)) return 'carbs';
  if (/\b(chocolate|cake|tortita|bar|barra|cookie|galleta|snack)\b/.test(n)) return 'snacks';
  return (fallback as FoodCategory | 'custom') || 'custom';
}

export function inferFoodIllustrationKey(name: string, category?: string, explicitKey?: string): string {
  if (explicitKey) return explicitKey;
  const n = name.toLowerCase();
  // Specific prepared dishes & international meals (highest priority so chicken tacos -> tacos, salmon poke -> poke_bowl)
  if (/\b(ramen|pho|ph[oở]|pad thai|noodle)\b/.test(n)) return 'ramen_pho';
  if (/\b(poke|bibimbap|lomo saltado|pabell[oó]n|gyros|shawarma)\b/.test(n)) return 'poke_bowl';
  if (/\b(curry|tikka|masala|taj[ií]n|tagine)\b/.test(n)) return 'curry';
  if (/\b(pozole|gazpacho|gaspacho|miso|missoshiru|feijoada|moqueca|sopa|soup|caldo)\b/.test(n)) return 'soup_stew';
  if (/\b(shakshuka|huevos rancheros)\b/.test(n)) return 'shakshuka';
  if (/\b(falafel)\b/.test(n)) return 'falafel';
  if (/\b(empanada|dumpling|gyoza|guioza|ravioli)\b/.test(n)) return 'empanada_dumpling';
  if (/\b(risotto|risoto)\b/.test(n)) return 'risotto';
  if (/\b(lasagna|lasagnes|lasa[nñ]a|lasanha)\b/.test(n)) return 'lasagna';
  if (/\b(ratatouille)\b/.test(n)) return 'ratatouille';
  if (/\b(tabul[eé]|tabbouleh)\b/.test(n)) return 'tabbouleh';
  if (/\b(a[cç]a[ií])\b/.test(n)) return 'acai_bowl';
  if (/\b(pancake|hotcake|panqueca)\b/.test(n)) return 'pancakes';
  if (/\b(tortilla espa|quiche)\b/.test(n)) return 'tortilla_espanola';
  if (/\b(chilaquil|tacos?)\b/.test(n)) return 'tacos';
  if (/\b(ceviche|pulpo|causa)\b/.test(n)) return 'ceviche';
  if (/\b(paella)\b/.test(n)) return 'paella';
  if (/\b(sushi|maki|roll)\b/.test(n)) return 'sushi';
  if (/\b(guacamole)\b/.test(n)) return 'guacamole';
  if (/\b(hummus|homus|houmous)\b/.test(n)) return 'hummus';

  // Drinks
  if (/\b(agua de coco|coconut water|eau de coco)\b/.test(n)) return 'coconut_water';
  if (/\b(yerba mate|chimarr[aã]o|\bmate\b)\b/.test(n)) return 'yerba_mate';
  if (/\b(jamaica|hibisc|bissap|karkad)\b/.test(n)) return 'tea_hibiscus';
  if (/\b(orange juice|jugo de naranja|suco de laranja|jus d|orangensaft|spremuta)\b/.test(n)) return 'orange_juice';
  if (/\b(matcha|green tea|t[eé] verde|ch[aá] verde|th[eé] vert|gr[uü]ner tee|t[eè] verde)\b/.test(n)) return 'matcha';
  if (/\b(coffee|caf[eé]|kaffee|caff[eè])\b/.test(n)) return 'coffee';
  if (/\b(water|agua|eau)\b/.test(n) && !/aguacate/.test(n)) return 'water';

  // Proteins
  if (/\b(sardina|sardine)\b/.test(n)) return 'sardines';
  if (/\b(bacalao|merluza|cod|hake|tilapia|cabillaud|merluzzo|pescado blanco)\b/.test(n)) return 'fish_white';
  if (/\b(lamb|cordero|cordeiro|agneau|lamm|agnello)\b/.test(n)) return 'lamb';
  if (/\b(salmon|salm[oó]n|salm[aã]o|saumon|lachs)\b/.test(n)) return 'salmon';
  if (/\b(tuna|at[uú]n|atum|thon|thunfisch|tonno)\b/.test(n)) return 'tuna';
  if (/\b(chicken|pollo|frango|poulet|h[aä]hnchen|schnitzel)\b/.test(n)) return 'chicken';
  if (/\b(turkey|pavo|peru|dinde|puten|tacchino)\b/.test(n)) return 'turkey';
  if (/\b(egg white|clara|blancs d|albumi|eiwei)\b/.test(n)) return 'egg_whites';
  if (/\b(egg|huevo|huevos|ovo|oeuf|uova)\b/.test(n)) return 'egg';
  if (/\b(beef|res|ternera|carne|bovina|boeuf|rind|manzo|steak|bife)\b/.test(n)) return 'beef';
  if (/\b(pork|cerdo|su[ií]no|porc|schwein|maiale)\b/.test(n)) return 'pork';
  if (/\b(shrimp|prawn|camar[oó]n|gamba|crevette|garnele|gamber)\b/.test(n)) return 'shrimp';
  if (/\b(tofu|tempeh)\b/.test(n)) return 'tofu';
  if (/\b(whey|isolate|shake)\b/.test(n) || (/prote[ií]n/.test(n) && /scoop|batido|dose|misurino/.test(n))) return 'whey';

  // Dairy
  if (/\b(skyr|kefir|k[eé]fir)\b/.test(n)) return 'fermented_dairy';
  if (/\b(greek yogurt|yogur|iogurte|yaourt|joghurt)\b/.test(n)) return 'yogurt';
  if (/\b(cottage|fiocchi|frischk[aä]se)\b/.test(n)) return 'cottage_cheese';
  if (/\b(cheese|queso|queijo|fromage|mozzarella|panela|feta|parmesan|parmigiano)\b/.test(n)) return 'cheese';
  if (/\b(almond milk|almendras|am[eê]ndoas|amande|mandel)\b/.test(n) && /\b(milk|bebida|leite|lait|milch|bevanda)\b/.test(n)) return 'almond_milk';
  if (/\b(milk|leche|leite|lait|milch|latte)\b/.test(n)) return 'milk';

  // Carbs & Grains
  if (/\b(oat|avena|aveia|avoine|hafer|porridge)\b/.test(n)) return 'oats';
  if (/\b(quinoa|quinua|couscous|cusc[uú]s|buckwheat|sarraceno)\b/.test(n)) return 'quinoa';
  if (/\b(brown rice|arroz integral|riz complet|vollkornreis|riso integrale)\b/.test(n)) return 'brown_rice';
  if (/\b(rice cake|tortita de arroz|biscoito de arroz|galette|reiswaffel)\b/.test(n)) return 'rice_cakes';
  if (/\b(rice|arroz|basmati|riz|reis|riso)\b/.test(n)) return 'white_rice';
  if (/\b(toast|bread|pan|p[aã]o|pain|brot|pane|sourdough|masa madre)\b/.test(n)) return 'bread';
  if (/\b(tortilla)\b/.test(n)) return 'tortilla';
  if (/\b(arepa)\b/.test(n)) return 'arepa';
  if (/\b(sweet potato|camote|boniato|batata.?doce|patate douce|s[uü][sß]kartoffel)\b/.test(n)) return 'sweet_potato';
  if (/\b(potato|papa|patata|batata|pomme de terre|kartoffel|yuca|mandioca|cassava)\b/.test(n)) return 'potato';
  if (/\b(pasta|macarr[oó]n|p[aâ]tes|nudeln)\b/.test(n)) return 'pasta';
  if (/\b(plantain|pl[aá]tano macho|banana-da-terra|platano)\b/.test(n)) return 'plantain';

  // Legumes
  if (/\b(bean|frijol|poroto|feij[aã]o|haricot|bohnen|fagioli|alubia)\b/.test(n)) return 'black_beans';
  if (/\b(lentil|lenteja|lentilha|lentille|linsen|lenticchie)\b/.test(n)) return 'lentils';
  if (/\b(chickpea|garbanzo|gr[aã]o-de-bico|pois chiche|kichererbse|ceci)\b/.test(n)) return 'chickpeas';
  if (/\b(edamame|pea|guisante|ch[ií]charo|arveja|ervilha)\b/.test(n)) return 'edamame';

  // Fats & Seeds
  if (/\b(avocado|aguacate|palta|abacate|avocat)\b/.test(n)) return 'avocado';
  if (/\b(olive oil|aceite de oliva|azeite|huile d|oliven[oö]l|olio)\b/.test(n)) return 'olive_oil';
  if (/\b(pepita|pumpkin seed|calabaza|pistach|flax|linaza|linha[cç]a)\b/.test(n)) return 'nuts_seeds';
  if (/\b(almond|almendra|am[eê]ndoa|amande|mandel|mandorle)\b/.test(n)) return 'almonds';
  if (/\b(peanut|cacahuate|man[ií]|amendoim|cacahu[eè]te|erdnuss|arachidi|tahini|tahine)\b/.test(n)) return 'peanut_butter';
  if (/\b(chia|ch[ií]a)\b/.test(n)) return 'chia';
  if (/\b(walnut|nuez|nozes|noix|waln[uü]ss|noci)\b/.test(n)) return 'walnuts';

  // Fruits
  if (/\b(granada|pomegranate|rom[aã])\b/.test(n)) return 'pomegranate';
  if (/\b(raspberr|frambuesa|framboesa|berry|frutos rojos)\b/.test(n)) return 'berries_mix';
  if (/\b(kiwi|pineapple|pi[nñ]a|abacaxi|anan[aá]|watermelon|sand[ií]a|melancia|anguria)\b/.test(n)) return 'pineapple_melon';
  if (/\b(banana|banano|pl[aá]tano)\b/.test(n)) return 'banana';
  if (/\b(apple|manzana|ma[cç][aã]|pomme|apfel|mela)\b/.test(n)) return 'apple';
  if (/\b(blueberr|ar[aá]ndano|mirtil|myrtille|heidelbeer)\b/.test(n)) return 'blueberries';
  if (/\b(strawberr|fresa|frutilla|morango|fraise|erdbeer|fragol)\b/.test(n)) return 'strawberries';
  if (/\b(mango|manga|mangue)\b/.test(n)) return 'mango';
  if (/\b(orange|naranja|laranja|arancia)\b/.test(n)) return 'orange';
  if (/\b(papaya|lechosa|mam[aã]o|papaye)\b/.test(n)) return 'papaya';

  // Vegetables
  if (/\b(kale|col rizada|nopal|zucchini|calabac[ií]n|abobrinha|courgette)\b/.test(n)) return 'kale_greens';
  if (/\b(carrot|zanahoria|cenoura|beet|betabel|remolacha|beterraba)\b/.test(n)) return 'carrot_beets';
  if (/\b(mushroom|champi[nñ][oó]n|seta|hongo|cogumelo|funghi)\b/.test(n)) return 'mushroom';
  if (/\b(tomato|tomate|jitomate|pomodor)\b/.test(n)) return 'tomato';
  if (/\b(broccoli|br[oó]coli|brokkoli)\b/.test(n)) return 'broccoli';
  if (/\b(spinach|espinaca|espinafre|[eé]pinard|spinat|spinaci)\b/.test(n)) return 'spinach';
  if (/\b(salad|ensalada|salada|salade|salat|insalata)\b/.test(n)) return 'salad';
  if (/\b(asparagus|esp[aá]rrago|aspargo|asperge|spargel|asparagi)\b/.test(n)) return 'asparagus';
  if (/\b(pepper|pimiento|piment[oõ]|poivron|paprika|peperon)\b/.test(n)) return 'peppers';

  // New Fitia dish / drink / fruit / staple keywords
  if (/\b(smoothie|licuado|batido|vitamina|jugo verde|zumo verde|suco verde)\b/.test(n)) return 'smoothie_drink';
  if (/\b(sandwich|sanduche|mollete|avocado toast|burrito|hamburger|burger)\b/.test(n)) return 'sandwich_burger';
  if (/\b(miel|honey|mel|mermelada|jam|geleia|confiture)\b/.test(n)) return 'honey_jam';
  if (/\b(elote|choclo|ma[ií]z|milho|polenta|popcorn|palomitas)\b/.test(n)) return 'corn_maize';
  if (/\b(pera|pear|poire|birne|uva|grape|raisin|pasas|ciruela|plum|higo|fig|d[aá]til|date)\b/.test(n)) return 'grapes_pear';

  // Snacks
  if (/\b(chocolate|cacao|cacau|cioccolato|schokolade)\b/.test(n)) return 'dark_chocolate';
  if (/\b(bar|barra|barre|riegel|barretta)\b/.test(n)) return 'protein_bar';

  const cat = category || inferFoodCategoryFromName(name);
  switch (cat) {
    case 'protein': return 'chicken';
    case 'dairy': return 'yogurt';
    case 'carbs': return 'oats';
    case 'fruit': return 'apple';
    case 'vegetable': return 'broccoli';
    case 'fats': return 'avocado';
    case 'legumes': return 'black_beans';
    case 'drinks': return 'coffee';
    case 'snacks': return 'protein_bar';
    case 'dishes': return 'paella';
    default: return 'salad';
  }
}

export function inferNutritionDetail(input: {
  foodName: string;
  category?: string;
  baseGrams?: number;
  servingLabel?: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  waterMl?: number;
  foodId?: string;
}): NutritionDetail {
  const cat = input.category || inferFoodCategoryFromName(input.foodName);
  const baseGrams = Math.max(1, input.baseGrams || parseGramsFromLabel(input.servingLabel || input.foodName) || 100);
  const ilKey = inferFoodIllustrationKey(input.foodName, cat);

  const seed = input.foodId ? FOOD_DETAIL_PROFILES[input.foodId] : undefined;
  if (input.foodId && seed) {
    return {
      foodId: input.foodId,
      category: cat,
      illustrationKey: seed.illustrationKey,
      baseGrams,
      loggedGrams: baseGrams,
      quantity: baseGrams,
      unit: cat === 'drinks' || input.servingLabel?.includes('ml') ? 'ml' : 'g',
      servingLabel: input.servingLabel,
      sugarG: seed.sugarG,
      complexCarbsG: round1(Math.max(0, input.carbsG - input.fiberG - seed.sugarG)),
      saturatedFatG: seed.saturatedFatG,
      monounsaturatedFatG: seed.monounsaturatedFatG,
      polyunsaturatedFatG: seed.polyunsaturatedFatG,
      omega3G: seed.omega3G,
      cholesterolMg: seed.cholesterolMg,
      waterG: seed.waterG,
      antioxidantPct: seed.antioxidantPct,
      glycemicIndex: seed.glycemicIndex,
      micronutrients: { ...seed.micronutrients },
    };
  }

  // Category-aware heuristic baseline for custom / recipe / legacy entries
  const isWaterOnly = input.calories === 0 && (input.waterMl ?? 0) > 0;
  if (isWaterOnly) {
    return {
      category: 'drinks',
      illustrationKey: 'water',
      baseGrams: input.waterMl || 250,
      loggedGrams: input.waterMl || 250,
      quantity: input.waterMl || 250,
      unit: 'ml',
      servingLabel: `${input.waterMl || 250}ml`,
      sugarG: 0,
      complexCarbsG: 0,
      saturatedFatG: 0,
      monounsaturatedFatG: 0,
      polyunsaturatedFatG: 0,
      omega3G: 0,
      cholesterolMg: 0,
      waterG: input.waterMl || 250,
      antioxidantPct: 0,
      glycemicIndex: 0,
      micronutrients: emptyMicro({ calciumMg: 12, magnesiumMg: 5 }),
    };
  }

  const sugarRatio =
    cat === 'fruit' ? 0.72
      : cat === 'dairy' ? 0.85
        : cat === 'drinks' ? 0.85
          : cat === 'snacks' ? 0.42
            : cat === 'vegetable' ? 0.35
              : 0.08;
  const sugarG = round1(Math.min(Math.max(0, input.carbsG - input.fiberG), input.carbsG * sugarRatio));
  const complexCarbsG = round1(Math.max(0, input.carbsG - input.fiberG - sugarG));

  const satRatio =
    cat === 'dairy' ? 0.62
      : cat === 'protein' ? 0.31
        : cat === 'fats' ? 0.14
          : cat === 'snacks' ? 0.42
            : 0.22;
  const saturatedFatG = round1(input.fatG * satRatio);
  const monounsaturatedFatG = round1(Math.max(0, (input.fatG - saturatedFatG) * (cat === 'fats' ? 0.68 : 0.58)));
  const polyunsaturatedFatG = round1(Math.max(0, input.fatG - saturatedFatG - monounsaturatedFatG));
  const omega3G = round1(polyunsaturatedFatG * (cat === 'protein' || cat === 'fats' ? 0.25 : 0.1));

  const waterPct =
    cat === 'drinks' ? 0.92
      : cat === 'vegetable' ? 0.89
        : cat === 'fruit' ? 0.84
          : cat === 'dairy' ? 0.78
            : cat === 'dishes' ? 0.62
              : cat === 'protein' ? 0.64
                : cat === 'legumes' ? 0.66
                  : cat === 'carbs' ? 0.52
                    : cat === 'snacks' ? 0.14
                      : 0.25;
  const waterG = round1(baseGrams * waterPct);

  const antioxidantPct =
    cat === 'vegetable' ? 86
      : cat === 'fruit' ? 80
        : cat === 'legumes' ? 72
          : cat === 'fats' ? 76
            : cat === 'drinks' ? 68
              : cat === 'dishes' ? 52
                : cat === 'carbs' ? 36
                  : cat === 'snacks' ? 28
                    : 18;

  const scale = baseGrams / 100;
  const micro: MicronutrientProfile =
    cat === 'vegetable'
      ? emptyMicro({ vitaminAMcg: 180 * scale, vitaminCMg: 42 * scale, vitaminEMg: 1.5 * scale, folateMcg: 110 * scale, calciumMg: 48 * scale, ironMg: 1.2 * scale, magnesiumMg: 34 * scale, potassiumMg: 340 * scale, zincMg: 0.4 * scale, sodiumMg: 35 * scale })
      : cat === 'fruit'
        ? emptyMicro({ vitaminAMcg: 25 * scale, vitaminCMg: 44 * scale, vitaminEMg: 0.4 * scale, folateMcg: 22 * scale, calciumMg: 16 * scale, ironMg: 0.3 * scale, magnesiumMg: 14 * scale, potassiumMg: 220 * scale, zincMg: 0.1 * scale, sodiumMg: 3 * scale })
        : cat === 'protein'
          ? emptyMicro({ vitaminAMcg: 24 * scale, vitaminDMcg: 1.6 * scale, vitaminEMg: 0.6 * scale, vitaminB12Mcg: 1.5 * scale, folateMcg: 10 * scale, calciumMg: 22 * scale, ironMg: 1.4 * scale, magnesiumMg: 28 * scale, potassiumMg: 290 * scale, zincMg: 2.1 * scale, sodiumMg: 95 * scale })
          : cat === 'dairy'
            ? emptyMicro({ vitaminAMcg: 48 * scale, vitaminDMcg: 0.8 * scale, vitaminB12Mcg: 0.7 * scale, folateMcg: 8 * scale, calciumMg: 155 * scale, ironMg: 0.15 * scale, magnesiumMg: 14 * scale, potassiumMg: 135 * scale, zincMg: 0.7 * scale, sodiumMg: 110 * scale })
            : cat === 'legumes'
              ? emptyMicro({ folateMcg: 155 * scale, calciumMg: 38 * scale, ironMg: 2.6 * scale, magnesiumMg: 54 * scale, potassiumMg: 330 * scale, zincMg: 1.2 * scale, sodiumMg: 12 * scale })
              : cat === 'fats'
                ? emptyMicro({ vitaminEMg: 3.4 * scale, folateMcg: 32 * scale, calciumMg: 42 * scale, ironMg: 1.0 * scale, magnesiumMg: 68 * scale, potassiumMg: 230 * scale, zincMg: 1.1 * scale, sodiumMg: 10 * scale })
                : emptyMicro({ vitaminAMcg: 28 * scale, vitaminCMg: 8 * scale, vitaminEMg: 0.5 * scale, vitaminB12Mcg: 0.3 * scale, folateMcg: 28 * scale, calciumMg: 34 * scale, ironMg: 1.3 * scale, magnesiumMg: 32 * scale, potassiumMg: 210 * scale, zincMg: 0.8 * scale, sodiumMg: 145 * scale });

  return {
    category: cat,
    illustrationKey: ilKey,
    baseGrams,
    loggedGrams: baseGrams,
    quantity: baseGrams,
    unit: cat === 'drinks' ? 'ml' : 'g',
    servingLabel: input.servingLabel || `${baseGrams}g`,
    sugarG,
    complexCarbsG,
    saturatedFatG,
    monounsaturatedFatG,
    polyunsaturatedFatG,
    omega3G,
    cholesterolMg: cat === 'protein' || cat === 'dairy' || cat === 'dishes' ? Math.round(input.proteinG * 2.1) : 0,
    waterG,
    antioxidantPct,
    micronutrients: {
      vitaminAMcg: round1(micro.vitaminAMcg),
      vitaminCMg: round1(micro.vitaminCMg),
      vitaminDMcg: round1(micro.vitaminDMcg),
      vitaminEMg: round1(micro.vitaminEMg),
      vitaminB12Mcg: round2(micro.vitaminB12Mcg),
      folateMcg: round1(micro.folateMcg),
      calciumMg: Math.round(micro.calciumMg),
      ironMg: round1(micro.ironMg),
      magnesiumMg: Math.round(micro.magnesiumMg),
      potassiumMg: Math.round(micro.potassiumMg),
      zincMg: round1(micro.zincMg),
      sodiumMg: Math.round(micro.sodiumMg),
    },
  };
}

export function parseGramsFromLabel(label: string): number | null {
  const match = label.match(/(\d+(?:\.\d+)?)\s*(g|gr|gramos|grams|ml|oz)\b/i);
  if (!match?.[1] || !match[2]) return null;
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  const unit = match[2].toLowerCase();
  if (unit === 'oz') return Math.round(num * 28.3495);
  return Math.round(num);
}

export function getFoodDetailForMultilingual(food: MultilingualFoodItem): NutritionDetail {
  return inferNutritionDetail({
    foodId: food.id,
    foodName: food.names.en,
    category: food.category,
    baseGrams: food.servingGrams,
    servingLabel: food.servingLabel,
    calories: food.calories,
    proteinG: food.proteinG,
    carbsG: food.carbsG,
    fatG: food.fatG,
    fiberG: food.fiberG,
  });
}

export function getFoodDetailForCustomFood(food: CustomFoodItem): NutritionDetail {
  if (food.nutritionDetail) return food.nutritionDetail;
  return inferNutritionDetail({
    foodName: food.name,
    category: food.category === 'custom' ? inferFoodCategoryFromName(food.name) : food.category,
    baseGrams: parseGramsFromLabel(food.servingSize) || 100,
    servingLabel: food.servingSize,
    calories: food.calories,
    proteinG: food.proteinG,
    carbsG: food.carbsG,
    fatG: food.fatG,
    fiberG: food.fiberG,
  });
}

export function getEntryNutritionDetail(entry: NutritionEntryItem): NutritionDetail {
  if (entry.nutritionDetail) return entry.nutritionDetail;
  return inferNutritionDetail({
    foodName: entry.foodName,
    calories: entry.calories,
    proteinG: entry.proteinG,
    carbsG: entry.carbsG,
    fatG: entry.fatG,
    fiberG: entry.fiberG,
    waterMl: entry.waterMl,
  });
}

export function scaleNutritionSnapshot(
  base: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
    detail: NutritionDetail;
  },
  quantity: number,
  unit: FoodUnit
): {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  detail: NutritionDetail;
  formattedPortion: string;
} {
  const baseGrams = Math.max(1, base.detail.baseGrams || 100);
  const loggedGrams = Math.max(0, computeGramsFromUnit(quantity, unit, baseGrams));
  const factor = loggedGrams / baseGrams;

  const m = base.detail.micronutrients;
  const scaledDetail: NutritionDetail = {
    ...base.detail,
    loggedGrams: Math.round(loggedGrams * 10) / 10,
    quantity: Math.round(quantity * 100) / 100,
    unit,
    sugarG: round1(base.detail.sugarG * factor),
    complexCarbsG: round1(base.detail.complexCarbsG * factor),
    saturatedFatG: round1(base.detail.saturatedFatG * factor),
    monounsaturatedFatG: round1(base.detail.monounsaturatedFatG * factor),
    polyunsaturatedFatG: round1(base.detail.polyunsaturatedFatG * factor),
    omega3G: round2(base.detail.omega3G * factor),
    cholesterolMg: Math.round(base.detail.cholesterolMg * factor),
    waterG: round1(base.detail.waterG * factor),
    antioxidantPct: base.detail.antioxidantPct,
    micronutrients: {
      vitaminAMcg: round1(m.vitaminAMcg * factor),
      vitaminCMg: round1(m.vitaminCMg * factor),
      vitaminDMcg: round1(m.vitaminDMcg * factor),
      vitaminEMg: round1(m.vitaminEMg * factor),
      vitaminB12Mcg: round2(m.vitaminB12Mcg * factor),
      folateMcg: round1(m.folateMcg * factor),
      calciumMg: Math.round(m.calciumMg * factor),
      ironMg: round1(m.ironMg * factor),
      magnesiumMg: Math.round(m.magnesiumMg * factor),
      potassiumMg: Math.round(m.potassiumMg * factor),
      zincMg: round1(m.zincMg * factor),
      sodiumMg: Math.round(m.sodiumMg * factor),
    },
  };

  const formattedPortion =
    unit === 'serving'
      ? `${Math.round(quantity * 100) / 100}× (${Math.round(loggedGrams)}g)`
      : `${Math.round(quantity * 10) / 10}${unit}`;

  return {
    calories: Math.max(0, Math.round(base.calories * factor)),
    proteinG: round1(base.proteinG * factor),
    carbsG: round1(base.carbsG * factor),
    fatG: round1(base.fatG * factor),
    fiberG: round1(base.fiberG * factor),
    detail: scaledDetail,
    formattedPortion,
  };
}

export interface DailyNutritionAggregate {
  sugarG: number;
  complexCarbsG: number;
  saturatedFatG: number;
  monounsaturatedFatG: number;
  polyunsaturatedFatG: number;
  omega3G: number;
  cholesterolMg: number;
  foodWaterG: number;
  avgAntioxidantPct: number;
  micronutrients: MicronutrientProfile;
}

export function aggregateDailyNutrition(foodEntries: NutritionEntryItem[]): DailyNutritionAggregate {
  const accMicro: MicronutrientProfile = {
    vitaminAMcg: 0,
    vitaminCMg: 0,
    vitaminDMcg: 0,
    vitaminEMg: 0,
    vitaminB12Mcg: 0,
    folateMcg: 0,
    calciumMg: 0,
    ironMg: 0,
    magnesiumMg: 0,
    potassiumMg: 0,
    zincMg: 0,
    sodiumMg: 0,
  };

  let sugarG = 0;
  let complexCarbsG = 0;
  let saturatedFatG = 0;
  let monounsaturatedFatG = 0;
  let polyunsaturatedFatG = 0;
  let omega3G = 0;
  let cholesterolMg = 0;
  let foodWaterG = 0;
  let antiWeightedSum = 0;
  let antiWeightTotal = 0;

  for (const entry of foodEntries) {
    const d = getEntryNutritionDetail(entry);
    sugarG += d.sugarG;
    complexCarbsG += d.complexCarbsG;
    saturatedFatG += d.saturatedFatG;
    monounsaturatedFatG += d.monounsaturatedFatG;
    polyunsaturatedFatG += d.polyunsaturatedFatG;
    omega3G += d.omega3G;
    cholesterolMg += d.cholesterolMg;
    foodWaterG += d.waterG;

    const weight = Math.max(25, entry.calories + d.loggedGrams * 0.25);
    antiWeightedSum += d.antioxidantPct * weight;
    antiWeightTotal += weight;

    accMicro.vitaminAMcg += d.micronutrients.vitaminAMcg;
    accMicro.vitaminCMg += d.micronutrients.vitaminCMg;
    accMicro.vitaminDMcg += d.micronutrients.vitaminDMcg;
    accMicro.vitaminEMg += d.micronutrients.vitaminEMg;
    accMicro.vitaminB12Mcg += d.micronutrients.vitaminB12Mcg;
    accMicro.folateMcg += d.micronutrients.folateMcg;
    accMicro.calciumMg += d.micronutrients.calciumMg;
    accMicro.ironMg += d.micronutrients.ironMg;
    accMicro.magnesiumMg += d.micronutrients.magnesiumMg;
    accMicro.potassiumMg += d.micronutrients.potassiumMg;
    accMicro.zincMg += d.micronutrients.zincMg;
    accMicro.sodiumMg += d.micronutrients.sodiumMg;
  }

  return {
    sugarG: round1(sugarG),
    complexCarbsG: round1(complexCarbsG),
    saturatedFatG: round1(saturatedFatG),
    monounsaturatedFatG: round1(monounsaturatedFatG),
    polyunsaturatedFatG: round1(polyunsaturatedFatG),
    omega3G: round2(omega3G),
    cholesterolMg: Math.round(cholesterolMg),
    foodWaterG: Math.round(foodWaterG),
    avgAntioxidantPct: antiWeightTotal > 0 ? Math.round(antiWeightedSum / antiWeightTotal) : 0,
    micronutrients: {
      vitaminAMcg: round1(accMicro.vitaminAMcg),
      vitaminCMg: round1(accMicro.vitaminCMg),
      vitaminDMcg: round1(accMicro.vitaminDMcg),
      vitaminEMg: round1(accMicro.vitaminEMg),
      vitaminB12Mcg: round2(accMicro.vitaminB12Mcg),
      folateMcg: round1(accMicro.folateMcg),
      calciumMg: Math.round(accMicro.calciumMg),
      ironMg: round1(accMicro.ironMg),
      magnesiumMg: Math.round(accMicro.magnesiumMg),
      potassiumMg: Math.round(accMicro.potassiumMg),
      zincMg: round1(accMicro.zincMg),
      sodiumMg: Math.round(accMicro.sodiumMg),
    },
  };
}

export interface PresetPortionOption {
  labelKey: 'g100' | 'serving' | 'tbsp' | 'cup' | 'oz1';
  quantity: number;
  unit: FoodUnit;
}

export function getPresetPortions(category?: string, baseGrams = 100): PresetPortionOption[] {
  const isLiquid = category === 'drinks' || category === 'dairy';
  if (category === 'fats') {
    return [
      { labelKey: 'serving', quantity: 1, unit: 'serving' },
      { labelKey: 'tbsp', quantity: 14, unit: 'g' },
      { labelKey: 'oz1', quantity: 1, unit: 'oz' },
      { labelKey: 'g100', quantity: 100, unit: 'g' },
    ];
  }
  if (isLiquid) {
    return [
      { labelKey: 'serving', quantity: 1, unit: 'serving' },
      { labelKey: 'cup', quantity: 240, unit: 'ml' },
      { labelKey: 'g100', quantity: 100, unit: 'ml' },
    ];
  }
  return [
    { labelKey: 'serving', quantity: 1, unit: 'serving' },
    { labelKey: 'g100', quantity: 100, unit: 'g' },
    { labelKey: 'oz1', quantity: Math.max(1, Math.round((baseGrams / 28.3495) * 2) / 2), unit: 'oz' },
  ];
}

export interface DailyMacroTargets {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export type MacroBalanceProfile = 'balanced' | 'protein-dense' | 'carb-dominant' | 'fat-dense' | 'empty';

export interface MacroBreakdownResult {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  netCarbsG: number;
  proteinKcal: number;
  carbsKcal: number;
  fatKcal: number;
  macroKcalTotal: number;
  proteinPct: number;
  carbsPct: number;
  fatPct: number;
  targetProteinPct: number;
  targetCarbsPct: number;
  targetFatPct: number;
  proteinTargetSharePct: number;
  carbsTargetSharePct: number;
  fatTargetSharePct: number;
  caloriesTargetSharePct: number;
  balanceProfile: MacroBalanceProfile;
  laggingMacro: 'protein' | 'carbs' | 'fats' | null;
}

function allocatePctTriplet(a: number, b: number, c: number): [number, number, number] {
  const total = a + b + c;
  if (total <= 0) return [0, 0, 0];
  const raw: [number, number, number] = [
    (a / total) * 100,
    (b / total) * 100,
    (c / total) * 100,
  ];
  const floored: [number, number, number] = [
    Math.floor(raw[0]),
    Math.floor(raw[1]),
    Math.floor(raw[2]),
  ];
  let remainder = 100 - (floored[0] + floored[1] + floored[2]);
  const order = raw
    .map((v, i) => ({
      i: i as 0 | 1 | 2,
      frac: v - floored[i as 0 | 1 | 2],
      positive: (i === 0 ? a : i === 1 ? b : c) > 0,
    }))
    .sort((x, y) => y.frac - x.frac);
  for (const item of order) {
    if (remainder <= 0) break;
    if (item.positive) {
      floored[item.i] += 1;
      remainder -= 1;
    }
  }
  return floored;
}

export function computeMacroBreakdown(
  macros: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG?: number;
  },
  targets?: DailyMacroTargets
): MacroBreakdownResult {
  const proteinG = round1(Math.max(0, macros.proteinG || 0));
  const carbsG = round1(Math.max(0, macros.carbsG || 0));
  const fatG = round1(Math.max(0, macros.fatG || 0));
  const fiberG = round1(Math.max(0, macros.fiberG || 0));
  const netCarbsG = round1(Math.max(0, carbsG - fiberG));

  const proteinKcal = Math.round(proteinG * 4);
  const carbsKcal = Math.round(carbsG * 4);
  const fatKcal = Math.round(fatG * 9);
  const macroKcalTotal = proteinKcal + carbsKcal + fatKcal;

  const [proteinPct, carbsPct, fatPct] = allocatePctTriplet(proteinKcal, carbsKcal, fatKcal);

  const tP = targets && targets.proteinG > 0 ? targets.proteinG : 140;
  const tC = targets && targets.carbsG > 0 ? targets.carbsG : 240;
  const tF = targets && targets.fatG > 0 ? targets.fatG : 70;
  const tCal = targets && targets.calories > 0 ? targets.calories : 2200;

  const [targetProteinPct, targetCarbsPct, targetFatPct] = allocatePctTriplet(
    tP * 4,
    tC * 4,
    tF * 9
  );

  const proteinTargetSharePct = Math.round((proteinG / tP) * 100);
  const carbsTargetSharePct = Math.round((carbsG / tC) * 100);
  const fatTargetSharePct = Math.round((fatG / tF) * 100);
  const caloriesTargetSharePct = Math.round(((macros.calories || macroKcalTotal) / tCal) * 100);

  let balanceProfile: MacroBalanceProfile = 'empty';
  let laggingMacro: 'protein' | 'carbs' | 'fats' | null = null;

  if (macroKcalTotal > 0) {
    const dP = proteinPct - targetProteinPct;
    const dC = carbsPct - targetCarbsPct;
    const dF = fatPct - targetFatPct;

    if (Math.abs(dP) <= 10 && Math.abs(dC) <= 12 && Math.abs(dF) <= 10) {
      balanceProfile = 'balanced';
    } else if (dP >= dC && dP >= dF && (dP >= 10 || proteinPct >= 40)) {
      balanceProfile = 'protein-dense';
    } else if (dF >= dC && dF >= dP && (dF >= 10 || fatPct >= 42)) {
      balanceProfile = 'fat-dense';
    } else {
      balanceProfile = 'carb-dominant';
    }

    if (balanceProfile !== 'balanced') {
      const deficits = [
        { key: 'protein' as const, gap: targetProteinPct - proteinPct },
        { key: 'carbs' as const, gap: targetCarbsPct - carbsPct },
        { key: 'fats' as const, gap: targetFatPct - fatPct },
      ].sort((a, b) => b.gap - a.gap);
      const topDeficit = deficits[0];
      if (topDeficit && topDeficit.gap >= 6) {
        laggingMacro = topDeficit.key;
      }
    }
  }

  return {
    calories: Math.max(0, Math.round(macros.calories || macroKcalTotal)),
    proteinG,
    carbsG,
    fatG,
    fiberG,
    netCarbsG,
    proteinKcal,
    carbsKcal,
    fatKcal,
    macroKcalTotal,
    proteinPct,
    carbsPct,
    fatPct,
    targetProteinPct,
    targetCarbsPct,
    targetFatPct,
    proteinTargetSharePct,
    carbsTargetSharePct,
    fatTargetSharePct,
    caloriesTargetSharePct,
    balanceProfile,
    laggingMacro,
  };
}
