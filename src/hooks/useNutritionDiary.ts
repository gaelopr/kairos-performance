import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useNutritionCatalogs } from './useNutritionCatalogs.ts';
import { apiRequest } from '../lib/api.ts';
import {
  aggregateDailyNutrition,
  computeMacroBreakdown,
  getEntryNutritionDetail,
  getFoodDetailForMultilingual,
  scaleNutritionSnapshot,
} from '../lib/nutrition/nutritionMetrics.ts';
import { dayKeyForUser, shiftIsoDate } from '../lib/utils/day.ts';
import { todayIso } from '../lib/utils/format.ts';
import type { FoodInspectorTarget } from '../components/physical/FoodDetailModal.tsx';
import type {
  MealPlanItem,
  NutritionDetail,
  NutritionEntryItem,
  UserAchievementItem,
  WorkspacePatch,
} from '../types/domain.ts';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface CopiedNutritionTemplate {
  mealType: MealType;
  foodName: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  waterMl: number;
  notes: string;
  nutritionDetail?: NutritionDetail | null;
}

const DAY_CLIPBOARD_KEY = 'pe_nutrition_day_clipboard';
const MEAL_CLIPBOARD_KEY = 'pe_nutrition_meal_clipboard';

function readStoredClipboard<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStoredClipboard(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function normalizeEntryToInspectorTarget(item: NutritionEntryItem): FoodInspectorTarget {
  const entryDetail = getEntryNutritionDetail(item);
  const baseName = item.foodName.replace(/\s*\([^)]*\)\s*$/, '').trim() || item.foodName;
  const baseGrams = Math.max(1, entryDetail.baseGrams || entryDetail.loggedGrams || 100);
  const loggedGrams = Math.max(1, entryDetail.loggedGrams || baseGrams);
  const factor = loggedGrams / baseGrams;
  const safeFactor = factor > 0.01 ? factor : 1;
  const r1 = (v: number) => Math.max(0, Math.round((v / safeFactor) * 10) / 10);
  const r2 = (v: number) => Math.max(0, Math.round((v / safeFactor) * 100) / 100);
  const r0 = (v: number) => Math.max(0, Math.round(v / safeFactor));

  const m = entryDetail.micronutrients;
  const baseDetail: NutritionDetail =
    Math.abs(safeFactor - 1) < 0.001
      ? entryDetail
      : {
          ...entryDetail,
          baseGrams,
          loggedGrams: baseGrams,
          quantity: 1,
          unit: 'serving',
          sugarG: r1(entryDetail.sugarG),
          complexCarbsG: r1(entryDetail.complexCarbsG),
          saturatedFatG: r1(entryDetail.saturatedFatG),
          monounsaturatedFatG: r1(entryDetail.monounsaturatedFatG),
          polyunsaturatedFatG: r1(entryDetail.polyunsaturatedFatG),
          omega3G: r2(entryDetail.omega3G),
          cholesterolMg: r0(entryDetail.cholesterolMg),
          waterG: r1(entryDetail.waterG),
          micronutrients: {
            vitaminAMcg: r1(m.vitaminAMcg),
            vitaminCMg: r1(m.vitaminCMg),
            vitaminDMcg: r1(m.vitaminDMcg),
            vitaminEMg: r1(m.vitaminEMg),
            vitaminB12Mcg: r2(m.vitaminB12Mcg),
            folateMcg: r1(m.folateMcg),
            calciumMg: r0(m.calciumMg),
            ironMg: r1(m.ironMg),
            magnesiumMg: r0(m.magnesiumMg),
            potassiumMg: r0(m.potassiumMg),
            zincMg: r1(m.zincMg),
            sodiumMg: r0(m.sodiumMg),
          },
        };

  return {
    entryId: item.id,
    foodName: baseName,
    category: entryDetail.category || 'custom',
    baseServingLabel: entryDetail.servingLabel || `${baseGrams}g`,
    calories: r0(item.calories),
    proteinG: r1(item.proteinG),
    carbsG: r1(item.carbsG),
    fatG: r1(item.fatG),
    fiberG: r1(item.fiberG),
    detail: baseDetail,
    initialQuantity: entryDetail.quantity || loggedGrams,
    initialUnit: entryDetail.unit || 'g',
    initialMeal: (['breakfast', 'lunch', 'dinner', 'snack'].includes(item.mealType)
      ? item.mealType
      : 'lunch') as MealType,
  };
}

export function useNutritionDiary() {
  const { data, setData, syncWorkspaceSilent, ensureDomainHistory } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { catalogs } = useNutritionCatalogs();
  const today = todayIso(timezone);
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const [confirmClearTarget, setConfirmClearTarget] = useState<'day' | MealType | null>(null);
  const [dayClipboard, setDayClipboard] = useState<{ sourceDate: string; items: CopiedNutritionTemplate[] } | null>(
    () => readStoredClipboard(DAY_CLIPBOARD_KEY)
  );
  const [mealClipboard, setMealClipboard] = useState<{ label: string; items: CopiedNutritionTemplate[] } | null>(
    () => readStoredClipboard(MEAL_CLIPBOARD_KEY)
  );
  const [newlyUnlockedKeys, setNewlyUnlockedKeys] = useState<string[]>([]);
  const [selectedEntryIds, setSelectedEntryIds] = useState<number[]>([]);
  const [savingTargets, setSavingTargets] = useState(false);

  useEffect(() => {
    if (!data) return;
    const cutoff30 = shiftIsoDate(dayKeyForUser(data.profile), -29);
    if (selectedDate < cutoff30) {
      const cutoff365 = shiftIsoDate(dayKeyForUser(data.profile), -364);
      void ensureDomainHistory(
        'physical',
        selectedDate < cutoff365 ? { all: true } : { days: 365 }
      );
    }
  }, [selectedDate, data, ensureDomainHistory]);

  const dateStrip = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => shiftIsoDate(today, i - 5));
  }, [today]);

  const dayData = useMemo(() => {
    if (!data) return null;
    const entries = data.nutritionEntries.filter((n) => n.loggedOn === selectedDate);
    const foodEntries = entries.filter(
      (n) => !(n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water')
    );
    const waterEntries = entries.filter((n) => n.waterMl > 0);

    const totalCals = foodEntries.reduce((s, n) => s + n.calories, 0);
    const totalProt = Math.round(foodEntries.reduce((s, n) => s + n.proteinG, 0) * 10) / 10;
    const totalCarbs = Math.round(foodEntries.reduce((s, n) => s + n.carbsG, 0) * 10) / 10;
    const totalFat = Math.round(foodEntries.reduce((s, n) => s + n.fatG, 0) * 10) / 10;
    const totalFiber = Math.round(foodEntries.reduce((s, n) => s + n.fiberG, 0) * 10) / 10;
    const totalWater = waterEntries.reduce((s, n) => s + n.waterMl, 0);
    const dailyAggregate = aggregateDailyNutrition(foodEntries);
    const totalHydrationWithFood = totalWater + dailyAggregate.foodWaterG;

    const byMeal: Record<MealType, NutritionEntryItem[]> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [],
    };
    for (const item of foodEntries) {
      byMeal[item.mealType]?.push(item);
    }

    const datesWithLogs = new Set(data.nutritionEntries.map((n) => n.loggedOn));
    const shoppingList = Array.from(
      new Set(data.mealPlans.flatMap((mp) => mp.ingredients.map((i) => i.trim()).filter(Boolean)))
    );

    return {
      entries,
      foodEntries,
      waterEntries,
      totalCals,
      totalProt,
      totalCarbs,
      totalFat,
      totalFiber,
      totalWater,
      dailyAggregate,
      totalHydrationWithFood,
      byMeal,
      datesWithLogs,
      shoppingList,
    };
  }, [data, selectedDate]);

  const previousLoggedDates = useMemo(() => {
    if (!data) return [];
    const byDate = new Map<string, { count: number; calories: number }>();
    for (const n of data.nutritionEntries) {
      if (n.loggedOn >= selectedDate) continue;
      if (n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water') continue;
      const cur = byDate.get(n.loggedOn) ?? { count: 0, calories: 0 };
      cur.count += 1;
      cur.calories += n.calories;
      byDate.set(n.loggedOn, cur);
    }
    return Array.from(byDate.entries())
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([date, stats]) => ({ date, ...stats }));
  }, [data, selectedDate]);

  const calTarget = data?.preferences.dailyCalorieTarget || 2200;
  const protTarget = data?.preferences.dailyProteinTarget || 140;
  const carbsTarget = data?.preferences.dailyCarbsTarget || 240;
  const fatTarget = data?.preferences.dailyFatTarget || 70;
  const dailyTargets = {
    calories: calTarget,
    proteinG: protTarget,
    carbsG: carbsTarget,
    fatG: fatTarget,
  };

  const dailyEnergyBreakdown = computeMacroBreakdown(
    {
      calories: dayData?.totalCals ?? 0,
      proteinG: dayData?.totalProt ?? 0,
      carbsG: dayData?.totalCarbs ?? 0,
      fatG: dayData?.totalFat ?? 0,
      fiberG: dayData?.totalFiber ?? 0,
    },
    dailyTargets
  );

  const selectedIdSet = useMemo(() => new Set(selectedEntryIds), [selectedEntryIds]);
  const selectedFoodEntries = useMemo(
    () => (dayData?.foodEntries ?? []).filter((entry) => selectedIdSet.has(entry.id)),
    [dayData?.foodEntries, selectedIdSet]
  );

  const selectedTotals = useMemo(
    () =>
      selectedFoodEntries.reduce(
        (acc, item) => ({
          calories: acc.calories + item.calories,
          proteinG: Math.round((acc.proteinG + item.proteinG) * 10) / 10,
          carbsG: Math.round((acc.carbsG + item.carbsG) * 10) / 10,
          fatG: Math.round((acc.fatG + item.fatG) * 10) / 10,
          fiberG: Math.round((acc.fiberG + item.fiberG) * 10) / 10,
        }),
        { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 }
      ),
    [selectedFoodEntries]
  );

  const selectDate = (iso: string) => {
    setSelectedDate(iso);
    setSelectedEntryIds([]);
    setConfirmClearTarget(null);
  };

  const toggleSelectEntry = (id: number) => {
    setSelectedEntryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectMeal = (mealItems: NutritionEntryItem[]) => {
    const mealIds = mealItems.map((i) => i.id);
    if (mealIds.length === 0) return;
    const allSelected = mealIds.every((id) => selectedIdSet.has(id));
    setSelectedEntryIds((prev) =>
      allSelected
        ? prev.filter((id) => !mealIds.includes(id))
        : Array.from(new Set([...prev, ...mealIds]))
    );
  };

  const logEntry = async (payload: {
    mealType: MealType;
    foodName: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    fiberG: number;
    waterMl?: number;
    notes?: string;
    nutritionDetail?: NutritionDetail | null;
  }) => {
    const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
      method: 'POST',
      body: JSON.stringify({
        loggedOn: selectedDate,
        mealType: payload.mealType,
        foodName: payload.foodName,
        calories: Math.max(0, Math.round(payload.calories)),
        proteinG: Math.max(0, Math.round(payload.proteinG * 10) / 10),
        carbsG: Math.max(0, Math.round(payload.carbsG * 10) / 10),
        fatG: Math.max(0, Math.round(payload.fatG * 10) / 10),
        fiberG: Math.max(0, Math.round(payload.fiberG * 10) / 10),
        waterMl: payload.waterMl ?? 0,
        notes: payload.notes ?? '',
        ...(payload.nutritionDetail ? { nutritionDetail: payload.nutritionDetail } : {}),
      }),
    });
    const evalRes = await apiRequest<{
      achievements: UserAchievementItem[];
      newlyUnlocked: string[];
    }>('/api/physical/achievements/evaluate', { method: 'POST' }).catch(() => null);
    setData((prev) =>
      prev
        ? {
            ...prev,
            nutritionEntries: [created, ...prev.nutritionEntries],
            ...(evalRes?.achievements ? { achievements: evalRes.achievements } : {}),
          }
        : prev
    );
    if (evalRes?.newlyUnlocked && evalRes.newlyUnlocked.length > 0) {
      setNewlyUnlockedKeys(evalRes.newlyUnlocked);
    }
    void syncWorkspaceSilent();
    return created;
  };

  const updateEntry = async (
    id: number,
    payload: {
      mealType: MealType;
      foodName: string;
      calories: number;
      proteinG: number;
      carbsG: number;
      fatG: number;
      fiberG: number;
      nutritionDetail: NutritionDetail;
    }
  ) => {
    const updated = await apiRequest<NutritionEntryItem>(`/api/physical/nutrition/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        mealType: payload.mealType,
        foodName: payload.foodName,
        calories: Math.max(0, Math.round(payload.calories)),
        proteinG: Math.max(0, Math.round(payload.proteinG * 10) / 10),
        carbsG: Math.max(0, Math.round(payload.carbsG * 10) / 10),
        fatG: Math.max(0, Math.round(payload.fatG * 10) / 10),
        fiberG: Math.max(0, Math.round(payload.fiberG * 10) / 10),
        nutritionDetail: payload.nutritionDetail,
      }),
    });
    setData((prev) =>
      prev
        ? {
            ...prev,
            nutritionEntries: prev.nutritionEntries.map((x) => (x.id === id ? updated : x)),
          }
        : prev
    );
    return updated;
  };

  const handleDeleteEntry = async (id: number) => {
    setActionError(null);
    try {
      await apiRequest(`/api/physical/nutrition/${id}`, { method: 'DELETE' });
      setData((prev) =>
        prev ? { ...prev, nutritionEntries: prev.nutritionEntries.filter((x) => x.id !== id) } : prev
      );
      void syncWorkspaceSilent();
    } catch (err: any) {
      setActionError(err?.message || t.physicalSuite.nutrition.diaryErrors.deleteEntryError);
    }
  };

  const toTemplate = (entry: NutritionEntryItem): CopiedNutritionTemplate => ({
    mealType: entry.mealType,
    foodName: entry.foodName,
    calories: entry.calories,
    proteinG: entry.proteinG,
    carbsG: entry.carbsG,
    fatG: entry.fatG,
    fiberG: entry.fiberG,
    waterMl: entry.waterMl,
    notes: entry.notes || '',
    nutritionDetail: entry.nutritionDetail ?? null,
  });

  const batchLogTemplates = async (
    templates: CopiedNutritionTemplate[],
    targetDate: string,
    overrideMealType?: MealType
  ) => {
    if (templates.length === 0) return [];
    setBatchBusy(true);
    setActionError(null);
    setActionNotice(null);
    try {
      const payloadItems = templates.slice(0, 40).map((item) => ({
        loggedOn: targetDate,
        mealType: overrideMealType ?? item.mealType,
        foodName: item.foodName,
        calories: Math.max(0, Math.round(item.calories)),
        proteinG: Math.max(0, Math.round(item.proteinG * 10) / 10),
        carbsG: Math.max(0, Math.round(item.carbsG * 10) / 10),
        fatG: Math.max(0, Math.round(item.fatG * 10) / 10),
        fiberG: Math.max(0, Math.round(item.fiberG * 10) / 10),
        waterMl: item.waterMl ?? 0,
        notes: item.notes ?? '',
        ...(item.nutritionDetail ? { nutritionDetail: item.nutritionDetail } : {}),
      }));
      const res = await apiRequest<{
        created: NutritionEntryItem[];
        achievements?: UserAchievementItem[];
        newlyUnlocked?: string[];
      }>('/api/physical/nutrition/batch', {
        method: 'POST',
        body: JSON.stringify({ items: payloadItems }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              nutritionEntries: [...res.created, ...prev.nutritionEntries],
              ...(res.achievements ? { achievements: res.achievements } : {}),
            }
          : prev
      );
      if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
        setNewlyUnlockedKeys(res.newlyUnlocked);
      }
      void syncWorkspaceSilent();
      return res.created;
    } catch (err: any) {
      setActionError(err?.message || t.physicalSuite.nutrition.diaryErrors.copyRepeatError);
      return [];
    } finally {
      setBatchBusy(false);
    }
  };

  const getFoodItemsForDate = (dateIso: string) =>
    (data?.nutritionEntries ?? []).filter(
      (n) =>
        n.loggedOn === dateIso &&
        !(n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water')
    );

  const handleCopyFromDate = async (sourceDate: string) => {
    if (!sourceDate) return;
    const sourceItems = getFoodItemsForDate(sourceDate).map(toTemplate);
    if (sourceItems.length === 0) {
      setActionError(t.physical.mealActions.noPrevDayData);
      return;
    }
    const created = await batchLogTemplates(sourceItems, selectedDate);
    if (created.length > 0) {
      setActionNotice(`${t.physical.mealActions.repeatedDayNotice} ${sourceDate} (${created.length})`);
    }
  };

  const handleRepeatPreviousDay = async () => {
    const yesterday = shiftIsoDate(selectedDate, -1);
    const yesterdayItems = getFoodItemsForDate(yesterday);
    const sourceDate = yesterdayItems.length > 0 ? yesterday : previousLoggedDates[0]?.date;
    if (!sourceDate) {
      setActionError(t.physical.mealActions.noPrevDayData);
      return;
    }
    await handleCopyFromDate(sourceDate);
  };

  const handleCopyDay = () => {
    if (!dayData || dayData.foodEntries.length === 0) return;
    const nextClip = {
      sourceDate: selectedDate,
      items: dayData.foodEntries.map(toTemplate),
    };
    setDayClipboard(nextClip);
    writeStoredClipboard(DAY_CLIPBOARD_KEY, nextClip);
    setActionError(null);
    setActionNotice(`${t.physical.mealActions.copiedDayNotice} (${selectedDate} · ${nextClip.items.length})`);
  };

  const handlePasteDay = async () => {
    if (!dayClipboard || dayClipboard.items.length === 0) return;
    const created = await batchLogTemplates(dayClipboard.items, selectedDate);
    if (created.length > 0) {
      setActionNotice(`${t.physical.mealActions.pastedNotice} (${created.length})`);
    }
  };

  const handleRepeatMeal = async (mealType: MealType) => {
    const prevDatesForMeal = Array.from(
      new Set(
        (data?.nutritionEntries ?? [])
          .filter(
            (n) =>
              n.loggedOn < selectedDate &&
              n.mealType === mealType &&
              !(n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water')
          )
          .map((n) => n.loggedOn)
      )
    ).sort((a, b) => (a < b ? 1 : -1));

    const sourceDate = prevDatesForMeal[0];
    if (!sourceDate) {
      setActionError(t.physical.mealActions.noPrevMealData);
      return;
    }
    const items = (data?.nutritionEntries ?? [])
      .filter(
        (n) =>
          n.loggedOn === sourceDate &&
          n.mealType === mealType &&
          !(n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water')
      )
      .map(toTemplate);
    const created = await batchLogTemplates(items, selectedDate, mealType);
    if (created.length > 0) {
      setActionNotice(`${t.physical.mealActions.repeatedMealNotice} ${sourceDate} (${created.length})`);
    }
  };

  const handleCopyMeal = (mealType: MealType, label: string) => {
    if (!dayData) return;
    const items = dayData.byMeal[mealType].map(toTemplate);
    if (items.length === 0) return;
    const nextClip = { label, items };
    setMealClipboard(nextClip);
    writeStoredClipboard(MEAL_CLIPBOARD_KEY, nextClip);
    setActionError(null);
    setActionNotice(`${t.physical.mealActions.copiedMealNotice}: ${label} (${items.length})`);
  };

  const handleCopySingleItem = (item: NutritionEntryItem) => {
    const nextClip = { label: item.foodName, items: [toTemplate(item)] };
    setMealClipboard(nextClip);
    writeStoredClipboard(MEAL_CLIPBOARD_KEY, nextClip);
    setActionError(null);
    setActionNotice(`${t.physical.mealActions.copiedItemNotice}: ${item.foodName}`);
  };

  const handlePasteMeal = async (targetMeal: MealType) => {
    if (!mealClipboard || mealClipboard.items.length === 0) return;
    const created = await batchLogTemplates(mealClipboard.items, selectedDate, targetMeal);
    if (created.length > 0) {
      setActionNotice(`${t.physical.mealActions.pastedNotice} (${created.length})`);
    }
  };

  const handleDuplicateEntry = async (item: NutritionEntryItem) => {
    const created = await batchLogTemplates([toTemplate(item)], selectedDate, item.mealType);
    if (created.length > 0) {
      setActionNotice(`+1× ${item.foodName}`);
    }
  };

  const handleClearScope = async (target: 'day' | MealType) => {
    setBatchBusy(true);
    setActionError(null);
    setActionNotice(null);
    try {
      const res = await apiRequest<{ deletedIds: number[] }>('/api/physical/nutrition/clear', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: selectedDate,
          ...(target !== 'day' ? { mealType: target } : {}),
        }),
      });
      const removed = new Set(res.deletedIds);
      setData((prev) =>
        prev
          ? {
              ...prev,
              nutritionEntries: prev.nutritionEntries.filter((x) => !removed.has(x.id)),
            }
          : prev
      );
      setConfirmClearTarget(null);
      void syncWorkspaceSilent();
    } catch (err: any) {
      setActionError(err?.message || t.physicalSuite.nutrition.diaryErrors.clearEntriesError);
    } finally {
      setBatchBusy(false);
    }
  };

  const handleQuickAddWater = async (ml: number) => {
    setActionError(null);
    try {
      await logEntry({
        mealType: 'snack',
        foodName: 'Water',
        calories: 0,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        fiberG: 0,
        waterMl: ml,
      });
    } catch (err: any) {
      setActionError(err.message || t.physicalSuite.nutrition.diaryErrors.logHydrationError);
    }
  };

  const saveTargets = async (targets: {
    dailyCalorieTarget: number;
    dailyProteinTarget: number;
    dailyCarbsTarget: number;
    dailyFatTarget: number;
  }): Promise<boolean> => {
    setSavingTargets(true);
    setActionError(null);
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          preferences: {
            dailyCalorieTarget: Math.max(800, targets.dailyCalorieTarget || 2200),
            dailyProteinTarget: Math.max(20, targets.dailyProteinTarget || 140),
            dailyCarbsTarget: Math.max(20, targets.dailyCarbsTarget || 240),
            dailyFatTarget: Math.max(15, targets.dailyFatTarget || 70),
          },
        }),
      });
      setData((prev) => (prev ? { ...prev, ...updated } : prev));
      return true;
    } catch (err: any) {
      setActionError(err?.message || t.physicalSuite.nutrition.diaryErrors.saveTargetsError);
      return false;
    } finally {
      setSavingTargets(false);
    }
  };

  const addMealPlan = async (payload: {
    dayOfWeek: string;
    mealType: MealType;
    mealName: string;
    calories: number;
    ingredients: string[];
  }): Promise<boolean> => {
    setActionError(null);
    try {
      const created = await apiRequest<MealPlanItem>('/api/physical/meal-plans', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setData((prev) => (prev ? { ...prev, mealPlans: [...prev.mealPlans, created] } : prev));
      return true;
    } catch (err: any) {
      setActionError(err?.message || t.physicalSuite.nutrition.diaryErrors.saveMealPlanError);
      return false;
    }
  };

  const deleteMealPlan = async (id: number) => {
    setActionError(null);
    try {
      await apiRequest(`/api/physical/meal-plans/${id}`, { method: 'DELETE' });
      setData((prev) =>
        prev ? { ...prev, mealPlans: prev.mealPlans.filter((x) => x.id !== id) } : prev
      );
    } catch (err: any) {
      setActionError(err?.message || t.physicalSuite.nutrition.diaryErrors.deleteMealPlanError);
    }
  };

  const buildCompleteDayCombos = () => {
    if (!dayData || !catalogs) return null;
    const remKcal = Math.max(0, calTarget - dayData.totalCals);
    const remProt = Math.max(0, Math.round((protTarget - dayData.totalProt) * 10) / 10);
    const remCarbs = Math.max(0, Math.round((carbsTarget - dayData.totalCarbs) * 10) / 10);
    const remFat = Math.max(0, Math.round((fatTarget - dayData.totalFat) * 10) / 10);

    const byId = catalogs.foodsById;
    const recipesSpec: Array<{
      id: string;
      title: string;
      itemIds: Array<{ id: string; weight: number }>;
    }> = [
      {
        id: 'high-protein',
        title: t.physicalSuite.nutrition.combos.highProtein,
        itemIds: [
          { id: 'greek-yogurt', weight: 0.45 },
          { id: 'whey-scoop', weight: 0.35 },
          { id: 'almonds-30', weight: 0.2 },
        ],
      },
      {
        id: 'balanced-plate',
        title: t.physicalSuite.nutrition.combos.balancedPlate,
        itemIds: [
          { id: 'chicken-breast', weight: 0.42 },
          { id: 'oats-50', weight: 0.33 },
          { id: 'avocado-half', weight: 0.25 },
        ],
      },
      {
        id: 'evening-recovery',
        title: t.physicalSuite.nutrition.combos.eveningRecovery,
        itemIds: [
          { id: 'cottage-cheese', weight: 0.45 },
          { id: 'banana-1', weight: 0.3 },
          { id: 'almonds-30', weight: 0.25 },
        ],
      },
    ];

    const targetComboKcal = Math.max(220, remKcal);
    const combos = recipesSpec
      .map((spec) => {
        const items = spec.itemIds
          .map(({ id, weight }) => {
            const food = byId.get(id);
            if (!food) return null;
            const targetItemKcal = targetComboKcal * weight;
            const rawMult = food.calories > 0 ? targetItemKcal / food.calories : 1;
            const mult = Math.max(0.5, Math.min(2.5, Math.round(rawMult * 4) / 4));
            const baseDetail = getFoodDetailForMultilingual(food);
            const scaled = scaleNutritionSnapshot(
              {
                calories: food.calories,
                proteinG: food.proteinG,
                carbsG: food.carbsG,
                fatG: food.fatG,
                fiberG: food.fiberG,
                detail: baseDetail,
              },
              mult,
              'serving'
            );
            const localizedName = catalogs.getLocalizedFoodName(food, language);
            return {
              food,
              mult,
              displayName: `${localizedName} (${mult !== 1 ? `${mult}× ` : ''}${food.servingLabel})`,
              calories: scaled.calories,
              proteinG: scaled.proteinG,
              carbsG: scaled.carbsG,
              fatG: scaled.fatG,
              fiberG: scaled.fiberG,
              detail: scaled.detail,
            };
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x));

        const totals = items.reduce(
          (acc, it) => ({
            calories: acc.calories + it.calories,
            proteinG: Math.round((acc.proteinG + it.proteinG) * 10) / 10,
            carbsG: Math.round((acc.carbsG + it.carbsG) * 10) / 10,
            fatG: Math.round((acc.fatG + it.fatG) * 10) / 10,
          }),
          { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
        );
        return { ...spec, items, totals };
      })
      .filter((c) => c.items.length > 0);

    return { remKcal, remProt, remCarbs, remFat, combos };
  };

  return {
    data,
    setData,
    today,
    selectedDate,
    selectDate,
    dateStrip,
    dayData,
    previousLoggedDates,
    calTarget,
    protTarget,
    carbsTarget,
    fatTarget,
    dailyTargets,
    dailyEnergyBreakdown,
    selectedEntryIds,
    setSelectedEntryIds,
    selectedIdSet,
    selectedFoodEntries,
    selectedTotals,
    toggleSelectEntry,
    toggleSelectMeal,
    actionError,
    setActionError,
    actionNotice,
    setActionNotice,
    batchBusy,
    confirmClearTarget,
    setConfirmClearTarget,
    dayClipboard,
    mealClipboard,
    newlyUnlockedKeys,
    setNewlyUnlockedKeys,
    savingTargets,
    logEntry,
    updateEntry,
    handleDeleteEntry,
    batchLogTemplates,
    handleCopyFromDate,
    handleRepeatPreviousDay,
    handleCopyDay,
    handlePasteDay,
    handleRepeatMeal,
    handleCopyMeal,
    handleCopySingleItem,
    handlePasteMeal,
    handleDuplicateEntry,
    handleClearScope,
    handleQuickAddWater,
    saveTargets,
    addMealPlan,
    deleteMealPlan,
    buildCompleteDayCombos,
  };
}
