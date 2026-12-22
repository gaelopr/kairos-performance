import assert from 'node:assert/strict';
import test from 'node:test';
import {
  aggregateDailyNutrition,
  computeGramsFromUnit,
  computeMacroBreakdown,
  computeQuantityFromGrams,
  inferFoodCategoryFromName,
  inferFoodIllustrationKey,
  inferNutritionDetail,
  scaleNutritionSnapshot,
} from '../nutritionMetrics.ts';

test('unit conversions convert g, ml, oz, and serving round-trips accurately', () => {
  assert.equal(computeGramsFromUnit(150, 'g', 100), 150);
  assert.equal(computeGramsFromUnit(250, 'ml', 250), 250);
  assert.ok(Math.abs(computeGramsFromUnit(2, 'oz', 100) - 56.699) < 0.01);
  assert.equal(computeGramsFromUnit(1.5, 'serving', 120), 180);

  assert.equal(computeQuantityFromGrams(180, 'serving', 120), 1.5);
  assert.equal(computeQuantityFromGrams(283.495, 'oz', 100), 10);
});

test('scaleNutritionSnapshot scales macros and micronutrients proportionally by portion', () => {
  const baseDetail = inferNutritionDetail({
    foodId: 'chicken-breast',
    foodName: 'Grilled Chicken Breast',
    category: 'protein',
    baseGrams: 150,
    servingLabel: '150g',
    calories: 248,
    proteinG: 46.5,
    carbsG: 0,
    fatG: 5.4,
    fiberG: 0,
  });

  const doubled = scaleNutritionSnapshot(
    {
      calories: 248,
      proteinG: 46.5,
      carbsG: 0,
      fatG: 5.4,
      fiberG: 0,
      detail: baseDetail,
    },
    300,
    'g'
  );

  assert.equal(doubled.calories, 496);
  assert.equal(doubled.proteinG, 93);
  assert.equal(doubled.fatG, 10.8);
  assert.equal(doubled.detail.loggedGrams, 300);
  assert.equal(doubled.detail.micronutrients.potassiumMg, baseDetail.micronutrients.potassiumMg * 2);
  assert.equal(doubled.formattedPortion, '300g');

  const servingScaled = scaleNutritionSnapshot(
    {
      calories: 248,
      proteinG: 46.5,
      carbsG: 0,
      fatG: 5.4,
      fiberG: 0,
      detail: baseDetail,
    },
    0.5,
    'serving'
  );
  assert.equal(servingScaled.calories, 124);
  assert.equal(servingScaled.proteinG, 23.3);
  assert.equal(servingScaled.formattedPortion, '0.5× (75g)');
});

test('inferFoodCategoryFromName and inferFoodIllustrationKey handle multilingual foods and water cleanly', () => {
  assert.equal(inferFoodCategoryFromName('Agua Natural 500ml'), 'drinks');
  assert.equal(inferFoodCategoryFromName('Aguacate Hass'), 'fats');
  assert.equal(inferFoodCategoryFromName('Pechuga de Pollo'), 'protein');
  assert.equal(inferFoodCategoryFromName('Salmón al horno'), 'protein');
  assert.equal(inferFoodCategoryFromName('Avena integral'), 'carbs');

  assert.equal(inferFoodIllustrationKey('Agua natural'), 'water');
  assert.equal(inferFoodIllustrationKey('Aguacate'), 'avocado');
  assert.equal(inferFoodIllustrationKey('Pechuga de pollo'), 'chicken');
  assert.equal(inferFoodIllustrationKey('Jugo de naranja'), 'orange_juice');
  assert.equal(inferFoodIllustrationKey('Tacos de pollo'), 'tacos');
});

test('computeMacroBreakdown and aggregateDailyNutrition compute balanced metrics', () => {
  const breakdown = computeMacroBreakdown(
    {
      calories: 2000,
      proteinG: 150,
      carbsG: 200,
      fatG: 67,
      fiberG: 30,
    },
    {
      calories: 2000,
      proteinG: 150,
      carbsG: 200,
      fatG: 67,
    }
  );

  assert.equal(breakdown.netCarbsG, 170);
  assert.equal(breakdown.proteinPct + breakdown.carbsPct + breakdown.fatPct, 100);
  assert.equal(breakdown.balanceProfile, 'balanced');

  const daily = aggregateDailyNutrition([
    {
      id: 1,
      loggedOn: '2026-12-02',
      mealType: 'lunch',
      foodName: 'Chicken Breast',
      calories: 248,
      proteinG: 46.5,
      carbsG: 0,
      fatG: 5.4,
      fiberG: 0,
      waterMl: 0,
      notes: '',
    },
    {
      id: 2,
      loggedOn: '2026-12-02',
      mealType: 'snack',
      foodName: 'Water',
      calories: 0,
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      fiberG: 0,
      waterMl: 500,
      notes: '',
    },
  ]);

  assert.ok(daily.foodWaterG >= 500);
  assert.ok(daily.micronutrients.potassiumMg > 0);
});
