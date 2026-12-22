import React, { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { ApiError, apiRequest } from '../../lib/api.ts';
import type { FoodCategory } from '../../lib/nutrition/foodDatabase.ts';
import { inferNutritionDetail } from '../../lib/nutrition/nutritionMetrics.ts';
import type { CustomFoodItem, NutritionDetail } from '../../types/domain.ts';
import { Panel } from '../ui/Primitives.tsx';

export const FOOD_CATEGORIES: Array<FoodCategory | 'all' | 'custom'> = [
  'all',
  'custom',
  'protein',
  'carbs',
  'dairy',
  'fruit',
  'vegetable',
  'fats',
  'legumes',
  'dishes',
  'drinks',
  'snacks',
];

interface CustomFoodFormProps {
  onClose: () => void;
  onCreated: (created: CustomFoodItem) => void;
  onError: (message: string | null) => void;
}

export const CustomFoodForm: React.FC<CustomFoodFormProps> = ({
  onClose,
  onCreated,
  onError,
}) => {
  const { setData } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();

  const [showAdvFoodFields, setShowAdvFoodFields] = useState(false);
  const [fName, setFName] = useState('');
  const [fBrand, setFBrand] = useState('');
  const [fCat, setFCat] = useState<FoodCategory>('protein');
  const [fServing, setFServing] = useState('100g');
  const [fCalories, setFCalories] = useState('');
  const [fProtein, setFProtein] = useState('');
  const [fCarbs, setFCarbs] = useState('');
  const [fFat, setFFat] = useState('');
  const [fFiber, setFFiber] = useState('');
  const [fSugar, setFSugar] = useState('');
  const [fSatFat, setFSatFat] = useState('');
  const [fWaterG, setFWaterG] = useState('');
  const [fAntioxidantPct, setFAntioxidantPct] = useState('');
  const [fVitCMg, setFVitCMg] = useState('');
  const [fIronMg, setFIronMg] = useState('');
  const [fCalciumMg, setFCalciumMg] = useState('');
  const [fPotassiumMg, setFPotassiumMg] = useState('');
  const [fSodiumMg, setFSodiumMg] = useState('');
  const [fAliases, setFAliases] = useState('');
  const [savingFood, setSavingFood] = useState(false);

  const handleSaveCustomFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim()) return;
    setSavingFood(true);
    onError(null);
    try {
      const kcal = Math.max(0, Math.round(Number(fCalories) || 0));
      const prot = Number(fProtein) || 0;
      const carb = Number(fCarbs) || 0;
      const fat = Number(fFat) || 0;
      const fib = Number(fFiber) || 0;
      const inferred = inferNutritionDetail({
        foodName: fName.trim(),
        category: fCat,
        servingLabel: fServing.trim() || '100g',
        calories: kcal,
        proteinG: prot,
        carbsG: carb,
        fatG: fat,
        fiberG: fib,
      });
      const customSugar = fSugar !== '' ? Math.max(0, Number(fSugar) || 0) : inferred.sugarG;
      const customSat = fSatFat !== '' ? Math.max(0, Number(fSatFat) || 0) : inferred.saturatedFatG;
      const detail: NutritionDetail = {
        ...inferred,
        sugarG: customSugar,
        complexCarbsG: Math.max(0, Math.round((carb - fib - customSugar) * 10) / 10),
        saturatedFatG: customSat,
        waterG: fWaterG !== '' ? Math.max(0, Number(fWaterG) || 0) : inferred.waterG,
        antioxidantPct:
          fAntioxidantPct !== ''
            ? Math.max(0, Math.min(100, Math.round(Number(fAntioxidantPct) || 0)))
            : inferred.antioxidantPct,
        micronutrients: {
          ...inferred.micronutrients,
          vitaminCMg: fVitCMg !== '' ? Math.max(0, Number(fVitCMg) || 0) : inferred.micronutrients.vitaminCMg,
          ironMg: fIronMg !== '' ? Math.max(0, Number(fIronMg) || 0) : inferred.micronutrients.ironMg,
          calciumMg: fCalciumMg !== '' ? Math.max(0, Number(fCalciumMg) || 0) : inferred.micronutrients.calciumMg,
          potassiumMg: fPotassiumMg !== '' ? Math.max(0, Number(fPotassiumMg) || 0) : inferred.micronutrients.potassiumMg,
          sodiumMg: fSodiumMg !== '' ? Math.max(0, Number(fSodiumMg) || 0) : inferred.micronutrients.sodiumMg,
        },
      };

      const created = await apiRequest<CustomFoodItem>('/api/physical/foods', {
        method: 'POST',
        body: JSON.stringify({
          name: fName.trim(),
          brand: fBrand.trim(),
          category: fCat,
          servingSize: fServing.trim() || '100g',
          calories: kcal,
          proteinG: prot,
          carbsG: carb,
          fatG: fat,
          fiberG: fib,
          language,
          aliasesJson: fAliases
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          nutritionDetail: detail,
        }),
      });
      setData((prev) => (prev ? { ...prev, customFoods: [created, ...prev.customFoods] } : prev));
      setFName('');
      setFBrand('');
      setFCalories('');
      setFProtein('');
      setFCarbs('');
      setFFat('');
      setFFiber('');
      setFSugar('');
      setFSatFat('');
      setFWaterG('');
      setFAntioxidantPct('');
      setFVitCMg('');
      setFIronMg('');
      setFCalciumMg('');
      setFPotassiumMg('');
      setFSodiumMg('');
      setFAliases('');
      onCreated(created);
    } catch (err: unknown) {
      const apiErr = err as { status?: number; code?: string; message?: string };
      const isProRequired =
        (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) ||
        apiErr?.code === 'PRO_REQUIRED';
      if (isProRequired) {
        openPaywall('limits');
        return;
      }
      onError(apiErr?.message || t.physicalSuite.nutrition.catalog.saveCustomFoodError);
    } finally {
      setSavingFood(false);
    }
  };

  return (
    <Panel className="p-4 sm:p-5 space-y-3 border-teal-deep/50 dark:border-teal-muted/50">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-[#161615] dark:text-ivory">{t.physical.createFood}</h3>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center text-xs text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
        >
          {t.physical.closeBtn}
        </button>
      </div>
      <form onSubmit={handleSaveCustomFood} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            required
            value={fName}
            onChange={(e) => setFName(e.target.value)}
            placeholder={t.physical.foodName}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          />
          <input
            type="text"
            value={fBrand}
            onChange={(e) => setFBrand(e.target.value)}
            placeholder={t.physical.brandOptional}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          />
          <select
            value={fCat}
            onChange={(e) => setFCat(e.target.value as FoodCategory)}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          >
            {FOOD_CATEGORIES.filter((c) => c !== 'all' && c !== 'custom').map((c) => (
              <option key={c} value={c}>
                {t.physical.categories[c] || c}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          <input
            type="text"
            required
            value={fServing}
            onChange={(e) => setFServing(e.target.value)}
            placeholder={t.physical.servingSize}
            className="col-span-2 min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          />
          <input
            type="number"
            min={0}
            required
            value={fCalories}
            onChange={(e) => setFCalories(e.target.value)}
            placeholder="kcal"
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={0}
            step="0.1"
            value={fProtein}
            onChange={(e) => setFProtein(e.target.value)}
            placeholder={`${t.physical.protein} (g)`}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={0}
            step="0.1"
            value={fCarbs}
            onChange={(e) => setFCarbs(e.target.value)}
            placeholder={`${t.physical.carbs} (g)`}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="number"
            min={0}
            step="0.1"
            value={fFat}
            onChange={(e) => setFFat(e.target.value)}
            placeholder={`${t.physical.fats} (g)`}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="number"
            min={0}
            step="0.1"
            value={fFiber}
            onChange={(e) => setFFiber(e.target.value)}
            placeholder={`${t.physical.fiber} (g)`}
            className="min-h-[44px] px-3 py-2 text-sm border rounded-xl tabular-nums"
          />
          <input
            type="text"
            value={fAliases}
            onChange={(e) => setFAliases(e.target.value)}
            placeholder="Keywords / other languages (comma-separated)"
            className="sm:col-span-2 min-h-[44px] px-3 py-2 text-sm border rounded-xl"
          />
          <button
            type="submit"
            disabled={savingFood}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7] disabled:opacity-50"
          >
            {t.physical.saveCustomFood}
          </button>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowAdvFoodFields((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-1 text-xs font-medium text-teal-deep dark:text-teal-muted hover:underline"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.physical.nutritionDetail.advancedOptional}</span>
            {showAdvFoodFields ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showAdvFoodFields && (
            <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2">
              <input
                type="number"
                min={0}
                step="0.1"
                value={fSugar}
                onChange={(e) => setFSugar(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.sugars} (g)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                step="0.1"
                value={fSatFat}
                onChange={(e) => setFSatFat(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.saturatedFat} (g)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                step="0.1"
                value={fWaterG}
                onChange={(e) => setFWaterG(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.foodWaterContent} (g)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={fAntioxidantPct}
                onChange={(e) => setFAntioxidantPct(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.antioxidantIndex} (0-100)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                step="0.1"
                value={fVitCMg}
                onChange={(e) => setFVitCMg(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.vitC} (mg)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                step="0.1"
                value={fIronMg}
                onChange={(e) => setFIronMg(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.iron} (mg)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={fCalciumMg}
                onChange={(e) => setFCalciumMg(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.calcium} (mg)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={fPotassiumMg}
                onChange={(e) => setFPotassiumMg(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.potassium} (mg)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={fSodiumMg}
                onChange={(e) => setFSodiumMg(e.target.value)}
                placeholder={`${t.physical.nutritionDetail.sodium} (mg)`}
                className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
              />
            </div>
          )}
        </div>
      </form>
    </Panel>
  );
};
