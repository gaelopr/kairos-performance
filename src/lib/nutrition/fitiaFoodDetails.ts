import type { MicronutrientProfile } from '../../types/domain.ts';
import type { FoodDetailSeed } from './nutritionMetrics.ts';

const micro = (partial: Partial<MicronutrientProfile>): MicronutrientProfile => ({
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

function fd(
  illustrationKey: string,
  sugarG: number,
  saturatedFatG: number,
  monounsaturatedFatG: number,
  polyunsaturatedFatG: number,
  omega3G: number,
  cholesterolMg: number,
  waterG: number,
  antioxidantPct: number,
  glycemicIndex: number,
  m: Partial<MicronutrientProfile>
): FoodDetailSeed {
  return {
    illustrationKey,
    sugarG,
    saturatedFatG,
    monounsaturatedFatG,
    polyunsaturatedFatG,
    omega3G,
    cholesterolMg,
    waterG,
    antioxidantPct,
    glycemicIndex,
    micronutrients: micro(m),
  };
}

export const FITIA_FOOD_DETAIL_PROFILES: Record<string, FoodDetailSeed> = {
  // PROTEINS
  'fitia-pollo-desmenuzado': fd('chicken', 0, 1.2, 1.7, 0.9, 0.05, 102, 78, 12, 0, {
    vitaminAMcg: 7, vitaminEMg: 0.3, vitaminB12Mcg: 0.4, folateMcg: 5, calciumMg: 18, ironMg: 1.2, magnesiumMg: 35, potassiumMg: 307, zincMg: 1.2, sodiumMg: 89,
  }),
  'fitia-alitas-pollo': fd('chicken', 0, 6.4, 9.2, 5.1, 0.14, 134, 86, 12, 0, {
    vitaminAMcg: 22, vitaminEMg: 0.5, vitaminB12Mcg: 0.6, calciumMg: 24, ironMg: 1.7, magnesiumMg: 29, potassiumMg: 276, zincMg: 2.6, sodiumMg: 124,
  }),
  'fitia-pavo-molido': fd('turkey', 0, 2.8, 3.6, 2.5, 0.08, 118, 98, 14, 0, {
    vitaminAMcg: 6, vitaminEMg: 0.3, vitaminB12Mcg: 1.4, folateMcg: 10, calciumMg: 21, ironMg: 1.9, magnesiumMg: 36, potassiumMg: 342, zincMg: 3.8, sodiumMg: 112,
  }),
  'fitia-jamon-pavo': fd('turkey', 1.1, 0.4, 0.4, 0.3, 0.02, 26, 44, 10, 0, {
    vitaminB12Mcg: 0.4, calciumMg: 8, ironMg: 0.6, magnesiumMg: 14, potassiumMg: 175, zincMg: 0.9, sodiumMg: 510,
  }),
  'fitia-jamon-serrano': fd('pork', 0.1, 2.2, 3.1, 0.7, 0.04, 42, 24, 18, 0, {
    vitaminB12Mcg: 0.6, calciumMg: 9, ironMg: 1.2, magnesiumMg: 13, potassiumMg: 210, zincMg: 1.5, sodiumMg: 940,
  }),
  'fitia-arrachera-res': fd('beef', 0, 7.6, 8.2, 0.8, 0.07, 118, 88, 16, 0, {
    vitaminEMg: 0.4, vitaminB12Mcg: 3.4, folateMcg: 12, calciumMg: 18, ironMg: 3.6, magnesiumMg: 34, potassiumMg: 465, zincMg: 7.8, sodiumMg: 98,
  }),
  'fitia-carne-molida-95': fd('beef', 0, 3.3, 3.2, 0.4, 0.05, 112, 99, 16, 0, {
    vitaminEMg: 0.3, vitaminB12Mcg: 3.8, folateMcg: 13, calciumMg: 18, ironMg: 4.0, magnesiumMg: 37, potassiumMg: 512, zincMg: 8.9, sodiumMg: 96,
  }),
  'fitia-bistec-res-plancha': fd('beef', 0, 3.9, 4.4, 0.5, 0.06, 116, 96, 16, 0, {
    vitaminEMg: 0.3, vitaminB12Mcg: 3.2, folateMcg: 14, calciumMg: 16, ironMg: 3.5, magnesiumMg: 38, potassiumMg: 498, zincMg: 7.4, sodiumMg: 92,
  }),
  'fitia-chuleta-cerdo': fd('pork', 0, 3.8, 4.9, 1.2, 0.05, 114, 94, 14, 0, {
    vitaminDMcg: 0.6, vitaminEMg: 0.4, vitaminB12Mcg: 0.9, calciumMg: 15, ironMg: 1.4, magnesiumMg: 38, potassiumMg: 540, zincMg: 3.4, sodiumMg: 86,
  }),
  'fitia-tocino-pavo': fd('turkey', 0.4, 1.6, 2.1, 1.3, 0.04, 34, 18, 10, 0, {
    vitaminB12Mcg: 0.5, calciumMg: 6, ironMg: 0.7, magnesiumMg: 11, potassiumMg: 145, zincMg: 1.2, sodiumMg: 540,
  }),
  'fitia-huevo-cocido-1': fd('egg', 0.2, 1.6, 2.0, 1.0, 0.06, 186, 37, 24, 0, {
    vitaminAMcg: 75, vitaminDMcg: 1.1, vitaminEMg: 0.5, vitaminB12Mcg: 0.56, folateMcg: 22, calciumMg: 25, ironMg: 0.6, magnesiumMg: 5, potassiumMg: 63, zincMg: 0.5, sodiumMg: 62,
  }),
  'fitia-huevos-revueltos': fd('egg', 0.8, 3.8, 4.8, 2.1, 0.12, 374, 82, 24, 0, {
    vitaminAMcg: 165, vitaminDMcg: 2.1, vitaminEMg: 1.1, vitaminB12Mcg: 0.92, folateMcg: 46, calciumMg: 68, ironMg: 1.7, magnesiumMg: 13, potassiumMg: 148, zincMg: 1.3, sodiumMg: 165,
  }),
  'fitia-salmon-ahumado': fd('salmon', 0, 0.8, 1.7, 0.9, 1.15, 20, 61, 32, 0, {
    vitaminAMcg: 22, vitaminDMcg: 14.5, vitaminEMg: 1.2, vitaminB12Mcg: 2.8, folateMcg: 12, calciumMg: 9, ironMg: 0.7, magnesiumMg: 15, potassiumMg: 149, zincMg: 0.3, sodiumMg: 571,
  }),
  'fitia-trucha-plancha': fd('salmon', 0, 2.0, 3.6, 2.7, 1.65, 98, 102, 28, 0, {
    vitaminAMcg: 42, vitaminDMcg: 15.8, vitaminEMg: 1.8, vitaminB12Mcg: 6.4, folateMcg: 22, calciumMg: 72, ironMg: 0.7, magnesiumMg: 44, potassiumMg: 668, zincMg: 1.1, sodiumMg: 78,
  }),
  'fitia-atun-aceite': fd('tuna', 0, 1.5, 3.0, 2.9, 0.25, 35, 60, 24, 0, {
    vitaminAMcg: 23, vitaminDMcg: 2.2, vitaminEMg: 1.4, vitaminB12Mcg: 2.2, folateMcg: 5, calciumMg: 13, ironMg: 1.4, magnesiumMg: 31, potassiumMg: 207, zincMg: 0.9, sodiumMg: 354,
  }),
  'fitia-atun-fresco': fd('tuna', 0, 0.5, 0.4, 0.6, 0.42, 68, 104, 28, 0, {
    vitaminAMcg: 34, vitaminDMcg: 3.1, vitaminEMg: 0.7, vitaminB12Mcg: 4.5, folateMcg: 8, calciumMg: 12, ironMg: 1.5, magnesiumMg: 64, potassiumMg: 675, zincMg: 0.9, sodiumMg: 68,
  }),
  'fitia-calamares-plancha': fd('shrimp', 0, 0.5, 0.3, 0.8, 0.55, 345, 116, 22, 0, {
    vitaminAMcg: 15, vitaminCMg: 6, vitaminEMg: 1.8, vitaminB12Mcg: 2.0, folateMcg: 8, calciumMg: 48, ironMg: 1.0, magnesiumMg: 50, potassiumMg: 370, zincMg: 2.3, sodiumMg: 66,
  }),
  'fitia-mejillones-vapor': fd('shrimp', 0, 0.5, 0.6, 0.8, 0.52, 67, 94, 28, 0, {
    vitaminAMcg: 65, vitaminCMg: 10, vitaminEMg: 0.9, vitaminB12Mcg: 14.4, folateMcg: 50, calciumMg: 31, ironMg: 4.8, magnesiumMg: 44, potassiumMg: 384, zincMg: 2.0, sodiumMg: 342,
  }),
  'fitia-caseina-scoop': fd('whey', 1.2, 0.5, 0.3, 0.1, 0.02, 18, 2, 12, 15, {
    vitaminB12Mcg: 0.8, calciumMg: 480, ironMg: 0.4, magnesiumMg: 32, potassiumMg: 145, zincMg: 1.4, sodiumMg: 95,
  }),
  'fitia-proteina-vegetal': fd('whey', 0.8, 0.4, 0.6, 0.7, 0.15, 0, 2, 34, 15, {
    calciumMg: 45, ironMg: 5.2, magnesiumMg: 42, potassiumMg: 165, zincMg: 1.8, sodiumMg: 210,
  }),
  'fitia-soja-texturizada': fd('tofu', 3.4, 0.1, 0.2, 0.3, 0.04, 0, 82, 48, 22, {
    folateMcg: 120, calciumMg: 96, ironMg: 3.8, magnesiumMg: 108, potassiumMg: 640, zincMg: 1.6, sodiumMg: 12,
  }),
  'fitia-seitan-plancha': fd('tofu', 1.2, 0.3, 0.6, 0.9, 0.05, 0, 74, 24, 25, {
    calciumMg: 36, ironMg: 4.8, magnesiumMg: 28, potassiumMg: 120, zincMg: 1.4, sodiumMg: 265,
  }),

  // DAIRY & PLANT MILKS
  'fitia-leche-descremada': fd('milk', 12.3, 0.2, 0.1, 0, 0, 5, 227, 10, 32, {
    vitaminAMcg: 152, vitaminDMcg: 2.9, vitaminB12Mcg: 1.3, folateMcg: 13, calciumMg: 306, ironMg: 0.1, magnesiumMg: 28, potassiumMg: 382, zincMg: 1.0, sodiumMg: 105,
  }),
  'fitia-leche-entera': fd('milk', 11.8, 4.7, 2.1, 0.5, 0.12, 25, 220, 12, 30, {
    vitaminAMcg: 115, vitaminDMcg: 3.0, vitaminEMg: 0.2, vitaminB12Mcg: 1.1, folateMcg: 12, calciumMg: 282, ironMg: 0.1, magnesiumMg: 25, potassiumMg: 330, zincMg: 0.9, sodiumMg: 108,
  }),
  'fitia-leche-soya': fd('almond_milk', 1.2, 0.5, 1.0, 2.5, 0.35, 0, 232, 42, 30, {
    vitaminAMcg: 125, vitaminDMcg: 2.6, vitaminEMg: 1.4, vitaminB12Mcg: 1.2, folateMcg: 42, calciumMg: 300, ironMg: 1.1, magnesiumMg: 38, potassiumMg: 295, zincMg: 0.6, sodiumMg: 92,
  }),
  'fitia-leche-avena': fd('almond_milk', 1.5, 0.4, 1.5, 1.4, 0.08, 0, 224, 28, 48, {
    vitaminAMcg: 110, vitaminDMcg: 2.5, vitaminB12Mcg: 1.1, calciumMg: 310, ironMg: 0.6, magnesiumMg: 22, potassiumMg: 210, zincMg: 0.4, sodiumMg: 98,
  }),
  'fitia-yogur-natural': fd('yogurt', 7.9, 3.5, 1.5, 0.2, 0.05, 22, 145, 14, 34, {
    vitaminAMcg: 46, vitaminDMcg: 0.2, vitaminB12Mcg: 0.6, folateMcg: 12, calciumMg: 206, ironMg: 0.1, magnesiumMg: 20, potassiumMg: 264, zincMg: 1.0, sodiumMg: 78,
  }),
  'fitia-leche-proteica': fd('milk', 8.5, 2.0, 0.9, 0.2, 0.04, 15, 218, 12, 28, {
    vitaminAMcg: 150, vitaminDMcg: 3.2, vitaminB12Mcg: 1.4, calciumMg: 380, ironMg: 0.1, magnesiumMg: 32, potassiumMg: 390, zincMg: 1.2, sodiumMg: 125,
  }),
  'fitia-queso-oaxaca': fd('cheese', 1.0, 6.8, 3.1, 0.4, 0.06, 35, 24, 10, 0, {
    vitaminAMcg: 96, vitaminB12Mcg: 0.7, folateMcg: 8, calciumMg: 310, ironMg: 0.2, magnesiumMg: 16, potassiumMg: 58, zincMg: 1.6, sodiumMg: 315,
  }),
  'fitia-ricotta-requeson': fd('cottage_cheese', 3.0, 4.9, 2.3, 0.3, 0.06, 31, 74, 12, 25, {
    vitaminAMcg: 107, vitaminDMcg: 0.2, vitaminB12Mcg: 0.3, folateMcg: 13, calciumMg: 272, ironMg: 0.4, magnesiumMg: 15, potassiumMg: 125, zincMg: 1.3, sodiumMg: 98,
  }),
  'fitia-queso-crema-light': fd('cottage_cheese', 1.6, 3.0, 1.4, 0.2, 0.03, 16, 20, 8, 15, {
    vitaminAMcg: 56, vitaminB12Mcg: 0.1, calciumMg: 44, magnesiumMg: 4, potassiumMg: 52, zincMg: 0.2, sodiumMg: 112,
  }),
  'fitia-queso-cheddar': fd('cheese', 0.2, 5.8, 2.8, 0.4, 0.05, 30, 11, 10, 0, {
    vitaminAMcg: 98, vitaminDMcg: 0.2, vitaminB12Mcg: 0.3, folateMcg: 8, calciumMg: 213, ironMg: 0.1, magnesiumMg: 8, potassiumMg: 23, zincMg: 1.1, sodiumMg: 196,
  }),
  'fitia-queso-manchego': fd('cheese', 0.1, 7.1, 3.2, 0.5, 0.08, 34, 11, 14, 0, {
    vitaminAMcg: 115, vitaminB12Mcg: 0.6, calciumMg: 270, ironMg: 0.2, magnesiumMg: 12, potassiumMg: 38, zincMg: 1.3, sodiumMg: 245,
  }),
  'fitia-mantequilla-ghee': fd('olive_oil', 0, 8.7, 4.0, 0.5, 0.1, 36, 0, 14, 0, {
    vitaminAMcg: 118, vitaminEMg: 0.4,
  }),

  // CARBS & GRAINS
  'fitia-pan-molde-blanco': fd('bread', 2.8, 0.4, 0.3, 0.7, 0.04, 0, 18, 12, 71, {
    folateMcg: 46, calciumMg: 72, ironMg: 1.8, magnesiumMg: 12, potassiumMg: 63, zincMg: 0.4, sodiumMg: 245,
  }),
  'fitia-bolillo-marraqueta': fd('bread', 1.8, 0.2, 0.2, 0.4, 0.02, 0, 18, 12, 72, {
    folateMcg: 58, calciumMg: 28, ironMg: 2.1, magnesiumMg: 16, potassiumMg: 74, zincMg: 0.5, sodiumMg: 342,
  }),
  'fitia-pan-pita-integral': fd('bread', 1.2, 0.3, 0.3, 0.6, 0.04, 0, 19, 26, 52, {
    folateMcg: 24, calciumMg: 22, ironMg: 1.9, magnesiumMg: 48, potassiumMg: 124, zincMg: 1.1, sodiumMg: 268,
  }),
  'fitia-bagel-integral': fd('bread', 4.6, 0.3, 0.4, 0.9, 0.06, 0, 31, 24, 58, {
    folateMcg: 36, calciumMg: 24, ironMg: 2.6, magnesiumMg: 54, potassiumMg: 196, zincMg: 1.3, sodiumMg: 410,
  }),
  'fitia-croissant': fd('bread', 6.8, 7.0, 3.4, 0.7, 0.08, 40, 14, 10, 67, {
    vitaminAMcg: 124, folateMcg: 32, calciumMg: 22, ironMg: 1.2, magnesiumMg: 10, potassiumMg: 71, zincMg: 0.4, sodiumMg: 280,
  }),
  'fitia-granola-sin-azucar': fd('oats', 4.2, 1.1, 4.1, 2.0, 0.16, 0, 2, 46, 44, {
    vitaminEMg: 2.4, folateMcg: 22, calciumMg: 28, ironMg: 1.8, magnesiumMg: 64, potassiumMg: 185, zincMg: 1.3, sodiumMg: 24,
  }),
  'fitia-harina-avena': fd('oats', 0.5, 0.6, 1.1, 1.3, 0.05, 0, 4, 42, 52, {
    folateMcg: 18, calciumMg: 27, ironMg: 2.1, magnesiumMg: 78, potassiumMg: 195, zincMg: 1.7, sodiumMg: 2,
  }),
  'fitia-harina-almendras': fd('almonds', 1.2, 1.1, 9.5, 3.6, 0.02, 0, 2, 66, 15, {
    vitaminEMg: 7.4, folateMcg: 14, calciumMg: 78, ironMg: 1.1, magnesiumMg: 82, potassiumMg: 215, zincMg: 0.9, sodiumMg: 1,
  }),
  'fitia-arroz-rojo-mexicano': fd('white_rice', 2.4, 0.6, 2.0, 0.9, 0.05, 0, 108, 34, 62, {
    vitaminAMcg: 28, vitaminCMg: 8, folateMcg: 24, calciumMg: 18, ironMg: 1.2, magnesiumMg: 24, potassiumMg: 165, zincMg: 0.7, sodiumMg: 290,
  }),
  'fitia-pasta-integral': fd('pasta', 1.3, 0.2, 0.2, 0.4, 0.02, 0, 106, 32, 42, {
    folateMcg: 28, calciumMg: 24, ironMg: 1.7, magnesiumMg: 56, potassiumMg: 148, zincMg: 1.4, sodiumMg: 5,
  }),
  'fitia-noquis-papa': fd('pasta', 1.4, 0.2, 0.2, 0.3, 0.02, 0, 110, 18, 66, {
    vitaminCMg: 6, folateMcg: 22, calciumMg: 18, ironMg: 1.1, magnesiumMg: 26, potassiumMg: 295, zincMg: 0.5, sodiumMg: 310,
  }),
  'fitia-elote-maiz': fd('corn_maize', 6.8, 0.3, 0.6, 1.0, 0.04, 0, 108, 48, 52, {
    vitaminAMcg: 18, vitaminCMg: 8, folateMcg: 34, calciumMg: 5, ironMg: 0.7, magnesiumMg: 40, potassiumMg: 325, zincMg: 0.9, sodiumMg: 2,
  }),
  'fitia-tortilla-harina-integral': fd('tortilla', 1.4, 0.6, 1.1, 0.8, 0.04, 0, 14, 22, 52, {
    folateMcg: 24, calciumMg: 48, ironMg: 1.4, magnesiumMg: 32, potassiumMg: 98, zincMg: 0.6, sodiumMg: 240,
  }),
  'fitia-tostadas-maiz': fd('tortilla', 0.4, 0.2, 0.4, 0.5, 0.02, 0, 2, 24, 54, {
    calciumMg: 38, ironMg: 0.8, magnesiumMg: 28, potassiumMg: 84, zincMg: 0.5, sodiumMg: 95,
  }),
  'fitia-tortilla-nopal': fd('tortilla', 0.6, 0.1, 0.2, 0.2, 0.02, 0, 52, 46, 36, {
    vitaminAMcg: 12, vitaminCMg: 4, calciumMg: 72, ironMg: 0.6, magnesiumMg: 34, potassiumMg: 135, zincMg: 0.4, sodiumMg: 45,
  }),
  'fitia-pure-papa': fd('potato', 2.4, 2.8, 1.2, 0.3, 0.04, 14, 138, 24, 70, {
    vitaminAMcg: 38, vitaminCMg: 16, folateMcg: 16, calciumMg: 38, ironMg: 0.5, magnesiumMg: 34, potassiumMg: 485, zincMg: 0.5, sodiumMg: 325,
  }),
  'fitia-galletas-soda': fd('rice_cakes', 0.6, 0.7, 1.4, 0.9, 0.03, 0, 1, 10, 74, {
    folateMcg: 32, calciumMg: 14, ironMg: 1.4, magnesiumMg: 8, potassiumMg: 36, zincMg: 0.2, sodiumMg: 265,
  }),
  'fitia-galletas-maria': fd('rice_cakes', 6.4, 0.9, 1.6, 0.6, 0.02, 0, 1, 10, 70, {
    folateMcg: 24, calciumMg: 12, ironMg: 1.1, magnesiumMg: 7, potassiumMg: 42, zincMg: 0.2, sodiumMg: 118,
  }),
  'fitia-amaranto-reventado': fd('quinoa', 0.6, 0.4, 0.5, 0.9, 0.03, 0, 2, 54, 45, {
    folateMcg: 24, calciumMg: 48, ironMg: 2.3, magnesiumMg: 74, potassiumMg: 152, zincMg: 0.9, sodiumMg: 2,
  }),
  'fitia-polenta-cocida': fd('corn_maize', 0.5, 0.1, 0.2, 0.3, 0.02, 0, 146, 22, 68, {
    vitaminAMcg: 12, folateMcg: 18, calciumMg: 6, ironMg: 0.8, magnesiumMg: 18, potassiumMg: 58, zincMg: 0.3, sodiumMg: 180,
  }),

  // LEGUMES
  'fitia-frijoles-pintos': fd('black_beans', 0.5, 0.2, 0.2, 0.5, 0.14, 0, 96, 68, 39, {
    folateMcg: 258, calciumMg: 69, ironMg: 3.1, magnesiumMg: 75, potassiumMg: 654, zincMg: 1.5, sodiumMg: 14,
  }),
  'fitia-frijoles-refritos-light': fd('black_beans', 0.7, 0.4, 1.2, 0.8, 0.08, 0, 94, 62, 38, {
    folateMcg: 145, calciumMg: 46, ironMg: 2.4, magnesiumMg: 58, potassiumMg: 468, zincMg: 1.2, sodiumMg: 310,
  }),
  'fitia-alubias-blancas': fd('chickpeas', 0.5, 0.1, 0.1, 0.2, 0.08, 0, 95, 64, 31, {
    folateMcg: 122, calciumMg: 135, ironMg: 5.5, magnesiumMg: 94, potassiumMg: 842, zincMg: 2.1, sodiumMg: 9,
  }),
  'fitia-lentejas-rojas': fd('lentils', 2.4, 0.1, 0.1, 0.3, 0.05, 0, 104, 72, 29, {
    folateMcg: 245, calciumMg: 28, ironMg: 4.8, magnesiumMg: 54, potassiumMg: 554, zincMg: 1.9, sodiumMg: 4,
  }),
  'fitia-habas-cocidas': fd('edamame', 2.5, 0.1, 0.1, 0.3, 0.04, 0, 101, 66, 40, {
    vitaminCMg: 4, folateMcg: 146, calciumMg: 50, ironMg: 2.1, magnesiumMg: 60, potassiumMg: 375, zincMg: 1.4, sodiumMg: 8,
  }),

  // FRUITS
  'fitia-pera': fd('grapes_pear', 17.4, 0, 0.1, 0.1, 0, 0, 149, 74, 38, {
    vitaminCMg: 7.7, folateMcg: 12, calciumMg: 16, ironMg: 0.3, magnesiumMg: 12, potassiumMg: 206, zincMg: 0.2, sodiumMg: 2,
  }),
  'fitia-uvas-rojas': fd('grapes_pear', 23.2, 0.1, 0, 0.1, 0.02, 0, 121, 86, 46, {
    vitaminAMcg: 5, vitaminCMg: 4.8, vitaminEMg: 0.3, calciumMg: 15, ironMg: 0.5, magnesiumMg: 11, potassiumMg: 286, sodiumMg: 3,
  }),
  'fitia-durazno': fd('mango', 14.7, 0, 0.1, 0.2, 0, 0, 155, 76, 42, {
    vitaminAMcg: 28, vitaminCMg: 11.5, vitaminEMg: 1.3, folateMcg: 7, calciumMg: 11, ironMg: 0.4, magnesiumMg: 16, potassiumMg: 332, zincMg: 0.3,
  }),
  'fitia-mandarina': fd('orange', 18.6, 0.1, 0.1, 0.1, 0.02, 0, 150, 82, 47, {
    vitaminAMcg: 60, vitaminCMg: 47.0, folateMcg: 28, calciumMg: 65, ironMg: 0.3, magnesiumMg: 21, potassiumMg: 292, zincMg: 0.1, sodiumMg: 3,
  }),
  'fitia-guayaba': fd('apple', 13.4, 0.4, 0.1, 0.6, 0.12, 0, 121, 94, 24, {
    vitaminAMcg: 46, vitaminCMg: 342.0, vitaminEMg: 1.1, folateMcg: 73, calciumMg: 27, ironMg: 0.4, magnesiumMg: 33, potassiumMg: 625, zincMg: 0.3, sodiumMg: 3,
  }),
  'fitia-maracuya': fd('papaya', 7.8, 0.1, 0.1, 0.3, 0.04, 0, 51, 86, 30, {
    vitaminAMcg: 45, vitaminCMg: 21.0, folateMcg: 10, calciumMg: 8, ironMg: 1.1, magnesiumMg: 20, potassiumMg: 244, zincMg: 0.1, sodiumMg: 19,
  }),
  'fitia-melon-cantalupo': fd('pineapple_melon', 15.7, 0.1, 0, 0.2, 0.03, 0, 180, 78, 65, {
    vitaminAMcg: 338, vitaminCMg: 73.4, folateMcg: 42, calciumMg: 18, ironMg: 0.4, magnesiumMg: 24, potassiumMg: 534, zincMg: 0.4, sodiumMg: 32,
  }),
  'fitia-toronja-pomelo': fd('orange', 9.0, 0, 0, 0.1, 0.01, 0, 114, 84, 25, {
    vitaminAMcg: 75, vitaminCMg: 40.6, folateMcg: 17, calciumMg: 29, ironMg: 0.1, magnesiumMg: 12, potassiumMg: 175, zincMg: 0.1,
  }),
  'fitia-cerezas': fd('berries_mix', 17.9, 0.1, 0.1, 0.1, 0, 0, 115, 92, 22, {
    vitaminAMcg: 4, vitaminCMg: 9.8, folateMcg: 6, calciumMg: 18, ironMg: 0.5, magnesiumMg: 15, potassiumMg: 311, zincMg: 0.1,
  }),
  'fitia-zarzamoras': fd('berries_mix', 6.1, 0, 0.1, 0.4, 0.12, 0, 110, 96, 25, {
    vitaminAMcg: 14, vitaminCMg: 26.2, vitaminEMg: 1.5, folateMcg: 31, calciumMg: 36, ironMg: 0.8, magnesiumMg: 25, potassiumMg: 202, zincMg: 0.7, sodiumMg: 1,
  }),
  'fitia-ciruela': fd('grapes_pear', 13.1, 0, 0.2, 0.1, 0, 0, 115, 84, 39, {
    vitaminAMcg: 22, vitaminCMg: 12.5, vitaminEMg: 0.3, folateMcg: 7, calciumMg: 8, ironMg: 0.2, magnesiumMg: 9, potassiumMg: 207, zincMg: 0.1,
  }),
  'fitia-higos-frescos': fd('grapes_pear', 24.4, 0.1, 0.1, 0.2, 0.04, 0, 119, 80, 55, {
    vitaminAMcg: 10, vitaminCMg: 3.0, folateMcg: 9, calciumMg: 52, ironMg: 0.6, magnesiumMg: 26, potassiumMg: 348, zincMg: 0.2, sodiumMg: 2,
  }),
  'fitia-datiles-medjool': fd('grapes_pear', 31.9, 0, 0, 0, 0, 0, 10, 74, 42, {
    folateMcg: 7, calciumMg: 31, ironMg: 0.4, magnesiumMg: 26, potassiumMg: 334, zincMg: 0.2, sodiumMg: 1,
  }),
  'fitia-pitahaya': fd('pomegranate', 13.0, 0.1, 0.2, 0.3, 0.04, 0, 144, 88, 48, {
    vitaminCMg: 5.1, calciumMg: 31, ironMg: 1.2, magnesiumMg: 68, potassiumMg: 340, zincMg: 0.2, sodiumMg: 4,
  }),
  'fitia-tuna-fruta': fd('pomegranate', 11.4, 0.1, 0.2, 0.5, 0.02, 0, 175, 82, 35, {
    vitaminCMg: 28.0, folateMcg: 12, calciumMg: 112, ironMg: 0.6, magnesiumMg: 170, potassiumMg: 440, zincMg: 0.2, sodiumMg: 10,
  }),
  'fitia-pasas-uva': fd('grapes_pear', 19.5, 0, 0, 0.1, 0, 0, 5, 84, 64, {
    calciumMg: 18, ironMg: 0.6, magnesiumMg: 11, potassiumMg: 223, zincMg: 0.1, sodiumMg: 8,
  }),

  // VEGETABLES
  'fitia-coliflor': fd('broccoli', 3.2, 0.1, 0, 0.2, 0.05, 0, 138, 76, 15, {
    vitaminCMg: 66.0, folateMcg: 66, calciumMg: 24, ironMg: 0.5, magnesiumMg: 14, potassiumMg: 213, zincMg: 0.3, sodiumMg: 22,
  }),
  'fitia-ejotes-judias': fd('asparagus', 5.4, 0.1, 0, 0.2, 0.06, 0, 134, 78, 15, {
    vitaminAMcg: 48, vitaminCMg: 14.5, folateMcg: 49, calciumMg: 66, ironMg: 1.0, magnesiumMg: 27, potassiumMg: 219, zincMg: 0.4, sodiumMg: 2,
  }),
  'fitia-pepino': fd('kale_greens', 2.5, 0.1, 0, 0.1, 0, 0, 143, 66, 15, {
    vitaminAMcg: 8, vitaminCMg: 4.2, folateMcg: 10, calciumMg: 24, ironMg: 0.4, magnesiumMg: 20, potassiumMg: 220, zincMg: 0.3, sodiumMg: 3,
  }),
  'fitia-chayote': fd('kale_greens', 3.0, 0.2, 0.1, 0.3, 0, 0, 149, 64, 20, {
    vitaminCMg: 12.8, folateMcg: 29, calciumMg: 21, ironMg: 0.4, magnesiumMg: 19, potassiumMg: 277, zincMg: 1.2, sodiumMg: 2,
  }),
  'fitia-calabaza-ahuyama': fd('carrot_beets', 4.0, 0, 0, 0.1, 0.02, 0, 158, 84, 51, {
    vitaminAMcg: 980, vitaminCMg: 27.0, vitaminEMg: 2.3, folateMcg: 34, calciumMg: 74, ironMg: 1.1, magnesiumMg: 52, potassiumMg: 512, zincMg: 0.2, sodiumMg: 7,
  }),
  'fitia-cebolla-morada': fd('tomato', 4.2, 0, 0, 0, 0, 0, 89, 78, 15, {
    vitaminCMg: 7.4, folateMcg: 19, calciumMg: 23, ironMg: 0.2, magnesiumMg: 10, potassiumMg: 146, zincMg: 0.2, sodiumMg: 4,
  }),
  'fitia-repollo-col': fd('kale_greens', 3.8, 0, 0, 0.1, 0, 0, 111, 82, 15, {
    vitaminAMcg: 6, vitaminCMg: 44.0, folateMcg: 52, calciumMg: 48, ironMg: 0.6, magnesiumMg: 14, potassiumMg: 204, zincMg: 0.2, sodiumMg: 22,
  }),
  'fitia-apio': fd('asparagus', 1.3, 0, 0, 0.1, 0, 0, 95, 74, 15, {
    vitaminAMcg: 22, vitaminCMg: 3.1, folateMcg: 36, calciumMg: 40, ironMg: 0.2, magnesiumMg: 11, potassiumMg: 260, zincMg: 0.1, sodiumMg: 80,
  }),
  'fitia-berenjena-asada': fd('kale_greens', 4.8, 0.1, 0, 0.1, 0, 0, 134, 82, 15, {
    vitaminCMg: 2.0, folateMcg: 21, calciumMg: 9, ironMg: 0.4, magnesiumMg: 16, potassiumMg: 185, zincMg: 0.2, sodiumMg: 2,
  }),
  'fitia-jicama': fd('carrot_beets', 2.7, 0, 0, 0, 0, 0, 135, 72, 15, {
    vitaminCMg: 30.3, folateMcg: 18, calciumMg: 18, ironMg: 0.9, magnesiumMg: 18, potassiumMg: 225, zincMg: 0.2, sodiumMg: 6,
  }),
  'fitia-rucula-arugula': fd('spinach', 1.2, 0.1, 0, 0.2, 0.1, 0, 55, 88, 15, {
    vitaminAMcg: 71, vitaminCMg: 9.0, folateMcg: 58, calciumMg: 96, ironMg: 0.9, magnesiumMg: 28, potassiumMg: 221, zincMg: 0.3, sodiumMg: 16,
  }),
  'fitia-alcachofa': fd('broccoli', 1.2, 0.1, 0, 0.2, 0, 0, 101, 90, 15, {
    vitaminCMg: 8.9, folateMcg: 107, calciumMg: 25, ironMg: 0.7, magnesiumMg: 50, potassiumMg: 343, zincMg: 0.5, sodiumMg: 72,
  }),
  'fitia-brocoli-coliflor-mix': fd('broccoli', 3.4, 0.1, 0, 0.2, 0.06, 0, 162, 84, 20, {
    vitaminAMcg: 310, vitaminCMg: 76.0, folateMcg: 72, calciumMg: 46, ironMg: 0.9, magnesiumMg: 26, potassiumMg: 365, zincMg: 0.5, sodiumMg: 38,
  }),

  // HEALTHY FATS, NUTS & DRESSINGS
  'fitia-aceite-aguacate': fd('olive_oil', 0, 1.6, 9.9, 1.9, 0.13, 0, 0, 74, 0, {
    vitaminEMg: 2.1,
  }),
  'fitia-aceite-coco': fd('olive_oil', 0, 11.6, 0.9, 0.2, 0, 0, 0, 32, 0, {
    vitaminEMg: 0.1,
  }),
  'fitia-mantequilla-almendras': fd('peanut_butter', 1.4, 1.4, 11.4, 4.1, 0.02, 0, 1, 68, 15, {
    vitaminEMg: 7.7, folateMcg: 17, calciumMg: 111, ironMg: 1.1, magnesiumMg: 89, potassiumMg: 239, zincMg: 1.0, sodiumMg: 2,
  }),
  'fitia-anacardos-cashews': fd('almonds', 1.5, 2.7, 8.2, 2.3, 0.02, 0, 1, 56, 22, {
    vitaminEMg: 0.3, folateMcg: 21, calciumMg: 14, ironMg: 1.8, magnesiumMg: 78, potassiumMg: 170, zincMg: 1.7, sodiumMg: 5,
  }),
  'fitia-nueces-pecanas': fd('walnuts', 1.2, 1.9, 12.2, 6.5, 0.3, 0, 1, 78, 10, {
    vitaminEMg: 0.4, folateMcg: 7, calciumMg: 21, ironMg: 0.8, magnesiumMg: 36, potassiumMg: 123, zincMg: 1.4,
  }),
  'fitia-avellanas': fd('almonds', 1.3, 1.4, 14.3, 2.4, 0.03, 0, 1, 74, 15, {
    vitaminEMg: 4.5, folateMcg: 34, calciumMg: 34, ironMg: 1.4, magnesiumMg: 49, potassiumMg: 204, zincMg: 0.8,
  }),
  'fitia-semillas-girasol': fd('nuts_seeds', 0.8, 1.6, 2.9, 9.9, 0.02, 0, 1, 70, 20, {
    vitaminEMg: 10.5, folateMcg: 68, calciumMg: 23, ironMg: 1.6, magnesiumMg: 98, potassiumMg: 194, zincMg: 1.5, sodiumMg: 3,
  }),
  'fitia-semillas-canamo': fd('chia', 0.5, 1.4, 1.6, 11.4, 2.6, 0, 1, 76, 15, {
    vitaminEMg: 0.3, folateMcg: 33, calciumMg: 21, ironMg: 2.4, magnesiumMg: 210, potassiumMg: 360, zincMg: 3.0, sodiumMg: 2,
  }),
  'fitia-aceitunas-verdes': fd('olive_oil', 0.2, 0.8, 4.5, 0.5, 0.03, 0, 30, 80, 15, {
    vitaminAMcg: 8, vitaminEMg: 1.5, calciumMg: 21, ironMg: 0.2, magnesiumMg: 4, potassiumMg: 17, sodiumMg: 620,
  }),
  'fitia-mayonesa-light': fd('olive_oil', 0.7, 0.8, 1.2, 2.7, 0.25, 6, 8, 8, 15, {
    vitaminEMg: 0.6, sodiumMg: 125,
  }),
  'fitia-pesto-albahaca': fd('olive_oil', 0.6, 2.2, 8.6, 1.9, 0.08, 4, 11, 78, 15, {
    vitaminAMcg: 42, vitaminCMg: 3, vitaminEMg: 2.4, calciumMg: 68, ironMg: 0.6, magnesiumMg: 18, potassiumMg: 65, zincMg: 0.4, sodiumMg: 265,
  }),

  // SNACKS & QUICK COMBOS
  'fitia-miel-abeja': fd('honey_jam', 17.2, 0, 0, 0, 0, 0, 4, 62, 58, {
    calciumMg: 1, ironMg: 0.1, potassiumMg: 11, sodiumMg: 1,
  }),
  'fitia-mermelada-sin-azucar': fd('honey_jam', 1.6, 0, 0, 0, 0, 0, 14, 44, 28, {
    vitaminCMg: 6, potassiumMg: 22, sodiumMg: 8,
  }),
  'fitia-cacao-polvo': fd('dark_chocolate', 0.2, 1.0, 0.5, 0.1, 0, 0, 0, 96, 20, {
    calciumMg: 15, ironMg: 1.7, magnesiumMg: 60, potassiumMg: 183, zincMg: 0.8, sodiumMg: 3,
  }),
  'fitia-palomitas-naturales': fd('corn_maize', 0.2, 0.1, 0.3, 0.5, 0.02, 0, 1, 48, 55, {
    ironMg: 0.8, magnesiumMg: 36, potassiumMg: 82, zincMg: 0.8, sodiumMg: 2,
  }),
  'fitia-avocado-toast': fd('sandwich_burger', 1.6, 3.6, 10.8, 3.2, 0.18, 186, 112, 68, 42, {
    vitaminAMcg: 95, vitaminCMg: 8, vitaminDMcg: 1.1, vitaminEMg: 2.4, vitaminB12Mcg: 0.55, folateMcg: 108, calciumMg: 54, ironMg: 2.1, magnesiumMg: 58, potassiumMg: 540, zincMg: 1.4, sodiumMg: 265,
  }),
  'fitia-sandwich-pavo-queso': fd('sandwich_burger', 3.4, 3.0, 2.8, 1.8, 0.08, 48, 104, 24, 48, {
    vitaminAMcg: 42, vitaminB12Mcg: 0.7, folateMcg: 36, calciumMg: 168, ironMg: 2.1, magnesiumMg: 48, potassiumMg: 325, zincMg: 2.0, sodiumMg: 640,
  }),
  'fitia-quesadilla-panela': fd('tortilla', 1.5, 6.2, 3.8, 1.2, 0.06, 32, 72, 22, 46, {
    vitaminAMcg: 78, vitaminB12Mcg: 0.5, calciumMg: 325, ironMg: 1.2, magnesiumMg: 48, potassiumMg: 195, zincMg: 1.8, sodiumMg: 310,
  }),
  'fitia-overnight-oats': fd('oats', 9.2, 1.8, 3.2, 4.1, 1.8, 6, 178, 72, 44, {
    vitaminAMcg: 48, vitaminCMg: 8, vitaminEMg: 1.4, vitaminB12Mcg: 0.4, folateMcg: 28, calciumMg: 225, ironMg: 3.1, magnesiumMg: 124, potassiumMg: 368, zincMg: 2.4, sodiumMg: 78,
  }),
  'fitia-pudin-chia': fd('chia', 4.8, 1.2, 2.2, 8.2, 4.8, 0, 148, 78, 22, {
    vitaminCMg: 14, vitaminEMg: 1.2, folateMcg: 26, calciumMg: 345, ironMg: 2.6, magnesiumMg: 118, potassiumMg: 245, zincMg: 1.6, sodiumMg: 85,
  }),
  'fitia-gelatina-light': fd('strawberries', 0.2, 0, 0, 0, 0, 0, 121, 8, 10, {
    sodiumMg: 42,
  }),
  'fitia-huevos-jamon-pavo': fd('egg', 1.6, 4.1, 5.1, 2.3, 0.14, 396, 118, 20, 0, {
    vitaminAMcg: 165, vitaminDMcg: 2.1, vitaminEMg: 1.1, vitaminB12Mcg: 1.2, folateMcg: 46, calciumMg: 68, ironMg: 2.1, magnesiumMg: 24, potassiumMg: 285, zincMg: 2.0, sodiumMg: 585,
  }),

  // DRINKS
  'fitia-cafe-con-leche': fd('coffee', 9.6, 0.2, 0.1, 0, 0, 4, 232, 62, 32, {
    vitaminAMcg: 120, vitaminDMcg: 2.3, vitaminB12Mcg: 1.0, folateMcg: 10, calciumMg: 245, magnesiumMg: 32, potassiumMg: 390, zincMg: 0.8, sodiumMg: 88,
  }),
  'fitia-jugo-verde': fd('smoothie_drink', 13.5, 0, 0.1, 0.2, 0.08, 0, 272, 92, 40, {
    vitaminAMcg: 240, vitaminCMg: 68.0, folateMcg: 118, calciumMg: 72, ironMg: 1.9, magnesiumMg: 54, potassiumMg: 540, zincMg: 0.4, sodiumMg: 78,
  }),
  'fitia-licuado-proteina-platano': fd('smoothie_drink', 14.8, 1.0, 1.1, 1.0, 0.08, 25, 295, 42, 48, {
    vitaminCMg: 11, vitaminB12Mcg: 1.2, folateMcg: 32, calciumMg: 215, ironMg: 1.4, magnesiumMg: 78, potassiumMg: 610, zincMg: 1.4, sodiumMg: 128,
  }),
  'fitia-limonada-sin-azucar': fd('coconut_water', 1.8, 0, 0, 0, 0, 0, 342, 68, 15, {
    vitaminCMg: 34.0, potassiumMg: 92, sodiumMg: 4,
  }),
  'fitia-kombucha-natural': fd('tea_hibiscus', 9.5, 0, 0, 0, 0, 0, 318, 66, 35, {
    folateMcg: 15, magnesiumMg: 8, potassiumMg: 45, sodiumMg: 10,
  }),
  'fitia-caldo-huesos': fd('soup_stew', 0.2, 0.2, 0.2, 0.1, 0, 6, 238, 18, 0, {
    calciumMg: 18, ironMg: 0.4, magnesiumMg: 12, potassiumMg: 215, sodiumMg: 380,
  }),

  // REGIONAL FITIA DISHES (FIRST BATCH)
  'fitia-enchiladas-verdes': fd('tacos', 4.2, 4.8, 6.2, 2.8, 0.12, 86, 224, 58, 48, {
    vitaminAMcg: 96, vitaminCMg: 22, vitaminB12Mcg: 0.6, folateMcg: 38, calciumMg: 145, ironMg: 2.1, magnesiumMg: 54, potassiumMg: 495, zincMg: 1.9, sodiumMg: 620,
  }),
  'fitia-molletes-frijoles': fd('sandwich_burger', 3.2, 5.4, 4.2, 1.6, 0.08, 34, 146, 48, 52, {
    vitaminAMcg: 82, vitaminCMg: 12, vitaminB12Mcg: 0.4, folateMcg: 128, calciumMg: 215, ironMg: 2.8, magnesiumMg: 62, potassiumMg: 430, zincMg: 1.9, sodiumMg: 590,
  }),
  'fitia-sopa-azteca': fd('soup_stew', 4.6, 2.6, 6.2, 2.4, 0.12, 52, 276, 66, 44, {
    vitaminAMcg: 125, vitaminCMg: 18, vitaminB12Mcg: 0.4, folateMcg: 42, calciumMg: 88, ironMg: 1.8, magnesiumMg: 48, potassiumMg: 540, zincMg: 1.4, sodiumMg: 680,
  }),
  'fitia-tamal-pollo': fd('empanada_dumpling', 1.8, 3.8, 5.4, 2.4, 0.08, 32, 92, 28, 56, {
    vitaminAMcg: 38, vitaminCMg: 8, folateMcg: 24, calciumMg: 42, ironMg: 1.5, magnesiumMg: 34, potassiumMg: 215, zincMg: 1.1, sodiumMg: 420,
  }),
  'fitia-aguachile-camaron': fd('ceviche', 3.4, 0.3, 0.4, 0.6, 0.35, 228, 205, 74, 15, {
    vitaminAMcg: 42, vitaminCMg: 36, vitaminEMg: 1.8, vitaminB12Mcg: 1.9, folateMcg: 32, calciumMg: 112, ironMg: 1.2, magnesiumMg: 68, potassiumMg: 465, zincMg: 2.2, sodiumMg: 540,
  }),
  'fitia-huevos-mexicana': fd('shakshuka', 3.2, 3.9, 5.6, 2.5, 0.14, 372, 154, 52, 15, {
    vitaminAMcg: 192, vitaminCMg: 24, vitaminDMcg: 2.0, vitaminB12Mcg: 0.9, folateMcg: 54, calciumMg: 64, ironMg: 2.1, magnesiumMg: 24, potassiumMg: 345, zincMg: 1.4, sodiumMg: 295,
  }),
  'fitia-tacos-barbacoa': fd('tacos', 1.6, 6.2, 6.8, 1.4, 0.08, 88, 134, 34, 48, {
    vitaminB12Mcg: 2.4, folateMcg: 22, calciumMg: 68, ironMg: 3.1, magnesiumMg: 46, potassiumMg: 410, zincMg: 5.2, sodiumMg: 510,
  }),
  'fitia-ajiaco-colombiano': fd('soup_stew', 3.8, 2.2, 4.1, 1.5, 0.08, 68, 285, 52, 54, {
    vitaminAMcg: 52, vitaminCMg: 28, vitaminB12Mcg: 0.4, folateMcg: 46, calciumMg: 48, ironMg: 1.9, magnesiumMg: 56, potassiumMg: 785, zincMg: 1.7, sodiumMg: 620,
  }),
  'fitia-patacon-hogao': fd('plantain', 4.6, 1.2, 4.8, 1.4, 0.06, 12, 118, 56, 52, {
    vitaminAMcg: 112, vitaminCMg: 26, folateMcg: 42, calciumMg: 68, ironMg: 1.4, magnesiumMg: 62, potassiumMg: 695, zincMg: 0.6, sodiumMg: 290,
  }),
  'fitia-cachapa-queso': fd('arepa', 12.4, 6.4, 3.8, 1.4, 0.06, 48, 138, 38, 56, {
    vitaminAMcg: 96, vitaminCMg: 8, vitaminB12Mcg: 0.5, folateMcg: 48, calciumMg: 215, ironMg: 1.4, magnesiumMg: 48, potassiumMg: 360, zincMg: 1.6, sodiumMg: 440,
  }),
  'fitia-arroz-chaufa': fd('poke_bowl', 2.8, 2.9, 6.2, 3.8, 0.14, 145, 212, 34, 62, {
    vitaminAMcg: 46, vitaminCMg: 8, vitaminB12Mcg: 0.7, folateMcg: 32, calciumMg: 44, ironMg: 2.1, magnesiumMg: 42, potassiumMg: 365, zincMg: 1.8, sodiumMg: 780,
  }),
  'fitia-aji-gallina': fd('curry', 3.6, 4.4, 6.8, 3.4, 0.25, 92, 232, 48, 54, {
    vitaminAMcg: 85, vitaminCMg: 14, vitaminB12Mcg: 0.6, folateMcg: 34, calciumMg: 94, ironMg: 1.8, magnesiumMg: 48, potassiumMg: 495, zincMg: 1.9, sodiumMg: 590,
  }),
  'fitia-papa-huancaina': fd('potato', 3.4, 4.8, 5.2, 2.1, 0.08, 72, 174, 46, 56, {
    vitaminAMcg: 98, vitaminCMg: 22, vitaminB12Mcg: 0.4, folateMcg: 28, calciumMg: 142, ironMg: 1.2, magnesiumMg: 44, potassiumMg: 625, zincMg: 0.9, sodiumMg: 460,
  }),
  'fitia-milanesa-horno-pure': fd('beef', 2.8, 5.8, 7.6, 2.6, 0.1, 128, 218, 22, 58, {
    vitaminAMcg: 44, vitaminCMg: 16, vitaminB12Mcg: 2.8, folateMcg: 34, calciumMg: 54, ironMg: 3.1, magnesiumMg: 58, potassiumMg: 745, zincMg: 5.4, sodiumMg: 540,
  }),
  'fitia-pastel-choclo': fd('corn_maize', 9.2, 5.2, 6.4, 2.8, 0.12, 118, 232, 46, 54, {
    vitaminAMcg: 78, vitaminCMg: 14, vitaminB12Mcg: 1.4, folateMcg: 54, calciumMg: 48, ironMg: 2.4, magnesiumMg: 56, potassiumMg: 595, zincMg: 3.4, sodiumMg: 495,
  }),
  'fitia-salmorejo': fd('soup_stew', 7.2, 2.4, 11.4, 1.6, 0.08, 94, 242, 86, 36, {
    vitaminAMcg: 112, vitaminCMg: 36, vitaminEMg: 3.2, vitaminB12Mcg: 0.4, folateMcg: 48, calciumMg: 36, ironMg: 1.4, magnesiumMg: 32, potassiumMg: 525, zincMg: 0.9, sodiumMg: 540,
  }),
  'fitia-lentejas-estofadas': fd('lentils', 4.6, 0.9, 3.2, 0.8, 0.08, 0, 260, 82, 32, {
    vitaminAMcg: 240, vitaminCMg: 14, vitaminEMg: 1.2, folateMcg: 225, calciumMg: 54, ironMg: 5.2, magnesiumMg: 68, potassiumMg: 710, zincMg: 2.2, sodiumMg: 440,
  }),
  'fitia-pan-tumaca-jamon': fd('bread', 2.4, 2.4, 7.6, 1.1, 0.06, 32, 74, 58, 48, {
    vitaminAMcg: 28, vitaminCMg: 10, vitaminEMg: 1.8, vitaminB12Mcg: 0.5, folateMcg: 32, calciumMg: 28, ironMg: 1.8, magnesiumMg: 28, potassiumMg: 315, zincMg: 1.4, sodiumMg: 840,
  }),
  'fitia-pao-de-queijo': fd('arepa', 1.2, 4.8, 4.2, 1.4, 0.04, 48, 34, 10, 65, {
    vitaminAMcg: 68, vitaminB12Mcg: 0.3, calciumMg: 148, ironMg: 0.5, magnesiumMg: 14, potassiumMg: 74, zincMg: 0.8, sodiumMg: 390,
  }),
  'fitia-tapioca-frango': fd('arepa', 0.8, 2.2, 2.4, 0.9, 0.04, 74, 118, 12, 62, {
    vitaminAMcg: 34, vitaminB12Mcg: 0.4, calciumMg: 62, ironMg: 0.9, magnesiumMg: 24, potassiumMg: 245, zincMg: 1.1, sodiumMg: 320,
  }),
  'fitia-pasta-bolonesa': fd('pasta', 6.4, 3.6, 5.2, 1.4, 0.08, 68, 245, 58, 44, {
    vitaminAMcg: 86, vitaminCMg: 18, vitaminB12Mcg: 2.1, folateMcg: 46, calciumMg: 54, ironMg: 3.6, magnesiumMg: 74, potassiumMg: 645, zincMg: 4.8, sodiumMg: 480,
  }),
  'fitia-ensalada-nicoise': fd('salad', 4.2, 2.8, 9.6, 2.2, 0.45, 118, 246, 82, 24, {
    vitaminAMcg: 165, vitaminCMg: 26, vitaminDMcg: 1.8, vitaminEMg: 2.8, vitaminB12Mcg: 2.2, folateMcg: 74, calciumMg: 78, ironMg: 2.4, magnesiumMg: 64, potassiumMg: 660, zincMg: 1.6, sodiumMg: 495,
  }),
  'fitia-pollo-teriyaki-bowl': fd('poke_bowl', 7.8, 1.8, 4.2, 2.4, 0.14, 88, 248, 56, 54, {
    vitaminAMcg: 68, vitaminCMg: 52, vitaminB12Mcg: 0.5, folateMcg: 68, calciumMg: 64, ironMg: 2.1, magnesiumMg: 58, potassiumMg: 585, zincMg: 1.8, sodiumMg: 760,
  }),
  'fitia-baba-ganoush': fd('hummus', 2.4, 1.1, 4.8, 1.6, 0.04, 0, 58, 78, 18, {
    vitaminCMg: 3, vitaminEMg: 1.4, folateMcg: 26, calciumMg: 42, ironMg: 0.9, magnesiumMg: 28, potassiumMg: 175, zincMg: 0.6, sodiumMg: 210,
  }),

  // ADDITIONAL FITIA EVERYDAY FOODS
  'fitia-pechuga-pollo-empanizada-airfryer': fd('chicken', 0.8, 2.1, 4.2, 2.2, 0.08, 86, 88, 14, 38, {
    vitaminAMcg: 12, vitaminB12Mcg: 0.4, folateMcg: 24, calciumMg: 26, ironMg: 1.6, magnesiumMg: 36, potassiumMg: 315, zincMg: 1.3, sodiumMg: 340,
  }),
  'fitia-carne-deshebrada-res': fd('beef', 0.2, 4.2, 4.6, 0.5, 0.05, 98, 80, 16, 0, {
    vitaminB12Mcg: 3.1, folateMcg: 12, calciumMg: 16, ironMg: 3.4, magnesiumMg: 32, potassiumMg: 410, zincMg: 6.8, sodiumMg: 185,
  }),
  'fitia-pulpo-cocido': fd('shrimp', 0, 0.3, 0.2, 0.3, 0.18, 58, 96, 22, 0, {
    vitaminAMcg: 54, vitaminCMg: 5, vitaminEMg: 1.4, vitaminB12Mcg: 24.0, folateMcg: 19, calciumMg: 64, ironMg: 6.4, magnesiumMg: 36, potassiumMg: 420, zincMg: 2.0, sodiumMg: 276,
  }),
  'fitia-langostinos-plancha': fd('shrimp', 0, 0.4, 0.4, 0.7, 0.42, 228, 114, 24, 0, {
    vitaminAMcg: 82, vitaminEMg: 2.0, vitaminB12Mcg: 1.7, calciumMg: 98, ironMg: 0.6, magnesiumMg: 54, potassiumMg: 360, zincMg: 2.1, sodiumMg: 265,
  }),
  'fitia-jamon-york-cocido': fd('pork', 0.8, 0.8, 1.0, 0.3, 0.02, 28, 44, 10, 0, {
    vitaminB12Mcg: 0.5, calciumMg: 6, ironMg: 0.6, magnesiumMg: 12, potassiumMg: 195, zincMg: 1.1, sodiumMg: 580,
  }),
  'fitia-lomo-embuchado': fd('pork', 0.1, 0.7, 0.9, 0.3, 0.02, 26, 21, 14, 0, {
    vitaminB12Mcg: 0.4, calciumMg: 6, ironMg: 0.7, magnesiumMg: 12, potassiumMg: 185, zincMg: 1.2, sodiumMg: 690,
  }),
  'fitia-hamburguesa-pavo': fd('turkey', 0.5, 2.1, 2.8, 1.9, 0.06, 88, 82, 12, 0, {
    vitaminB12Mcg: 1.1, calciumMg: 18, ironMg: 1.4, magnesiumMg: 28, potassiumMg: 275, zincMg: 2.8, sodiumMg: 215,
  }),
  'fitia-hamburguesa-res-magra': fd('beef', 0, 4.3, 4.4, 0.5, 0.06, 92, 78, 16, 0, {
    vitaminB12Mcg: 3.1, calciumMg: 14, ironMg: 3.2, magnesiumMg: 29, potassiumMg: 396, zincMg: 6.9, sodiumMg: 168,
  }),
  'fitia-tortilla-francesa': fd('egg', 0.5, 4.2, 5.4, 2.3, 0.14, 372, 86, 24, 0, {
    vitaminAMcg: 162, vitaminDMcg: 2.0, vitaminEMg: 1.1, vitaminB12Mcg: 0.89, folateMcg: 44, calciumMg: 56, ironMg: 1.7, magnesiumMg: 12, potassiumMg: 138, zincMg: 1.3, sodiumMg: 185,
  }),
  'fitia-omelette-claras-espinaca': fd('egg_whites', 1.4, 0.3, 0.5, 0.2, 0.04, 0, 182, 58, 10, {
    vitaminAMcg: 235, vitaminCMg: 14, vitaminEMg: 1.1, vitaminB12Mcg: 0.14, folateMcg: 102, calciumMg: 64, ironMg: 1.7, magnesiumMg: 58, potassiumMg: 540, zincMg: 0.7, sodiumMg: 290,
  }),
  'fitia-yogur-griego-fresa': fd('yogurt', 9.2, 0.9, 0.4, 0.1, 0.02, 8, 122, 34, 32, {
    vitaminCMg: 12, vitaminB12Mcg: 0.7, calciumMg: 165, ironMg: 0.2, magnesiumMg: 18, potassiumMg: 215, zincMg: 0.8, sodiumMg: 58,
  }),
  'fitia-queso-panela': fd('cheese', 1.4, 4.6, 2.1, 0.3, 0.04, 28, 38, 10, 0, {
    vitaminAMcg: 78, vitaminB12Mcg: 0.5, calciumMg: 285, ironMg: 0.2, magnesiumMg: 14, potassiumMg: 68, zincMg: 1.3, sodiumMg: 245,
  }),
  'fitia-queso-burrata': fd('cheese', 1.2, 9.2, 4.0, 0.5, 0.08, 48, 38, 12, 0, {
    vitaminAMcg: 112, vitaminB12Mcg: 0.6, calciumMg: 245, ironMg: 0.2, magnesiumMg: 12, potassiumMg: 54, zincMg: 1.4, sodiumMg: 195,
  }),
  'fitia-queso-cabra': fd('cheese', 0.4, 6.1, 2.0, 0.2, 0.04, 20, 22, 14, 0, {
    vitaminAMcg: 115, vitaminB12Mcg: 0.1, calciumMg: 56, ironMg: 0.8, magnesiumMg: 6, potassiumMg: 10, zincMg: 0.4, sodiumMg: 148,
  }),
  'fitia-bebida-coco-ligera': fd('coconut_water', 0.5, 3.8, 0.2, 0.1, 0, 0, 231, 26, 25, {
    vitaminAMcg: 120, vitaminDMcg: 2.5, vitaminB12Mcg: 1.2, calciumMg: 360, magnesiumMg: 12, potassiumMg: 68, sodiumMg: 45,
  }),
  'fitia-leche-deslactosada': fd('milk', 12.2, 2.3, 1.0, 0.2, 0.03, 15, 222, 10, 32, {
    vitaminAMcg: 145, vitaminDMcg: 2.9, vitaminB12Mcg: 1.2, calciumMg: 295, magnesiumMg: 27, potassiumMg: 375, zincMg: 1.0, sodiumMg: 112,
  }),
  'fitia-crema-cacahuate-polvo': fd('peanut_butter', 1.8, 0.2, 0.7, 0.5, 0.01, 0, 1, 44, 15, {
    vitaminEMg: 0.8, folateMcg: 24, calciumMg: 10, ironMg: 0.6, magnesiumMg: 38, potassiumMg: 185, zincMg: 0.6, sodiumMg: 94,
  }),
  'fitia-nueces-brasil': fd('walnuts', 0.5, 3.2, 4.9, 4.9, 0.02, 0, 1, 76, 10, {
    vitaminEMg: 1.1, folateMcg: 4, calciumMg: 32, ironMg: 0.5, magnesiumMg: 75, potassiumMg: 132, zincMg: 0.8, sodiumMg: 1,
  }),
  'fitia-pistachos-tostados': fd('nuts_seeds', 2.2, 1.5, 6.7, 3.8, 0.07, 0, 1, 82, 15, {
    vitaminAMcg: 7, vitaminEMg: 0.6, folateMcg: 14, calciumMg: 30, ironMg: 1.1, magnesiumMg: 31, potassiumMg: 282, zincMg: 0.7, sodiumMg: 2,
  }),
  'fitia-crema-avellanas-cacao': fd('dark_chocolate', 1.2, 1.2, 4.8, 0.8, 0.02, 0, 1, 68, 22, {
    vitaminEMg: 1.8, calciumMg: 22, ironMg: 0.8, magnesiumMg: 34, potassiumMg: 98, zincMg: 0.5, sodiumMg: 12,
  }),
  'fitia-corn-flakes': fd('oats', 2.8, 0.1, 0.1, 0.1, 0, 0, 1, 14, 78, {
    vitaminAMcg: 145, vitaminCMg: 5, vitaminDMcg: 1.2, vitaminB12Mcg: 0.5, folateMcg: 98, ironMg: 7.2, magnesiumMg: 8, potassiumMg: 54, zincMg: 0.3, sodiumMg: 215,
  }),
  'fitia-arroz-jazmin': fd('white_rice', 0.1, 0.1, 0.1, 0.1, 0.01, 0, 109, 10, 72, {
    folateMcg: 8, calciumMg: 12, ironMg: 0.4, magnesiumMg: 19, potassiumMg: 56, zincMg: 0.8, sodiumMg: 2,
  }),
  'fitia-papa-cambray': fd('potato', 1.6, 0.3, 1.5, 0.3, 0.02, 0, 134, 42, 62, {
    vitaminCMg: 18, vitaminEMg: 0.5, folateMcg: 28, calciumMg: 22, ironMg: 1.4, magnesiumMg: 42, potassiumMg: 745, zincMg: 0.6, sodiumMg: 145,
  }),
  'fitia-yuca-hervida': fd('potato', 2.2, 0.1, 0.1, 0.1, 0, 0, 102, 34, 46, {
    vitaminCMg: 26, folateMcg: 34, calciumMg: 24, ironMg: 0.4, magnesiumMg: 32, potassiumMg: 375, zincMg: 0.5, sodiumMg: 18,
  }),
  'fitia-platano-maduro-horno': fd('plantain', 19.6, 0.1, 0.1, 0.1, 0.02, 0, 91, 56, 55, {
    vitaminAMcg: 68, vitaminCMg: 18, folateMcg: 31, calciumMg: 4, ironMg: 0.8, magnesiumMg: 49, potassiumMg: 645, zincMg: 0.2, sodiumMg: 6,
  }),
  'fitia-waffle-avena': fd('pancakes', 4.2, 1.8, 2.8, 1.9, 0.12, 112, 88, 38, 48, {
    vitaminAMcg: 68, vitaminDMcg: 0.9, vitaminB12Mcg: 0.5, folateMcg: 34, calciumMg: 94, ironMg: 2.2, magnesiumMg: 62, potassiumMg: 245, zincMg: 1.5, sodiumMg: 215,
  }),
  'fitia-pan-tostado-centeno': fd('bread', 2.2, 0.3, 0.4, 0.8, 0.06, 0, 24, 44, 48, {
    folateMcg: 34, calciumMg: 42, ironMg: 1.9, magnesiumMg: 36, potassiumMg: 145, zincMg: 0.9, sodiumMg: 310,
  }),
  'fitia-cuscus-integral': fd('quinoa', 0.4, 0.1, 0.1, 0.2, 0.01, 0, 115, 28, 52, {
    folateMcg: 24, calciumMg: 16, ironMg: 1.1, magnesiumMg: 34, potassiumMg: 138, zincMg: 0.7, sodiumMg: 8,
  }),
  'fitia-garbanzos-tostados': fd('chickpeas', 1.8, 0.4, 1.4, 1.2, 0.04, 0, 4, 64, 30, {
    folateMcg: 112, calciumMg: 42, ironMg: 2.4, magnesiumMg: 48, potassiumMg: 315, zincMg: 1.2, sodiumMg: 145,
  }),
  'fitia-frijol-negro-refrito': fd('black_beans', 0.5, 0.1, 0.1, 0.3, 0.12, 0, 96, 76, 32, {
    folateMcg: 185, calciumMg: 38, ironMg: 2.9, magnesiumMg: 84, potassiumMg: 495, zincMg: 1.4, sodiumMg: 195,
  }),
  'fitia-sandia-cubos': fd('pineapple_melon', 15.5, 0.1, 0.1, 0.1, 0, 0, 228, 80, 72, {
    vitaminAMcg: 70, vitaminCMg: 20.2, folateMcg: 8, calciumMg: 18, ironMg: 0.6, magnesiumMg: 25, potassiumMg: 280, zincMg: 0.2, sodiumMg: 2,
  }),
  'fitia-pina-natural': fd('pineapple_melon', 16.3, 0, 0, 0.1, 0.03, 0, 142, 78, 59, {
    vitaminAMcg: 5, vitaminCMg: 78.9, folateMcg: 30, calciumMg: 21, ironMg: 0.5, magnesiumMg: 20, potassiumMg: 180, zincMg: 0.2, sodiumMg: 2,
  }),
  'fitia-frambuesas-frescas': fd('berries_mix', 5.5, 0, 0.1, 0.5, 0.15, 0, 107, 96, 26, {
    vitaminCMg: 32.8, vitaminEMg: 1.1, folateMcg: 26, calciumMg: 31, ironMg: 0.9, magnesiumMg: 28, potassiumMg: 189, zincMg: 0.5, sodiumMg: 1,
  }),
  'fitia-kiwi-verde': fd('pineapple_melon', 12.6, 0, 0.1, 0.4, 0.06, 0, 116, 92, 50, {
    vitaminAMcg: 6, vitaminCMg: 129.8, vitaminEMg: 2.0, folateMcg: 35, calciumMg: 48, ironMg: 0.4, magnesiumMg: 24, potassiumMg: 437, zincMg: 0.2, sodiumMg: 4,
  }),
  'fitia-coco-fresco': fd('coconut_water', 2.8, 13.4, 0.6, 0.2, 0, 0, 21, 48, 35, {
    vitaminCMg: 1.5, folateMcg: 12, calciumMg: 6, ironMg: 1.1, magnesiumMg: 14, potassiumMg: 160, zincMg: 0.5, sodiumMg: 9,
  }),
  'fitia-guanabana': fd('mango', 20.3, 0.1, 0.1, 0.1, 0, 0, 122, 88, 32, {
    vitaminCMg: 30.9, folateMcg: 21, calciumMg: 21, ironMg: 0.9, magnesiumMg: 32, potassiumMg: 417, zincMg: 0.2, sodiumMg: 21,
  }),
  'fitia-esparragos-plancha': fd('asparagus', 2.0, 0.1, 0, 0.1, 0.03, 0, 139, 86, 15, {
    vitaminAMcg: 75, vitaminCMg: 11.5, vitaminEMg: 2.2, folateMcg: 224, calciumMg: 34, ironMg: 1.4, magnesiumMg: 21, potassiumMg: 336, zincMg: 0.9, sodiumMg: 21,
  }),
  'fitia-nopales-cocidos': fd('kale_greens', 1.7, 0, 0, 0.1, 0, 0, 141, 84, 15, {
    vitaminAMcg: 34, vitaminCMg: 7.9, folateMcg: 6, calciumMg: 246, ironMg: 0.7, magnesiumMg: 72, potassiumMg: 294, zincMg: 0.3, sodiumMg: 32,
  }),
  'fitia-calabacin-plancha': fd('kale_greens', 2.8, 0.1, 0.1, 0.2, 0.04, 0, 151, 74, 15, {
    vitaminAMcg: 18, vitaminCMg: 21.0, folateMcg: 38, calciumMg: 26, ironMg: 0.6, magnesiumMg: 29, potassiumMg: 418, zincMg: 0.5, sodiumMg: 12,
  }),
  'fitia-champinones-plancha': fd('mushroom', 2.4, 0.1, 0.1, 0.2, 0, 0, 128, 76, 15, {
    vitaminDMcg: 0.4, folateMcg: 24, calciumMg: 6, ironMg: 0.7, magnesiumMg: 14, potassiumMg: 498, zincMg: 0.8, sodiumMg: 18,
  }),
  'fitia-betabel-remolacha': fd('carrot_beets', 11.1, 0, 0, 0.1, 0, 0, 122, 92, 64, {
    vitaminCMg: 5.0, folateMcg: 112, calciumMg: 22, ironMg: 1.1, magnesiumMg: 32, potassiumMg: 427, zincMg: 0.5, sodiumMg: 108,
  }),
  'fitia-zanahoria-baby': fd('carrot_beets', 5.7, 0, 0, 0.1, 0, 0, 108, 86, 35, {
    vitaminAMcg: 828, vitaminCMg: 3.1, vitaminEMg: 0.6, folateMcg: 32, calciumMg: 38, ironMg: 1.1, magnesiumMg: 12, potassiumMg: 284, zincMg: 0.2, sodiumMg: 94,
  }),
  'fitia-pimiento-morrón': fd('peppers', 5.9, 0.1, 0, 0.2, 0.03, 0, 129, 94, 15, {
    vitaminAMcg: 219, vitaminCMg: 179.0, vitaminEMg: 2.2, folateMcg: 64, calciumMg: 10, ironMg: 0.6, magnesiumMg: 17, potassiumMg: 295, zincMg: 0.4, sodiumMg: 6,
  }),
  'fitia-lechuga-romana': fd('salad', 1.2, 0, 0, 0.2, 0.08, 0, 95, 78, 15, {
    vitaminAMcg: 436, vitaminCMg: 4.0, folateMcg: 136, calciumMg: 33, ironMg: 1.0, magnesiumMg: 14, potassiumMg: 247, zincMg: 0.2, sodiumMg: 8,
  }),
  'fitia-proteina-barra-fit': fd('protein_bar', 1.5, 2.5, 2.2, 0.8, 0.04, 10, 8, 18, 22, {
    calciumMg: 125, ironMg: 1.1, magnesiumMg: 24, potassiumMg: 115, sodiumMg: 210,
  }),
  'fitia-tortita-arroz-chocolate': fd('dark_chocolate', 9.2, 3.8, 1.8, 0.4, 0.02, 2, 1, 46, 56, {
    calciumMg: 16, ironMg: 1.1, magnesiumMg: 26, potassiumMg: 92, sodiumMg: 42,
  }),
  'fitia-helado-yogur-natural': fd('yogurt', 13.4, 1.1, 0.5, 0.1, 0.02, 8, 72, 16, 42, {
    vitaminB12Mcg: 0.4, calciumMg: 145, magnesiumMg: 15, potassiumMg: 185, sodiumMg: 68,
  }),
  'fitia-te-chai-leche': fd('coffee', 8.8, 0.3, 0.2, 0.1, 0, 4, 234, 68, 30, {
    vitaminAMcg: 96, vitaminDMcg: 1.9, vitaminB12Mcg: 0.8, calciumMg: 195, magnesiumMg: 24, potassiumMg: 260, sodiumMg: 74,
  }),
  'fitia-batido-fresa-yogur': fd('smoothie_drink', 13.8, 0.9, 1.1, 2.4, 1.4, 6, 272, 82, 32, {
    vitaminCMg: 54, vitaminB12Mcg: 0.7, folateMcg: 32, calciumMg: 248, ironMg: 1.4, magnesiumMg: 72, potassiumMg: 365, zincMg: 1.2, sodiumMg: 78,
  }),
  'fitia-agua-tamarindo-light': fd('tea_hibiscus', 9.8, 0, 0, 0, 0, 0, 336, 54, 42, {
    vitaminCMg: 2, calciumMg: 18, ironMg: 0.6, magnesiumMg: 22, potassiumMg: 145, sodiumMg: 8,
  }),
  'fitia-chilaquiles-rojos-huevo': fd('tacos', 4.6, 5.2, 7.2, 3.8, 0.16, 372, 212, 54, 52, {
    vitaminAMcg: 188, vitaminCMg: 18, vitaminDMcg: 2.0, vitaminB12Mcg: 0.9, folateMcg: 54, calciumMg: 148, ironMg: 2.6, magnesiumMg: 54, potassiumMg: 465, zincMg: 1.8, sodiumMg: 640,
  }),
  'fitia-tacos-pescado-baja': fd('tacos', 3.2, 1.4, 4.2, 2.2, 0.38, 64, 178, 52, 46, {
    vitaminAMcg: 38, vitaminCMg: 22, vitaminDMcg: 2.2, vitaminB12Mcg: 1.8, folateMcg: 36, calciumMg: 98, ironMg: 1.5, magnesiumMg: 56, potassiumMg: 495, zincMg: 1.1, sodiumMg: 480,
  }),
  'fitia-bowl-burrito-pollo': fd('poke_bowl', 4.2, 3.2, 5.6, 2.4, 0.14, 92, 268, 68, 46, {
    vitaminAMcg: 92, vitaminCMg: 24, vitaminB12Mcg: 0.5, folateMcg: 148, calciumMg: 88, ironMg: 3.4, magnesiumMg: 98, potassiumMg: 745, zincMg: 2.6, sodiumMg: 620,
  }),
  'fitia-pollo-sudado-colombia': fd('soup_stew', 3.6, 2.8, 5.6, 2.4, 0.1, 96, 254, 52, 48, {
    vitaminAMcg: 78, vitaminCMg: 28, vitaminB12Mcg: 0.5, folateMcg: 38, calciumMg: 44, ironMg: 2.1, magnesiumMg: 62, potassiumMg: 790, zincMg: 2.2, sodiumMg: 540,
  }),
  'fitia-seco-pollo-peru': fd('curry', 2.8, 2.9, 5.8, 2.4, 0.12, 94, 244, 68, 44, {
    vitaminAMcg: 128, vitaminCMg: 24, vitaminB12Mcg: 0.5, folateMcg: 122, calciumMg: 68, ironMg: 3.2, magnesiumMg: 76, potassiumMg: 715, zincMg: 2.4, sodiumMg: 560,
  }),
  'fitia-cazuela-ave-chile': fd('soup_stew', 5.2, 2.1, 3.8, 1.9, 0.1, 76, 326, 62, 48, {
    vitaminAMcg: 385, vitaminCMg: 26, vitaminB12Mcg: 0.4, folateMcg: 48, calciumMg: 46, ironMg: 1.9, magnesiumMg: 58, potassiumMg: 745, zincMg: 1.9, sodiumMg: 610,
  }),
  'fitia-merluza-vasca': fd('fish_white', 1.8, 1.2, 4.9, 1.4, 0.35, 76, 202, 48, 22, {
    vitaminAMcg: 42, vitaminCMg: 12, vitaminDMcg: 1.8, vitaminEMg: 1.6, vitaminB12Mcg: 1.8, folateMcg: 34, calciumMg: 42, ironMg: 1.1, magnesiumMg: 54, potassiumMg: 515, zincMg: 1.1, sodiumMg: 440,
  }),
  'fitia-escondidinho-frango': fd('sweet_potato', 6.8, 2.6, 3.1, 1.4, 0.08, 86, 212, 62, 46, {
    vitaminAMcg: 820, vitaminCMg: 18, vitaminB12Mcg: 0.5, folateMcg: 26, calciumMg: 92, ironMg: 1.6, magnesiumMg: 58, potassiumMg: 640, zincMg: 1.6, sodiumMg: 430,
  }),
  'fitia-pizza-proteica-artesanal': fd('lasagna', 4.8, 7.4, 6.8, 1.8, 0.08, 42, 108, 38, 56, {
    vitaminAMcg: 118, vitaminCMg: 14, vitaminB12Mcg: 0.7, folateMcg: 48, calciumMg: 285, ironMg: 2.4, magnesiumMg: 38, potassiumMg: 315, zincMg: 2.1, sodiumMg: 760,
  }),
  'fitia-poke-pollo-edamame': fd('poke_bowl', 5.4, 2.6, 8.6, 3.8, 0.32, 82, 248, 66, 46, {
    vitaminAMcg: 78, vitaminCMg: 18, vitaminEMg: 2.2, vitaminB12Mcg: 0.4, folateMcg: 128, calciumMg: 68, ironMg: 2.6, magnesiumMg: 84, potassiumMg: 695, zincMg: 2.1, sodiumMg: 680,
  }),
};
