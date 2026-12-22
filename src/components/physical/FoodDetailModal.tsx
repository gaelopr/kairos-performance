import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Droplets, Minus, Plus, ShieldCheck, X } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  computeQuantityFromGrams,
  type DailyMacroTargets,
  getPresetPortions,
  MICRONUTRIENT_DAILY_VALUES,
  scaleNutritionSnapshot,
} from '../../lib/nutrition/nutritionMetrics.ts';
import type { FoodUnit, NutritionDetail } from '../../types/domain.ts';
import { FoodIllustration } from './FoodIllustration.tsx';
import { MacroBreakdownCard } from './MacroBreakdownCard.tsx';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodInspectorTarget {
  entryId?: number; // present when editing an existing logged entry
  foodName: string; // localized base name without portion suffix
  category: string;
  baseServingLabel: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  detail: NutritionDetail; // baseline detail corresponding to the numbers above (baseGrams)
  initialQuantity?: number;
  initialUnit?: FoodUnit;
  initialMeal?: MealType;
}

interface FoodDetailModalProps {
  target: FoodInspectorTarget;
  dailyTargets?: DailyMacroTargets;
  onClose: () => void;
  onConfirm: (result: {
    entryId?: number;
    mealType: MealType;
    foodName: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
    nutritionDetail: NutritionDetail;
  }) => Promise<void>;
}

export const FoodDetailModal: React.FC<FoodDetailModalProps> = ({
  target,
  dailyTargets,
  onClose,
  onConfirm,
}) => {
  const { t } = useAppPreferences();
  const nd = t.physical.nutritionDetail;

  const [mealType, setMealType] = useState<MealType>(target.initialMeal || 'lunch');
  const [unit, setUnit] = useState<FoodUnit>(
    target.initialUnit || target.detail.unit || (target.category === 'drinks' ? 'ml' : 'g')
  );
  const [quantity, setQuantity] = useState<number>(
    target.initialQuantity ?? target.detail.quantity ?? target.detail.baseGrams ?? 100
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, saving]);

  const scaled = useMemo(
    () =>
      scaleNutritionSnapshot(
        {
          calories: target.calories,
          proteinG: target.proteinG,
          carbsG: target.carbsG,
          fatG: target.fatG,
          fiberG: target.fiberG,
          detail: target.detail,
        },
        quantity,
        unit
      ),
    [target, quantity, unit]
  );

  const handleUnitSwitch = (nextUnit: FoodUnit) => {
    const currentGrams = scaled.detail.loggedGrams || target.detail.baseGrams || 100;
    const nextQty = computeQuantityFromGrams(currentGrams, nextUnit, target.detail.baseGrams || 100);
    setUnit(nextUnit);
    setQuantity(Math.max(nextUnit === 'serving' || nextUnit === 'oz' ? 0.25 : 1, nextQty));
  };

  const stepAmount = (delta: number) => {
    setQuantity((prev) => {
      const next = prev + delta;
      const min = unit === 'serving' || unit === 'oz' ? 0.25 : 1;
      return Math.max(min, Math.round(next * 100) / 100);
    });
  };

  const presets = useMemo(
    () => getPresetPortions(target.category, target.detail.baseGrams),
    [target.category, target.detail.baseGrams]
  );

  const waterSharePct =
    scaled.detail.loggedGrams > 0
      ? Math.min(100, Math.round((scaled.detail.waterG / scaled.detail.loggedGrams) * 100))
      : 0;

  const antiPct = Math.max(0, Math.min(100, Math.round(scaled.detail.antioxidantPct)));
  const antiDescriptor =
    antiPct >= 70
      ? nd.antioxidantHigh
      : antiPct >= 35
        ? nd.antioxidantModerate
        : nd.antioxidantLow;

  const vitamins = [
    { label: nd.vitA, val: scaled.detail.micronutrients.vitaminAMcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminAMcg },
    { label: nd.vitC, val: scaled.detail.micronutrients.vitaminCMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminCMg },
    { label: nd.vitD, val: scaled.detail.micronutrients.vitaminDMcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminDMcg },
    { label: nd.vitE, val: scaled.detail.micronutrients.vitaminEMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminEMg },
    { label: nd.vitB12, val: scaled.detail.micronutrients.vitaminB12Mcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminB12Mcg },
    { label: nd.folate, val: scaled.detail.micronutrients.folateMcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.folateMcg },
  ];

  const minerals = [
    { label: nd.calcium, val: scaled.detail.micronutrients.calciumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.calciumMg },
    { label: nd.iron, val: scaled.detail.micronutrients.ironMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.ironMg },
    { label: nd.magnesium, val: scaled.detail.micronutrients.magnesiumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.magnesiumMg },
    { label: nd.potassium, val: scaled.detail.micronutrients.potassiumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.potassiumMg },
    { label: nd.zinc, val: scaled.detail.micronutrients.zincMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.zincMg },
    { label: nd.sodium, val: scaled.detail.micronutrients.sodiumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.sodiumMg },
  ];

  const categoryLabel = t.physical.categories[target.category] || target.category;
  const smallStep = unit === 'serving' || unit === 'oz' ? 0.5 : 10;
  const largeStep = unit === 'serving' || unit === 'oz' ? 1 : 25;

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await onConfirm({
        entryId: target.entryId,
        mealType,
        foodName: `${target.foodName} (${scaled.formattedPortion})`,
        calories: scaled.calories,
        proteinG: scaled.proteinG,
        carbsG: scaled.carbsG,
        fatG: scaled.fatG,
        fiberG: scaled.fiberG,
        nutritionDetail: scaled.detail,
      });
      onClose();
    } catch (err: any) {
      setSaveError(err?.message || nd.editLoggedFood || 'Unable to save entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={target.entryId ? nd.editLoggedFood : nd.inspectAndAdjust}
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="w-full sm:max-w-2xl bg-white dark:bg-[#18181B] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[#E4E2DC] dark:border-[#27272A] max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#E4E2DC] dark:bg-[#3F3F46]" />
        </div>

        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <FoodIllustration
              foodName={target.foodName}
              category={target.category}
              illustrationKey={target.detail.illustrationKey}
              size="lg"
            />
            <div className="min-w-0">
              <div className="text-xs text-[#6B6A64] dark:text-[#8E8E98] flex items-center gap-1.5 flex-wrap">
                <span className="font-semibold text-[#0D7A5F] dark:text-[#2CC295]">{categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{target.baseServingLabel}</span>
              </div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#161615] dark:text-[#F4F4F5] leading-snug mt-0.5">
                {target.foodName}
              </h3>
              <p className="text-xs text-[#6B6A64] dark:text-[#8E8E98] mt-0.5">
                {target.entryId ? nd.editLoggedFood : nd.inspectAndAdjust}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B6A64] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5] dark:hover:bg-[#202024] shrink-0"
            aria-label={t.physical.closeBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {/* Quantity, Unit & Meal Controls */}
          <div className="space-y-3 pb-4 border-b border-[#E4E2DC] dark:border-[#27272A]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#161615] dark:text-[#F4F4F5]">{nd.portionAndUnit}</span>
              <span className="text-xs font-mono text-[#6B6A64] dark:text-[#8E8E98] tabular-nums">
                {nd.equivalentTo}: {Math.round(scaled.detail.loggedGrams * 10) / 10}g ({Math.round((scaled.detail.loggedGrams / Math.max(1, target.detail.baseGrams)) * 100) / 100}×)
              </span>
            </div>

            {/* Unit Segmented Selector */}
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A]">
              {(
                [
                  { id: 'g', label: 'g' },
                  { id: 'ml', label: 'ml' },
                  { id: 'oz', label: 'oz' },
                  { id: 'serving', label: nd.servingUnit },
                ] as Array<{ id: FoodUnit; label: string }>
              ).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleUnitSwitch(u.id)}
                  className={`min-h-[44px] px-2 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    unit === u.id
                      ? 'bg-[#0D7A5F] text-white dark:bg-[#2CC295] dark:text-[#111113]'
                      : 'text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5]'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>

            {/* Numeric Stepper + Quick Weight Chips */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="flex items-center gap-1.5 flex-1">
                <button
                  type="button"
                  onClick={() => stepAmount(-largeStep)}
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] text-xs font-mono font-semibold text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#F4F4F5] dark:hover:bg-[#29292E] tabular-nums whitespace-nowrap shrink-0"
                >
                  -{largeStep}
                </button>
                <button
                  type="button"
                  onClick={() => stepAmount(-smallStep)}
                  aria-label="Decrease quantity"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#F4F4F5] dark:hover:bg-[#29292E] shrink-0"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="relative flex-1 min-w-[90px]">
                  <input
                    type="number"
                    min={0.1}
                    step={unit === 'serving' || unit === 'oz' ? '0.25' : '1'}
                    value={quantity}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (Number.isFinite(val) && val >= 0) {
                        setQuantity(val);
                      } else if (e.target.value === '') {
                        setQuantity(0);
                      }
                    }}
                    className="w-full min-h-[44px] pl-3 pr-14 py-2 text-center font-mono text-base font-bold border border-[#C9C5BC] dark:border-[#3F3F46] rounded-xl tabular-nums"
                    aria-label={nd.quantityLabel}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6B6A64] dark:text-[#8E8E98] pointer-events-none">
                    {unit === 'serving' ? 'porc.' : unit}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => stepAmount(smallStep)}
                  aria-label="Increase quantity"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#F4F4F5] dark:hover:bg-[#29292E] shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepAmount(largeStep)}
                  className="min-h-[44px] px-2.5 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] text-xs font-mono font-semibold text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#F4F4F5] dark:hover:bg-[#29292E] tabular-nums whitespace-nowrap shrink-0"
                >
                  +{largeStep}
                </button>
              </div>
            </div>

            {/* Portion Presets + Target Meal */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[0.5, 1, 1.5, 2].map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => {
                      setUnit('serving');
                      setQuantity(mult);
                    }}
                    className={`min-h-[44px] sm:min-h-[40px] px-3 rounded-lg text-xs font-mono font-semibold tabular-nums whitespace-nowrap ${
                      unit === 'serving' && Math.abs(quantity - mult) < 0.01
                        ? 'bg-[#161615] text-white dark:bg-[#F4F4F5] dark:text-[#111113]'
                        : 'bg-[#F2F0EB] border border-[#E4E2DC] text-[#5C5B56] hover:bg-[#E7E4DC] dark:bg-[#202024] dark:border-[#27272A] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {mult}×
                  </button>
                ))}
                {presets.slice(1).map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setUnit(preset.unit);
                      setQuantity(preset.quantity);
                    }}
                    className="min-h-[44px] sm:min-h-[40px] px-3 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] text-xs font-mono text-[#5C5B56] hover:bg-[#E7E4DC] dark:bg-[#202024] dark:border-[#27272A] dark:text-[#A1A1AA] tabular-nums whitespace-nowrap"
                  >
                    {preset.quantity}{preset.unit}
                  </button>
                ))}
              </div>

              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
                className="min-h-[44px] px-3 py-1.5 text-xs font-semibold border border-[#C9C5BC] dark:border-[#3F3F46] rounded-xl"
                aria-label="Meal type"
              >
                <option value="breakfast">{t.physical.breakfast}</option>
                <option value="lunch">{t.physical.lunch}</option>
                <option value="dinner">{t.physical.dinner}</option>
                <option value="snack">{t.physical.snack}</option>
              </select>
            </div>
          </div>

          {/* Primary Macros Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A]">
              <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{t.physical.calories}</div>
              <div className="font-mono text-xl font-bold text-[#161615] dark:text-[#F4F4F5] tabular-nums mt-0.5">
                {scaled.calories}
                <span className="text-xs font-normal ml-1 text-[#6B6A64] dark:text-[#8E8E98]">kcal</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A]">
              <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{t.physical.protein}</div>
              <div className="font-mono text-xl font-bold text-[#0D7A5F] dark:text-[#2CC295] tabular-nums mt-0.5">
                {scaled.proteinG}g
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A]">
              <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{t.physical.carbs}</div>
              <div className="font-mono text-xl font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums mt-0.5">
                {scaled.carbsG}g
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A]">
              <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{t.physical.fats}</div>
              <div className="font-mono text-xl font-bold text-[#B45309] dark:text-[#FBBF24] tabular-nums mt-0.5">
                {scaled.fatG}g
              </div>
            </div>
          </div>

          <MacroBreakdownCard
            compact
            calories={scaled.calories}
            proteinG={scaled.proteinG}
            carbsG={scaled.carbsG}
            fatG={scaled.fatG}
            fiberG={scaled.fiberG}
            targets={dailyTargets}
            subtitle={`${scaled.formattedPortion} · ${scaled.calories} kcal`}
          />

          {/* Macro Subtypes: Carb Types + Fat Types */}
          <div className="space-y-3 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-[#161615] dark:text-[#F4F4F5]">{nd.macroSubtypes}</h4>
              {typeof scaled.detail.glycemicIndex === 'number' && scaled.detail.glycemicIndex > 0 && (
                <span className="text-xs font-mono text-[#6B6A64] dark:text-[#8E8E98] tabular-nums">
                  {nd.glycemicIndex}: {scaled.detail.glycemicIndex}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Carbs breakdown */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between font-semibold text-[#2563EB] dark:text-[#60A5FA] pb-1 border-b border-[#E4E2DC] dark:border-[#27272A]">
                  <span>{t.physical.carbs}</span>
                  <span className="font-mono tabular-nums">{scaled.carbsG}g</span>
                </div>
                <div className="flex justify-between text-[#5C5B56] dark:text-[#A1A1AA]">
                  <span>{nd.complexCarbs}</span>
                  <span className="font-mono tabular-nums">{scaled.detail.complexCarbsG}g</span>
                </div>
                <div className="flex justify-between text-[#5C5B56] dark:text-[#A1A1AA]">
                  <span>{nd.sugars}</span>
                  <span className="font-mono tabular-nums">{scaled.detail.sugarG}g</span>
                </div>
                <div className="flex justify-between text-[#5C5B56] dark:text-[#A1A1AA]">
                  <span className="capitalize">{t.physical.fiber}</span>
                  <span className="font-mono tabular-nums">{scaled.fiberG}g</span>
                </div>
              </div>

              {/* Fats breakdown */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between font-semibold text-[#B45309] dark:text-[#FBBF24] pb-1 border-b border-[#E4E2DC] dark:border-[#27272A]">
                  <span>{t.physical.fats}</span>
                  <span className="font-mono tabular-nums">{scaled.fatG}g</span>
                </div>
                <div className="flex justify-between text-[#5C5B56] dark:text-[#A1A1AA]">
                  <span>{nd.saturatedFat}</span>
                  <span className="font-mono tabular-nums">{scaled.detail.saturatedFatG}g</span>
                </div>
                <div className="flex justify-between text-[#5C5B56] dark:text-[#A1A1AA]">
                  <span>{nd.monounsaturatedFat}</span>
                  <span className="font-mono tabular-nums">{scaled.detail.monounsaturatedFatG}g</span>
                </div>
                <div className="flex justify-between text-[#5C5B56] dark:text-[#A1A1AA]">
                  <span>{nd.polyunsaturatedFat} ({nd.omega3})</span>
                  <span className="font-mono tabular-nums">
                    {scaled.detail.polyunsaturatedFatG}g ({scaled.detail.omega3G}g)
                  </span>
                </div>
                <div className="flex justify-between text-[#5C5B56] dark:text-[#A1A1AA]">
                  <span>{nd.cholesterol}</span>
                  <span className="font-mono tabular-nums">{scaled.detail.cholesterolMg} mg</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bioactives: Antioxidant % & Intrinsic Food Water */}
          <div className="space-y-3 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
            <h4 className="text-xs font-semibold text-[#161615] dark:text-[#F4F4F5]">{nd.bioactivesTitle}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Antioxidant index */}
              <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#161615] dark:text-[#F4F4F5]">
                    <ShieldCheck className="w-4 h-4 text-[#0D7A5F] dark:text-[#2CC295]" />
                    {nd.antioxidantIndex}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#0D7A5F] dark:text-[#2CC295] tabular-nums">
                    {antiPct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#E4E2DC] dark:bg-[#27272A] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0D7A5F] dark:bg-[#2CC295] transition-all"
                    style={{ width: `${antiPct}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{antiDescriptor}</div>
              </div>

              {/* Food water content */}
              <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#141417] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#161615] dark:text-[#F4F4F5]">
                    <Droplets className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
                    {nd.foodWaterContent}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                    {scaled.detail.waterG}g <span className="text-[11px] font-normal">({waterSharePct}%)</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#E4E2DC] dark:bg-[#27272A] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2563EB] dark:bg-[#60A5FA] transition-all"
                    style={{ width: `${waterSharePct}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98] tabular-nums">
                  ≈ {Math.round(scaled.detail.waterG)} ml {nd.foodWater.toLowerCase()}
                </div>
              </div>
            </div>
          </div>

          {/* Micronutrients Breakdown (Vitamins & Minerals with % DV) */}
          <div className="space-y-3 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
            <h4 className="text-xs font-semibold text-[#161615] dark:text-[#F4F4F5]">{nd.micronutrientsTitle}</h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Vitamins */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#6B6A64] dark:text-[#8E8E98]">{nd.vitaminsLabel}</div>
                {vitamins.map((m) => {
                  const pct = m.dv > 0 ? Math.min(100, Math.round((m.val / m.dv) * 100)) : 0;
                  return (
                    <div key={m.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#5C5B56] dark:text-[#A1A1AA]">{m.label}</span>
                        <span className="font-mono tabular-nums text-[#161615] dark:text-[#F4F4F5]">
                          {m.val} {m.unit}
                          <span className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98] ml-1.5">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E4E2DC] dark:bg-[#27272A] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0D7A5F] dark:bg-[#2CC295]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Minerals */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-[#6B6A64] dark:text-[#8E8E98]">{nd.mineralsLabel}</div>
                {minerals.map((m) => {
                  const pct = m.dv > 0 ? Math.min(100, Math.round((m.val / m.dv) * 100)) : 0;
                  return (
                    <div key={m.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#5C5B56] dark:text-[#A1A1AA]">{m.label}</span>
                        <span className="font-mono tabular-nums text-[#161615] dark:text-[#F4F4F5]">
                          {m.val} {m.unit}
                          <span className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98] ml-1.5">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#E4E2DC] dark:bg-[#27272A] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#B45309] dark:bg-[#FBBF24]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Modal Footer */}
        <div className="px-5 pt-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:py-3.5 border-t border-[#E4E2DC] dark:border-[#27272A] bg-[#F2F0EB] dark:bg-[#141417] space-y-2.5">
          {saveError && (
            <div className="flex items-center gap-2 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E2DC] bg-white text-xs font-semibold text-[#5C5B56] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#A1A1AA] dark:hover:bg-[#29292E] whitespace-nowrap"
          >
            {t.physical.closeBtn}
          </button>
          <button
            type="button"
            disabled={saving || quantity <= 0}
            onClick={handleSave}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0D7A5F] text-white hover:bg-[#0A664F] dark:bg-[#2CC295] dark:text-[#111113] text-xs font-semibold dark:hover:bg-[#25A882] disabled:opacity-50 whitespace-nowrap tabular-nums"
          >
            {saving
              ? '...'
              : target.entryId
                ? `${nd.saveChanges} · ${scaled.calories} kcal`
                : `+ ${t.physical.addToMeal} · ${scaled.calories} kcal`}
          </button>
          </div>
        </div>
      </div>
    </div>
  );
};
