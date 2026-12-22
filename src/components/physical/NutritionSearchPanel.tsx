import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Barcode,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  ImagePlus,
  Loader2,
  Lock,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useNutritionCatalogs } from '../../hooks/useNutritionCatalogs.ts';
import type { MealType } from '../../hooks/useNutritionDiary.ts';
import { ApiError, apiRequest } from '../../lib/api.ts';
import { normalizeSearchText } from '../../lib/i18n/crossLingualSearch.ts';
import { compressImageFileToBase64 } from '../../lib/nutrition/imageCompression.ts';
import {
  getFoodDetailForCustomFood,
  getFoodDetailForMultilingual,
  inferNutritionDetail,
  scaleNutritionSnapshot,
} from '../../lib/nutrition/nutritionMetrics.ts';
import type { CustomFoodItem, NutritionDetail, WorkspacePatch } from '../../types/domain.ts';
import { getDailyAdRewardProgress, getDailyAiScanUnlockProgress } from '../../lib/ads/adConfig.ts';
import { RewardedAdModal } from '../ads/RewardedAdModal.tsx';
import type { FoodInspectorTarget } from './FoodDetailModal.tsx';
import { FoodIllustration } from './FoodIllustration.tsx';
import { MacroBreakdownCard } from './MacroBreakdownCard.tsx';
import { MacroProportionBar } from './MacroProportionBar.tsx';

export type SheetMode = 'scan' | 'quick' | 'recipes' | 'manual';

interface AnalyzedApiItem {
  foodName: string;
  portionLabel: string;
  estimatedGrams?: number;
  category?: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG?: number;
  saturatedFatG?: number;
  monounsaturatedFatG?: number;
  polyunsaturatedFatG?: number;
  omega3G?: number;
  waterG?: number;
  antioxidantPct?: number;
  nutritionDetail?: NutritionDetail;
}

interface AnalyzedFoodDraft {
  foodName: string;
  portionLabel: string;
  estimatedGrams: number;
  baseGrams: number;
  baseCalories: number;
  baseProteinG: number;
  baseCarbsG: number;
  baseFatG: number;
  baseFiberG: number;
  baseDetail: NutritionDetail;
  category: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  saturatedFatG: number;
  waterG: number;
  antioxidantPct: number;
  nutritionDetail: NutritionDetail;
  selected: boolean;
}

function toAnalyzedDraft(item: AnalyzedApiItem): AnalyzedFoodDraft {
  const baseGrams = Math.max(1, Math.round(item.estimatedGrams || 100));
  const detail: NutritionDetail =
    item.nutritionDetail ||
    inferNutritionDetail({
      foodName: item.foodName,
      category: item.category,
      baseGrams,
      servingLabel: item.portionLabel || `${baseGrams}g`,
      calories: item.calories,
      proteinG: item.proteinG,
      carbsG: item.carbsG,
      fatG: item.fatG,
      fiberG: item.fiberG,
      waterMl: item.waterG,
    });
  return {
    foodName: item.foodName,
    portionLabel: item.portionLabel || `${baseGrams}g`,
    estimatedGrams: baseGrams,
    baseGrams,
    baseCalories: item.calories,
    baseProteinG: item.proteinG,
    baseCarbsG: item.carbsG,
    baseFatG: item.fatG,
    baseFiberG: item.fiberG,
    baseDetail: detail,
    category: detail.category || item.category || 'custom',
    calories: item.calories,
    proteinG: item.proteinG,
    carbsG: item.carbsG,
    fatG: item.fatG,
    fiberG: item.fiberG,
    sugarG: detail.sugarG,
    saturatedFatG: detail.saturatedFatG,
    waterG: detail.waterG,
    antioxidantPct: detail.antioxidantPct,
    nutritionDetail: detail,
    selected: true,
  };
}

interface NutritionSearchPanelProps {
  open: boolean;
  sheetMode: SheetMode;
  onChangeSheetMode: (mode: SheetMode) => void;
  activeMeal: MealType;
  onChangeActiveMeal: (meal: MealType) => void;
  selectedDate: string;
  mealSections: Array<{ id: MealType; label: string }>;
  dailyTargets: {
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
  isPro: boolean;
  onClose: () => void;
  onOpenBarcode: () => void;
  onInspectTarget: (target: FoodInspectorTarget) => void;
  onActionError: (msg: string | null) => void;
  onLogEntry: (payload: {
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
  }) => Promise<unknown>;
  onBatchLogEntries?: (
    items: Array<{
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
    }>
  ) => Promise<unknown>;
}

export const NutritionSearchPanel: React.FC<NutritionSearchPanelProps> = ({
  open,
  sheetMode,
  onChangeSheetMode,
  activeMeal,
  onChangeActiveMeal,
  selectedDate,
  mealSections,
  dailyTargets,
  isPro,
  onClose,
  onOpenBarcode,
  onInspectTarget,
  onActionError,
  onLogEntry,
  onBatchLogEntries,
}) => {
  const { data, setData, applyWorkspacePatch } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { catalogs, loading: catalogLoading } = useNutritionCatalogs();
  const [unlockAdOpen, setUnlockAdOpen] = useState(false);

  const aiScanProgress = useMemo(
    () => getDailyAiScanUnlockProgress(data?.preferences?.gamificationState, timezone),
    [data?.preferences?.gamificationState, timezone]
  );
  const adRewardProgress = useMemo(
    () => getDailyAdRewardProgress(data?.preferences?.gamificationState, timezone),
    [data?.preferences?.gamificationState, timezone]
  );
  const canUsePhotoScan = isPro || aiScanProgress.availableScans > 0;
  const canUnlockPhotoWithAd =
    !isPro && aiScanProgress.remainingUnlockableToday > 0 && adRewardProgress.remainingToday > 0;

  const [searchQuery, setSearchQuery] = useState('');
  const [sheetCountry, setSheetCountry] = useState<string>('all');
  const [servingMultiplier, setServingMultiplier] = useState<number>(1);
  const [quickFoodLimit, setQuickFoodLimit] = useState<number>(60);
  const [aiDescription, setAiDescription] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const analyzeAbortRef = useRef<AbortController | null>(null);
  const previewBlobUrlRef = useRef<string | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [photoMimeType, setPhotoMimeType] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [analyzeProRequired, setAnalyzeProRequired] = useState(false);
  const [analyzedNote, setAnalyzedNote] = useState<string | null>(null);
  const [analyzedItems, setAnalyzedItems] = useState<AnalyzedFoodDraft[]>([]);

  const [foodName, setFoodName] = useState('');
  const [servingLabelManual, setServingLabelManual] = useState('100g');
  const [calories, setCalories] = useState('');
  const [proteinG, setProteinG] = useState('');
  const [carbsG, setCarbsG] = useState('');
  const [fatG, setFatG] = useState('');
  const [fiberG, setFiberG] = useState('');
  const [showManualAdvanced, setShowManualAdvanced] = useState(false);
  const [manualSugarG, setManualSugarG] = useState('');
  const [manualSatFatG, setManualSatFatG] = useState('');
  const [manualWaterG, setManualWaterG] = useState('');
  const [manualAntioxPct, setManualAntioxPct] = useState('');
  const [manualVitCMg, setManualVitCMg] = useState('');
  const [manualIronMg, setManualIronMg] = useState('');
  const [manualCalciumMg, setManualCalciumMg] = useState('');
  const [manualPotassiumMg, setManualPotassiumMg] = useState('');
  const [manualSodiumMg, setManualSodiumMg] = useState('');
  const [saveToDb, setSaveToDb] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const revokeTempPreviewBlob = () => {
    if (previewBlobUrlRef.current) {
      URL.revokeObjectURL(previewBlobUrlRef.current);
      previewBlobUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      analyzeAbortRef.current?.abort();
      analyzeAbortRef.current = null;
      return;
    }
    setAnalyzeError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  useEffect(() => {
    return () => {
      analyzeAbortRef.current?.abort();
      revokeTempPreviewBlob();
    };
  }, []);

  const filteredCustomFoods = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    const list = data?.customFoods ?? [];
    if (!q) return list;
    return list.filter(
      (f) =>
        normalizeSearchText(f.name).includes(q) ||
        normalizeSearchText(f.brand).includes(q) ||
        f.aliasesJson.some((a) => normalizeSearchText(a).includes(q))
    );
  }, [data?.customFoods, searchQuery]);

  const sheetFoodCountries = catalogs?.foodCountries ?? [];
  const sheetRecipeCountries = catalogs?.recipeCountries ?? [];
  const activeSheetCountries = sheetMode === 'recipes' ? sheetRecipeCountries : sheetFoodCountries;
  const effectiveSheetCountry = activeSheetCountries.includes(sheetCountry) ? sheetCountry : 'all';

  const filteredMultilingualFoods = useMemo(() => {
    if (!catalogs) return [];
    return catalogs.searchFoodsWithMeta(searchQuery, 'all', effectiveSheetCountry, language);
  }, [catalogs, searchQuery, effectiveSheetCountry, language]);

  const topSheetFoodRedirect = useMemo(() => {
    if (!searchQuery.trim() || filteredMultilingualFoods.length === 0) return null;
    const top = filteredMultilingualFoods[0];
    if (!top || !top.matchedSourceTerm) return null;
    if (normalizeSearchText(top.matchedSourceTerm) === normalizeSearchText(top.localizedName)) return null;
    return top;
  }, [searchQuery, filteredMultilingualFoods]);

  const manualCrossMatch = useMemo(() => {
    if (!catalogs) return null;
    const trimmed = foodName.trim();
    if (trimmed.length < 2) return null;
    const match = catalogs.resolveLocalizedFoodMatch(trimmed, language);
    if (!match) return null;
    if (normalizeSearchText(match.localizedName) === normalizeSearchText(trimmed)) return null;
    return match;
  }, [catalogs, foodName, language]);

  const filteredSheetRecipes = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    const custom = (data?.recipes ?? []).filter((r) => {
      if (effectiveSheetCountry !== 'all' && !normalizeSearchText(r.cuisine).includes(normalizeSearchText(effectiveSheetCountry))) {
        return false;
      }
      return !q || normalizeSearchText(r.title).includes(q) || normalizeSearchText(r.cuisine).includes(q);
    });
    const builtIn = catalogs
      ? catalogs.searchRecipes(searchQuery, 'all', effectiveSheetCountry, language)
      : [];
    return { custom, builtIn };
  }, [data?.recipes, catalogs, searchQuery, effectiveSheetCountry, language]);

  if (!open) return null;

  const handleOpenProUpgrade = () => {
    openPaywall('ai_photo_scan');
  };

  const formatPhotoClientError = (err: unknown): string => {
    const sp = t.physicalSuite.nutrition.searchPanel;
    const rawMsg = String((err as { message?: string } | null)?.message || '');
    if (rawMsg === 'IMAGE_HEIC_UNSUPPORTED') {
      return sp.heicUnsupported;
    }
    if (rawMsg === 'IMAGE_FORMAT_UNSUPPORTED' || rawMsg === 'IMAGE_READ_FAILED' || rawMsg === 'IMAGE_ENCODE_FAILED') {
      return sp.imageFormatError;
    }
    if (rawMsg === 'IMAGE_CANVAS_UNAVAILABLE') {
      return sp.canvasUnavailable;
    }
    return rawMsg || sp.analyzePhotoError;
  };

  const runPhotoAnalysis = async (
    base64: string,
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp'
  ) => {
    analyzeAbortRef.current?.abort();
    const controller = new AbortController();
    analyzeAbortRef.current = controller;

    setAnalyzeError(null);
    setAnalyzeProRequired(false);
    setAnalyzedItems([]);
    setAnalyzedNote(null);
    setAnalyzing(true);
    try {
      const res = await apiRequest<{
        items: AnalyzedApiItem[];
        notes: string;
        workspacePatch?: WorkspacePatch;
      }>('/api/physical/nutrition/analyze', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          description: aiDescription.trim(),
          mealType: activeMeal,
          language,
        }),
      });
      if (controller.signal.aborted) return;
      if (res.workspacePatch) {
        applyWorkspacePatch(res.workspacePatch);
      }
      const drafts = Array.isArray(res.items) ? res.items.map(toAnalyzedDraft) : [];
      setAnalyzedItems(drafts);
      setAnalyzedNote(res.notes || null);
      if (drafts.length === 0) {
        setAnalyzeError(res.notes?.trim() || t.physicalSuite.nutrition.searchPanel.noFoodsInPhoto);
      }
    } catch (err: any) {
      if (controller.signal.aborted || err?.name === 'AbortError') return;
      if (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) {
        setAnalyzeProRequired(true);
      }
      setAnalyzeError(formatPhotoClientError(err));
    } finally {
      if (analyzeAbortRef.current === controller) {
        setAnalyzing(false);
      }
    }
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    analyzeAbortRef.current?.abort();
    revokeTempPreviewBlob();
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const quickBlobUrl = URL.createObjectURL(file);
      previewBlobUrlRef.current = quickBlobUrl;
      setPhotoPreviewUrl(quickBlobUrl);
    }
    setAnalyzeError(null);
    setAnalyzeProRequired(false);
    setAnalyzedItems([]);
    setAnalyzedNote(null);
    setAnalyzing(true);
    try {
      const compressed = await compressImageFileToBase64(file);
      setPhotoPreviewUrl(compressed.previewUrl);
      revokeTempPreviewBlob();
      setPhotoBase64(compressed.base64);
      setPhotoMimeType(compressed.mimeType);
      await runPhotoAnalysis(compressed.base64, compressed.mimeType);
    } catch (err: any) {
      revokeTempPreviewBlob();
      setAnalyzing(false);
      setAnalyzeError(formatPhotoClientError(err));
    }
  };

  const handleAnalyzeDescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiDescription.trim() && !photoBase64) return;
    analyzeAbortRef.current?.abort();
    const controller = new AbortController();
    analyzeAbortRef.current = controller;

    setAnalyzing(true);
    setAnalyzeError(null);
    setAnalyzeProRequired(false);
    setAnalyzedItems([]);
    setAnalyzedNote(null);
    try {
      const res = await apiRequest<{
        items: AnalyzedApiItem[];
        notes: string;
        workspacePatch?: WorkspacePatch;
      }>('/api/physical/nutrition/analyze', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          description: aiDescription.trim(),
          ...(photoBase64 ? { imageBase64: photoBase64, mimeType: photoMimeType } : {}),
          mealType: activeMeal,
          language,
        }),
      });
      if (controller.signal.aborted) return;
      if (res.workspacePatch) {
        applyWorkspacePatch(res.workspacePatch);
      }
      const drafts = Array.isArray(res.items) ? res.items.map(toAnalyzedDraft) : [];
      setAnalyzedItems(drafts);
      setAnalyzedNote(res.notes || null);
      if (drafts.length === 0) {
        setAnalyzeError(res.notes?.trim() || t.physicalSuite.nutrition.searchPanel.noFoodsInText);
      }
    } catch (err: any) {
      if (controller.signal.aborted || err?.name === 'AbortError') return;
      if (err instanceof ApiError && (err.status === 403 || err.code === 'PRO_REQUIRED')) {
        setAnalyzeProRequired(true);
      }
      setAnalyzeError(formatPhotoClientError(err));
    } finally {
      if (analyzeAbortRef.current === controller) {
        setAnalyzing(false);
      }
    }
  };

  const handleSaveAnalyzedItems = async () => {
    const selected = analyzedItems.filter((i) => i.selected);
    if (selected.length === 0) return;
    setSubmitting(true);
    onActionError(null);
    try {
      if (onBatchLogEntries && selected.length > 1) {
        await onBatchLogEntries(
          selected.map((item) => {
            const portionSuffix = item.estimatedGrams > 0 ? `${item.estimatedGrams}g` : item.portionLabel;
            return {
              mealType: activeMeal,
              foodName: portionSuffix ? `${item.foodName} (${portionSuffix})` : item.foodName,
              calories: item.calories,
              proteinG: item.proteinG,
              carbsG: item.carbsG,
              fatG: item.fatG,
              fiberG: item.fiberG,
              waterMl: 0,
              notes: '',
              nutritionDetail: item.nutritionDetail,
            };
          })
        );
      } else {
        for (const item of selected) {
          const portionSuffix = item.estimatedGrams > 0 ? `${item.estimatedGrams}g` : item.portionLabel;
          await onLogEntry({
            mealType: activeMeal,
            foodName: portionSuffix ? `${item.foodName} (${portionSuffix})` : item.foodName,
            calories: item.calories,
            proteinG: item.proteinG,
            carbsG: item.carbsG,
            fatG: item.fatG,
            fiberG: item.fiberG,
            nutritionDetail: item.nutritionDetail,
          });
        }
      }
      setAnalyzedItems([]);
      setAnalyzedNote(null);
      setAiDescription('');
      setPhotoBase64(null);
      revokeTempPreviewBlob();
      setPhotoPreviewUrl(null);
      onClose();
    } catch (err: any) {
      onActionError(err.message || 'Failed to save analyzed items.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) return;
    setSubmitting(true);
    onActionError(null);
    try {
      const exactCross = catalogs?.resolveLocalizedFoodMatch(foodName.trim(), language) ?? null;
      const resolvedFoodName =
        exactCross && exactCross.score >= 95 ? exactCross.localizedName : foodName.trim();

      const kcal = Math.max(0, Math.round(Number(calories) || 0));
      const prot = Number(proteinG) || 0;
      const carb = Number(carbsG) || 0;
      const fat = Number(fatG) || 0;
      const fib = Number(fiberG) || 0;
      const label = servingLabelManual.trim() || '100g';

      const baseDetail = inferNutritionDetail({
        foodName: resolvedFoodName,
        servingLabel: label,
        calories: kcal,
        proteinG: prot,
        carbsG: carb,
        fatG: fat,
        fiberG: fib,
      });

      const sugarG = manualSugarG !== '' ? Math.max(0, Number(manualSugarG) || 0) : baseDetail.sugarG;
      const saturatedFatG =
        manualSatFatG !== '' ? Math.max(0, Number(manualSatFatG) || 0) : baseDetail.saturatedFatG;
      const waterG = manualWaterG !== '' ? Math.max(0, Number(manualWaterG) || 0) : baseDetail.waterG;
      const antioxidantPct =
        manualAntioxPct !== ''
          ? Math.min(100, Math.max(0, Math.round(Number(manualAntioxPct) || 0)))
          : baseDetail.antioxidantPct;

      const detail: NutritionDetail = {
        ...baseDetail,
        sugarG,
        complexCarbsG: Math.max(0, Math.round(Math.max(0, carb - sugarG - fib) * 10) / 10),
        saturatedFatG,
        waterG,
        antioxidantPct,
        micronutrients: {
          ...baseDetail.micronutrients,
          ...(manualVitCMg !== '' ? { vitaminCMg: Math.max(0, Number(manualVitCMg) || 0) } : {}),
          ...(manualIronMg !== '' ? { ironMg: Math.max(0, Number(manualIronMg) || 0) } : {}),
          ...(manualCalciumMg !== '' ? { calciumMg: Math.max(0, Number(manualCalciumMg) || 0) } : {}),
          ...(manualPotassiumMg !== '' ? { potassiumMg: Math.max(0, Number(manualPotassiumMg) || 0) } : {}),
          ...(manualSodiumMg !== '' ? { sodiumMg: Math.max(0, Number(manualSodiumMg) || 0) } : {}),
        },
      };

      await onLogEntry({
        mealType: activeMeal,
        foodName: `${resolvedFoodName} (${label})`,
        calories: kcal,
        proteinG: prot,
        carbsG: carb,
        fatG: fat,
        fiberG: fib,
        nutritionDetail: detail,
      });

      if (saveToDb) {
        try {
          const savedFood = await apiRequest<CustomFoodItem>('/api/physical/foods', {
            method: 'POST',
            body: JSON.stringify({
              name: resolvedFoodName,
              servingSize: label,
              calories: kcal,
              proteinG: prot,
              carbsG: carb,
              fatG: fat,
              fiberG: fib,
              category: detail.category || 'custom',
              language,
              nutritionDetail: detail,
            }),
          });
          setData((prev) => (prev ? { ...prev, customFoods: [savedFood, ...prev.customFoods] } : prev));
        } catch (saveErr: any) {
          const isProRequired =
            (saveErr instanceof ApiError && (saveErr.status === 403 || saveErr.code === 'PRO_REQUIRED')) ||
            saveErr?.code === 'PRO_REQUIRED';
          if (isProRequired) {
            openPaywall('limits');
          } else {
            throw saveErr;
          }
        }
      }

      setFoodName('');
      setCalories('');
      setProteinG('');
      setCarbsG('');
      setFatG('');
      setFiberG('');
      setManualSugarG('');
      setManualSatFatG('');
      setManualWaterG('');
      setManualAntioxPct('');
      setManualVitCMg('');
      setManualIronMg('');
      setManualCalciumMg('');
      setManualPotassiumMg('');
      setManualSodiumMg('');
      setShowManualAdvanced(false);
      onClose();
    } catch (err: any) {
      onActionError(err.message || 'Failed to record meal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-label={t.physical.addFood}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full sm:max-w-xl bg-[var(--pe-surface)] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-[var(--pe-border)] max-h-[90dvh] pb-[env(safe-area-inset-bottom)] sm:pb-0 flex flex-col overflow-hidden">
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[var(--pe-border-strong)]" />
        </div>

        <div className="px-5 py-3.5 border-b border-[var(--pe-border)] flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--pe-text)]">{t.physical.addFood}</h3>
            <p className="text-xs text-[var(--pe-text-muted)] capitalize">
              {selectedDate} · {mealSections.find((m) => m.id === activeMeal)?.label}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-inset)]"
            aria-label={t.physical.closeBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-3 space-y-2.5 border-b border-[var(--pe-border)] pb-3 bg-[var(--pe-inset)]">
          <div className="grid grid-cols-4 gap-1 p-1 bg-[var(--pe-surface)] border border-[var(--pe-border)] rounded-xl">
            {mealSections.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeActiveMeal(m.id)}
                className={`min-h-[44px] sm:min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  activeMeal === m.id
                    ? 'bg-[var(--pe-text)] text-[var(--pe-surface)]'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                { id: 'scan', label: t.physical.photoScanTab, icon: Camera, teal: true },
                { id: 'quick', label: t.physical.databaseTab, icon: Search, teal: false },
                { id: 'recipes', label: t.physical.recipesQuickTab, icon: BookOpen, teal: false },
                { id: 'manual', label: t.physical.manualTab, icon: Flame, teal: false },
              ] as const
            ).map((modeBtn) => {
              const Icon = modeBtn.icon;
              const active = sheetMode === modeBtn.id;
              return (
                <button
                  key={modeBtn.id}
                  type="button"
                  onClick={() => onChangeSheetMode(modeBtn.id)}
                  className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
                    active
                      ? modeBtn.teal
                        ? 'bg-teal-deep text-white border-teal-deep dark:bg-teal-muted dark:text-navy dark:border-teal-muted'
                        : 'bg-[var(--pe-text)] text-[var(--pe-surface)] border-[var(--pe-text)]'
                      : 'bg-[var(--pe-surface)] text-[var(--pe-text-secondary)] border-[var(--pe-border)] hover:border-[var(--pe-border-strong)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{modeBtn.label}</span>
                  {modeBtn.id === 'scan' && !isPro && (
                    <span className="px-1 py-0.5 rounded bg-[#0F172A] text-[#FCD34D] dark:bg-[#0B0F17]/80 dark:text-amber-accent text-[9px] font-bold leading-none tabular-nums">
                      {aiScanProgress.availableScans > 0
                        ? t.monetizationLegal.ads.freeAiScansLeftBadge.replace(
                            '{count}',
                            String(aiScanProgress.availableScans)
                          )
                        : t.physical.proBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {sheetMode === 'scan' && (
            <div className="space-y-4">
              {canUsePhotoScan ? (
                <>
                  {!isPro && (
                    <div className="px-3.5 py-2.5 rounded-xl border border-teal-deep/35 bg-teal-50/70 dark:border-teal-muted/35 dark:bg-[#102420] text-xs text-teal-deep dark:text-teal-muted flex items-center justify-between gap-2">
                      <span>
                        {t.monetizationLegal.ads.freeAiScanReadyBanner
                          .replace('{available}', String(aiScanProgress.availableScans))
                          .replace('{remaining}', String(aiScanProgress.remainingUnlockableToday))}
                      </span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />

                  <div className="w-full p-4 sm:p-5 rounded-2xl border-2 border-dashed border-[#94A3B8] bg-[#EEF2F7] dark:border-[#2E384B] dark:bg-[#0F141E] flex flex-col items-center justify-center gap-3 text-center">
                    {photoPreviewUrl ? (
                      <img
                        src={photoPreviewUrl}
                        alt="Selected meal preview"
                        className="max-h-48 w-full rounded-xl object-contain"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <>
                        <Camera className="w-7 h-7 text-[#0F766E] dark:text-[#68B8A7]" />
                        <div className="space-y-0.5">
                          <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F5F8]">{t.physical.scanMeal}</div>
                          <div className="text-xs text-[#475569] dark:text-[#8D96A5]">
                            {t.physicalSuite.nutrition.searchPanel.takeOrChooseHint} · AI · {language.toUpperCase()}
                          </div>
                        </div>
                      </>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
                      <button
                        type="button"
                        disabled={analyzing}
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0F766E] text-white hover:bg-[#0D655E] dark:bg-teal-muted dark:text-[#0B0F17] dark:hover:bg-[#24AA83] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                      >
                        <Camera className="w-4 h-4 shrink-0" />
                        <span>{t.physicalSuite.nutrition.searchPanel.takePhotoBtn}</span>
                      </button>
                      <button
                        type="button"
                        disabled={analyzing}
                        onClick={() => galleryInputRef.current?.click()}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] dark:border-[#2E384B] dark:bg-[#131924] dark:hover:bg-[#1A2230] dark:text-[#F3F5F8] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                      >
                        <ImagePlus className="w-4 h-4 shrink-0 text-[#0F766E] dark:text-[#68B8A7]" />
                        <span>{t.physicalSuite.nutrition.searchPanel.choosePhotoBtn}</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-5 rounded-2xl border border-[#B45309]/45 bg-amber-50 dark:border-amber-accent/45 dark:bg-[#1B1710] space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 border border-[#B45309]/35 dark:bg-[#2A2215] dark:border-amber-accent/40 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5 text-[#B45309] dark:text-amber-accent" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#B45309] text-white dark:bg-amber-accent dark:text-[#0B0F17] text-[10px] font-bold">
                          <Crown className="w-3 h-3" /> {t.physical.proBadge}
                        </span>
                        <h4 className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F3F5F8]">
                          {t.physical.proScanTitle}
                        </h4>
                      </div>
                      <p className="text-xs text-[#334155] dark:text-[#C3CAD5] leading-relaxed">
                        {t.physical.proScanDesc}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    {canUnlockPhotoWithAd && (
                      <button
                        type="button"
                        onClick={() => setUnlockAdOpen(true)}
                        className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-deep text-white hover:bg-[#0B6650] dark:bg-teal-muted dark:text-[#0B0F17] dark:hover:bg-[#24AA83] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Camera className="w-4 h-4 shrink-0" />
                        <span>
                          {t.monetizationLegal.ads.watchAdUnlockScanBtn
                            .replace('{remaining}', String(aiScanProgress.remainingUnlockableToday))
                            .replace('{limit}', String(aiScanProgress.limit))}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleOpenProUpgrade}
                      className={`${canUnlockPhotoWithAd ? 'sm:w-auto' : 'w-full'} min-h-[44px] px-4 py-2.5 rounded-xl bg-[#B45309] text-white hover:bg-[#92400E] dark:bg-amber-accent dark:text-[#0B0F17] text-xs font-bold dark:hover:bg-[#D5A759] inline-flex items-center justify-center gap-2 transition-colors`}
                    >
                      <Crown className="w-4 h-4 shrink-0" />
                      <span>{t.physical.proActivatePreview}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBarcode();
                  }}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#EEF2F7] dark:border-[#262F3F] dark:bg-[#0F141E] dark:hover:bg-[#1A2230] text-xs font-semibold text-[#0F172A] dark:text-[#F3F5F8] flex items-center justify-center gap-2 transition-colors"
                >
                  <Barcode className="w-4 h-4 text-[#0F766E] dark:text-[#68B8A7]" />
                  <span>{t.physicalSuite.nutrition.searchPanel.scanBarcodeBtn}</span>
                </button>

                {!isPro && (
                  <div className="text-[11px] font-medium text-[#475569] dark:text-[#8D96A5]">{t.physical.proTextOnlyHint}</div>
                )}
                <form onSubmit={handleAnalyzeDescription} className="flex gap-2">
                  <input
                    type="text"
                    value={aiDescription}
                    onChange={(e) => setAiDescription(e.target.value)}
                    placeholder="2 huevos, 1 aguacate, 100g arroz..."
                    className="flex-1 min-h-[44px] px-3.5 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl"
                  />
                  <button
                    type="submit"
                    disabled={analyzing || (!aiDescription.trim() && !photoBase64)}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A] text-white dark:bg-[#F3F5F8] dark:text-[#0B0F17] text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                  >
                    {analyzing ? '...' : 'AI'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {(sheetMode === 'quick' || sheetMode === 'recipes') && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="w-4 h-4 text-[#475569] dark:text-[#8D96A5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setQuickFoodLimit(60);
                    }}
                    placeholder={t.physical.searchPlaceholder}
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl"
                  />
                </div>
                <select
                  value={effectiveSheetCountry}
                  onChange={(e) => {
                    setSheetCountry(e.target.value);
                    setQuickFoodLimit(60);
                  }}
                  aria-label={t.physical.allCountries}
                  className="min-h-[44px] max-w-[190px] px-3 py-2 text-xs font-semibold bg-white text-[#0F172A] border border-[#94A3B8] dark:bg-[#131924] dark:text-[#F3F5F8] dark:border-[#2A3548] rounded-xl"
                >
                  <option value="all">{t.physical.allCountries}</option>
                  {activeSheetCountries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 shrink-0">
                  {[0.5, 1, 1.5, 2].map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setServingMultiplier(mult)}
                      className={`min-h-[44px] sm:min-h-[36px] px-2.5 sm:px-2 rounded-lg text-xs font-mono font-semibold tabular-nums ${
                        servingMultiplier === mult
                          ? 'bg-[#0F766E] text-white dark:bg-[#68B8A7] dark:text-[#0B0F17]'
                          : 'bg-[#EEF2F7] border border-[#CBD5E1] text-[#334155] dark:bg-[#1A2230] dark:border-[#262F3F] dark:text-[#C3CAD5]'
                      }`}
                    >
                      {mult}×
                    </button>
                  ))}
                </div>
              </div>

              {catalogLoading && (
                <div className="px-3 py-3 rounded-xl border border-[#CBD5E1] dark:border-[#262F3F] bg-[#EEF2F7] dark:bg-[#0F141E] flex items-center gap-2 text-xs text-[#475569] dark:text-[#8D96A5]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>{t.physicalSuite.nutrition.searchPanel.loadingCatalog}</span>
                </div>
              )}

              {sheetMode === 'quick' && (
                <div className="space-y-2">
                  {topSheetFoodRedirect && (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/35 text-xs text-[#0F766E] dark:bg-[#132622] dark:border-[#68B8A7]/35 dark:text-[#68B8A7]">
                      <span className="truncate">
                        ↳ "{searchQuery.trim()}" →{' '}
                        <span className="font-semibold">{topSheetFoodRedirect.localizedName}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const top = topSheetFoodRedirect.item;
                          const baseDetail = getFoodDetailForMultilingual(top);
                          onInspectTarget({
                            foodName: topSheetFoodRedirect.localizedName,
                            category: top.category,
                            baseServingLabel: `${top.servingLabel} (${top.servingGrams}g)`,
                            calories: top.calories,
                            proteinG: top.proteinG,
                            carbsG: top.carbsG,
                            fatG: top.fatG,
                            fiberG: top.fiberG,
                            detail: baseDetail,
                            initialQuantity: servingMultiplier,
                            initialUnit: 'serving',
                            initialMeal: activeMeal,
                          });
                        }}
                        className="min-h-[44px] sm:min-h-0 inline-flex items-center font-semibold underline shrink-0"
                      >
                        {t.physicalSuite.nutrition.searchPanel.inspectMatch}
                      </button>
                    </div>
                  )}
                  <div className="divide-y divide-[var(--pe-border)] max-h-72 overflow-y-auto border border-[var(--pe-border)] rounded-xl bg-[var(--pe-inset)]">
                    {filteredCustomFoods.map((cf) => {
                      const baseDetail = getFoodDetailForCustomFood(cf);
                      const scaled = scaleNutritionSnapshot(
                        {
                          calories: cf.calories,
                          proteinG: cf.proteinG,
                          carbsG: cf.carbsG,
                          fatG: cf.fatG,
                          fiberG: cf.fiberG,
                          detail: baseDetail,
                        },
                        servingMultiplier,
                        'serving'
                      );
                      return (
                        <div key={`cf-${cf.id}`} className="px-3 py-2.5 flex items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              onInspectTarget({
                                foodName: cf.name,
                                category: baseDetail.category || cf.category || 'custom',
                                baseServingLabel: cf.servingSize,
                                calories: cf.calories,
                                proteinG: cf.proteinG,
                                carbsG: cf.carbsG,
                                fatG: cf.fatG,
                                fiberG: cf.fiberG,
                                detail: baseDetail,
                                initialQuantity: servingMultiplier,
                                initialUnit: 'serving',
                                initialMeal: activeMeal,
                              })
                            }
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-lg p-1 -m-1 hover:bg-[var(--pe-surface)] transition-colors"
                          >
                            <FoodIllustration
                              foodName={cf.name}
                              category={baseDetail.category || cf.category}
                              illustrationKey={baseDetail.illustrationKey}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="text-sm font-medium text-[var(--pe-accent-teal)] truncate">
                                ★ {cf.name}
                              </div>
                              <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                                {cf.servingSize} · P {scaled.proteinG}g · C {scaled.carbsG}g · F {scaled.fatG}g
                              </div>
                              <MacroProportionBar
                                calories={scaled.calories}
                                proteinG={scaled.proteinG}
                                carbsG={scaled.carbsG}
                                fatG={scaled.fatG}
                                fiberG={scaled.fiberG}
                                heightClass="h-1"
                              />
                            </div>
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={async () => {
                              setSubmitting(true);
                              try {
                                await onLogEntry({
                                  mealType: activeMeal,
                                  foodName: `${cf.name} (${servingMultiplier !== 1 ? `${servingMultiplier}× ` : ''}${cf.servingSize})`,
                                  calories: scaled.calories,
                                  proteinG: scaled.proteinG,
                                  carbsG: scaled.carbsG,
                                  fatG: scaled.fatG,
                                  fiberG: scaled.fiberG,
                                  nutritionDetail: scaled.detail,
                                });
                                onClose();
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                            className="min-h-[44px] sm:min-h-[38px] px-3 sm:px-2.5 py-1 rounded-lg bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy font-mono text-xs font-semibold tabular-nums shrink-0 whitespace-nowrap"
                          >
                            +{scaled.calories} kcal
                          </button>
                        </div>
                      );
                    })}
                    {filteredMultilingualFoods.slice(0, quickFoodLimit).map((match) => {
                      const preset = match.item;
                      const name = match.localizedName;
                      const crossHint =
                        match.matchedSourceTerm &&
                        normalizeSearchText(match.matchedSourceTerm) !== normalizeSearchText(name)
                          ? match.matchedSourceTerm
                          : null;
                      const baseDetail = getFoodDetailForMultilingual(preset);
                      const scaled = scaleNutritionSnapshot(
                        {
                          calories: preset.calories,
                          proteinG: preset.proteinG,
                          carbsG: preset.carbsG,
                          fatG: preset.fatG,
                          fiberG: preset.fiberG,
                          detail: baseDetail,
                        },
                        servingMultiplier,
                        'serving'
                      );
                      return (
                        <div key={preset.id} className="px-3 py-2.5 flex items-center justify-between gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              onInspectTarget({
                                foodName: name,
                                category: preset.category,
                                baseServingLabel: `${preset.servingLabel} (${preset.servingGrams}g)`,
                                calories: preset.calories,
                                proteinG: preset.proteinG,
                                carbsG: preset.carbsG,
                                fatG: preset.fatG,
                                fiberG: preset.fiberG,
                                detail: baseDetail,
                                initialQuantity: servingMultiplier,
                                initialUnit: 'serving',
                                initialMeal: activeMeal,
                              })
                            }
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-lg p-1 -m-1 hover:bg-[var(--pe-surface)] transition-colors"
                          >
                            <FoodIllustration
                              foodName={name}
                              category={preset.category}
                              illustrationKey={baseDetail.illustrationKey}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="text-sm font-medium text-[var(--pe-text)] truncate">
                                {name}
                                {crossHint && (
                                  <span className="ml-1.5 text-[11px] font-normal text-[var(--pe-accent-teal)]">
                                    ⇄ {crossHint}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                                {preset.servingLabel} · P {scaled.proteinG}g · C {scaled.carbsG}g · F {scaled.fatG}g
                              </div>
                              <MacroProportionBar
                                calories={scaled.calories}
                                proteinG={scaled.proteinG}
                                carbsG={scaled.carbsG}
                                fatG={scaled.fatG}
                                fiberG={scaled.fiberG}
                                heightClass="h-1"
                              />
                            </div>
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={async () => {
                              setSubmitting(true);
                              try {
                                await onLogEntry({
                                  mealType: activeMeal,
                                  foodName: `${name} (${servingMultiplier !== 1 ? `${servingMultiplier}× ` : ''}${preset.servingLabel})`,
                                  calories: scaled.calories,
                                  proteinG: scaled.proteinG,
                                  carbsG: scaled.carbsG,
                                  fatG: scaled.fatG,
                                  fiberG: scaled.fiberG,
                                  nutritionDetail: scaled.detail,
                                });
                                onClose();
                              } finally {
                                setSubmitting(false);
                              }
                            }}
                            className="min-h-[44px] sm:min-h-[38px] px-3 sm:px-2.5 py-1 rounded-lg bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy font-mono text-xs font-semibold tabular-nums shrink-0 whitespace-nowrap"
                          >
                            +{scaled.calories} kcal
                          </button>
                        </div>
                      );
                    })}
                    {filteredMultilingualFoods.length > quickFoodLimit && (
                      <div className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => setQuickFoodLimit((v) => v + 60)}
                          className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[var(--pe-accent-teal)] hover:bg-[var(--pe-surface)] transition-colors"
                        >
                          {`${t.physicalSuite.nutrition.searchPanel.showMoreBtn} (${filteredMultilingualFoods.length - quickFoodLimit} ${t.physicalSuite.nutrition.searchPanel.remainingSuffix})`}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {sheetMode === 'recipes' && (
                <div className="divide-y divide-[var(--pe-border)] max-h-72 overflow-y-auto border border-[var(--pe-border)] rounded-xl bg-[var(--pe-inset)]">
                  {filteredSheetRecipes.custom.map((r) => {
                    const baseDetail = inferNutritionDetail({
                      foodName: r.title,
                      category: r.category === 'smoothie' ? 'drinks' : 'dishes',
                      baseGrams: 320,
                      servingLabel: '1 serving',
                      calories: r.caloriesPerServing,
                      proteinG: r.proteinG,
                      carbsG: r.carbsG,
                      fatG: r.fatG,
                      fiberG: r.fiberG,
                    });
                    const scaled = scaleNutritionSnapshot(
                      {
                        calories: r.caloriesPerServing,
                        proteinG: r.proteinG,
                        carbsG: r.carbsG,
                        fatG: r.fatG,
                        fiberG: r.fiberG,
                        detail: baseDetail,
                      },
                      servingMultiplier,
                      'serving'
                    );
                    return (
                      <div key={`cr-${r.id}`} className="px-3 py-2.5 flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            onInspectTarget({
                              foodName: r.title,
                              category: baseDetail.category || 'dishes',
                              baseServingLabel: '1 serving (320g)',
                              calories: r.caloriesPerServing,
                              proteinG: r.proteinG,
                              carbsG: r.carbsG,
                              fatG: r.fatG,
                              fiberG: r.fiberG,
                              detail: baseDetail,
                              initialQuantity: servingMultiplier,
                              initialUnit: 'serving',
                              initialMeal: activeMeal,
                            })
                          }
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-lg p-1 -m-1 hover:bg-[var(--pe-surface)] transition-colors"
                        >
                          <FoodIllustration
                            foodName={r.title}
                            category={baseDetail.category}
                            illustrationKey={baseDetail.illustrationKey}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-sm font-medium text-[var(--pe-accent-teal)] truncate">★ {r.title}</div>
                            <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                              P {scaled.proteinG}g · C {scaled.carbsG}g · F {scaled.fatG}g
                            </div>
                            <MacroProportionBar
                              calories={scaled.calories}
                              proteinG={scaled.proteinG}
                              carbsG={scaled.carbsG}
                              fatG={scaled.fatG}
                              fiberG={scaled.fiberG}
                              heightClass="h-1"
                            />
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await onLogEntry({
                              mealType: activeMeal,
                              foodName: `${r.title} (${servingMultiplier}×)`,
                              calories: scaled.calories,
                              proteinG: scaled.proteinG,
                              carbsG: scaled.carbsG,
                              fatG: scaled.fatG,
                              fiberG: scaled.fiberG,
                              nutritionDetail: scaled.detail,
                            });
                            onClose();
                          }}
                          className="min-h-[44px] sm:min-h-[38px] px-3 sm:px-2.5 py-1 rounded-lg bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy font-mono text-xs font-semibold tabular-nums shrink-0 whitespace-nowrap"
                        >
                          +{scaled.calories} kcal
                        </button>
                      </div>
                    );
                  })}
                  {filteredSheetRecipes.builtIn.map((r) => {
                    const title = catalogs ? catalogs.getLocalizedRecipeTitle(r, language) : r.titles.en;
                    const recipeCategory = r.category === 'smoothie' ? 'drinks' : 'dishes';
                    const baseDetail = inferNutritionDetail({
                      foodName: title,
                      category: recipeCategory,
                      baseGrams: 320,
                      servingLabel: '1 serving',
                      calories: r.caloriesPerServing,
                      proteinG: r.proteinG,
                      carbsG: r.carbsG,
                      fatG: r.fatG,
                      fiberG: r.fiberG,
                    });
                    const scaled = scaleNutritionSnapshot(
                      {
                        calories: r.caloriesPerServing,
                        proteinG: r.proteinG,
                        carbsG: r.carbsG,
                        fatG: r.fatG,
                        fiberG: r.fiberG,
                        detail: baseDetail,
                      },
                      servingMultiplier,
                      'serving'
                    );
                    return (
                      <div key={r.id} className="px-3 py-2.5 flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            onInspectTarget({
                              foodName: title,
                              category: recipeCategory,
                              baseServingLabel: '1 serving (320g)',
                              calories: r.caloriesPerServing,
                              proteinG: r.proteinG,
                              carbsG: r.carbsG,
                              fatG: r.fatG,
                              fiberG: r.fiberG,
                              detail: baseDetail,
                              initialQuantity: servingMultiplier,
                              initialUnit: 'serving',
                              initialMeal: activeMeal,
                            })
                          }
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left rounded-lg p-1 -m-1 hover:bg-[var(--pe-surface)] transition-colors"
                        >
                          <FoodIllustration
                            foodName={title}
                            category={recipeCategory}
                            illustrationKey={baseDetail.illustrationKey}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-sm font-medium text-[var(--pe-text)] truncate">{title}</div>
                            <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums truncate">
                              {r.country || r.cuisine} · {r.prepMinutes}m · P {scaled.proteinG}g · C {scaled.carbsG}g · F {scaled.fatG}g
                            </div>
                            <MacroProportionBar
                              calories={scaled.calories}
                              proteinG={scaled.proteinG}
                              carbsG={scaled.carbsG}
                              fatG={scaled.fatG}
                              fiberG={scaled.fiberG}
                              heightClass="h-1"
                            />
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await onLogEntry({
                              mealType: activeMeal,
                              foodName: `${title} (${servingMultiplier}×)`,
                              calories: scaled.calories,
                              proteinG: scaled.proteinG,
                              carbsG: scaled.carbsG,
                              fatG: scaled.fatG,
                              fiberG: scaled.fiberG,
                              nutritionDetail: scaled.detail,
                            });
                            onClose();
                          }}
                          className="min-h-[44px] sm:min-h-[38px] px-3 sm:px-2.5 py-1 rounded-lg bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy font-mono text-xs font-semibold tabular-nums shrink-0 whitespace-nowrap"
                        >
                          +{scaled.calories} kcal
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {sheetMode === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-3">
              {manualCrossMatch && (
                <button
                  type="button"
                  onClick={() => {
                    const it = manualCrossMatch.item;
                    setFoodName(manualCrossMatch.localizedName);
                    setServingLabelManual(it.servingLabel);
                    setCalories(String(it.calories));
                    setProteinG(String(it.proteinG));
                    setCarbsG(String(it.carbsG));
                    setFatG(String(it.fatG));
                    setFiberG(String(it.fiberG));
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/35 text-xs text-[#0F766E] dark:bg-[#132622] dark:border-[#68B8A7]/35 dark:text-[#68B8A7] hover:opacity-90"
                >
                  <span className="truncate">
                    ↳ <span className="font-semibold">{manualCrossMatch.localizedName}</span> ({manualCrossMatch.item.servingLabel} · {manualCrossMatch.item.calories} kcal)
                  </span>
                  <span className="font-semibold shrink-0">
                    {t.physicalSuite.nutrition.searchPanel.useMatch}
                  </span>
                </button>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="text-xs text-[#475569] dark:text-[#8D96A5]">{t.physical.foodName}</span>
                  <input
                    type="text"
                    required
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    placeholder={t.physicalSuite.nutrition.searchPanel.manualFoodPlaceholder}
                    className="mt-1 w-full min-h-[44px] px-3.5 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569] dark:text-[#8D96A5]">{t.physical.servingSize}</span>
                  <input
                    type="text"
                    value={servingLabelManual}
                    onChange={(e) => setServingLabelManual(e.target.value)}
                    placeholder="100g"
                    className="mt-1 w-full min-h-[44px] px-3.5 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <label className="block">
                  <span className="text-xs text-[#475569] dark:text-[#8D96A5]">{t.physical.calories}</span>
                  <input
                    type="number"
                    min={0}
                    required
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    placeholder="450"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569] dark:text-[#8D96A5]">{t.physical.protein} (g)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={proteinG}
                    onChange={(e) => setProteinG(e.target.value)}
                    placeholder="35"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569] dark:text-[#8D96A5]">{t.physical.carbs} (g)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={carbsG}
                    onChange={(e) => setCarbsG(e.target.value)}
                    placeholder="42"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569] dark:text-[#8D96A5]">{t.physical.fats} (g)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={fatG}
                    onChange={(e) => setFatG(e.target.value)}
                    placeholder="14"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#475569] dark:text-[#8D96A5]">{t.physical.fiber} (g)</span>
                  <input
                    type="number"
                    min={0}
                    step="0.1"
                    value={fiberG}
                    onChange={(e) => setFiberG(e.target.value)}
                    placeholder="6"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                  />
                </label>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowManualAdvanced((prev) => !prev)}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#68B8A7] hover:underline"
                >
                  <span>{t.physical.nutritionDetail.advancedOptional}</span>
                  {showManualAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showManualAdvanced && (
                  <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-[#CBD5E1] dark:border-[#262F3F]">
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={manualSugarG}
                      onChange={(e) => setManualSugarG(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.sugars} (g)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={manualSatFatG}
                      onChange={(e) => setManualSatFatG(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.saturatedFat} (g)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={manualWaterG}
                      onChange={(e) => setManualWaterG(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.foodWater} (g)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={manualAntioxPct}
                      onChange={(e) => setManualAntioxPct(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.antioxidantIndex} (%)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={manualVitCMg}
                      onChange={(e) => setManualVitCMg(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.vitC} (mg)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      value={manualIronMg}
                      onChange={(e) => setManualIronMg(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.iron} (mg)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      value={manualCalciumMg}
                      onChange={(e) => setManualCalciumMg(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.calcium} (mg)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      value={manualPotassiumMg}
                      onChange={(e) => setManualPotassiumMg(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.potassium} (mg)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                    <input
                      type="number"
                      min={0}
                      value={manualSodiumMg}
                      onChange={(e) => setManualSodiumMg(e.target.value)}
                      placeholder={`${t.physical.nutritionDetail.sodium} (mg)`}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 text-xs border border-[#94A3B8] dark:border-[#2A3548] rounded-xl tabular-nums"
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs text-[#334155] dark:text-[#C3CAD5] min-h-[44px] sm:min-h-[36px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToDb}
                  onChange={(e) => setSaveToDb(e.target.checked)}
                />
                <span>{t.physical.saveCustomFood} ({t.physical.myItems})</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] py-2.5 rounded-xl bg-[#0F172A] text-white hover:bg-[#1E293B] dark:bg-[#F3F5F8] dark:text-[#0B0F17] text-sm font-semibold dark:hover:bg-[#DDE3EC] disabled:opacity-50"
              >
                {submitting ? '...' : `+ ${t.physical.addToMeal}`}
              </button>
            </form>
          )}

          {analyzing && (
            <div className="p-4 rounded-2xl border border-[#CBD5E1] bg-[#EEF2F7] text-[#334155] dark:border-[#262F3F] dark:bg-[#0F141E] flex items-center gap-3 text-xs dark:text-[#C3CAD5]">
              <Loader2 className="w-4 h-4 animate-spin text-[#0F766E] dark:text-[#68B8A7] shrink-0" />
              <span>AI · {language.toUpperCase()}...</span>
            </div>
          )}

          {analyzeError && (
            <div className="p-3.5 rounded-xl border border-[#B45309]/45 bg-amber-50 text-xs text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] dark:text-amber-accent space-y-2.5">
              <p>{analyzeError}</p>
              <div className="flex flex-wrap gap-2">
                {photoBase64 && !analyzeProRequired && (
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => void runPhotoAnalysis(photoBase64, photoMimeType)}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-teal-muted dark:text-[#0B0F17] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.physicalSuite.nutrition.searchPanel.retryAnalysis}</span>
                  </button>
                )}
                {analyzeProRequired && canUnlockPhotoWithAd && (
                  <button
                    type="button"
                    onClick={() => setUnlockAdOpen(true)}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-teal-muted dark:text-[#0B0F17] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>
                      {t.monetizationLegal.ads.watchAdUnlockScanBtn
                        .replace('{remaining}', String(aiScanProgress.remainingUnlockableToday))
                        .replace('{limit}', String(aiScanProgress.limit))}
                    </span>
                  </button>
                )}
                {analyzeProRequired && (
                  <button
                    type="button"
                    onClick={handleOpenProUpgrade}
                    className="min-h-[44px] px-3 py-1.5 rounded-lg bg-[#B45309] text-white dark:bg-amber-accent dark:text-[#0B0F17] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Crown className="w-3.5 h-3.5" />
                    <span>{t.physical.proActivatePreview}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {analyzedItems.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-[#CBD5E1] dark:border-[#262F3F]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F3F5F8]">
                  ({analyzedItems.filter((i) => i.selected).length})
                </span>
                {analyzedNote && <span className="text-[11px] text-[#475569] dark:text-[#8D96A5] truncate max-w-[70%]">{analyzedNote}</span>}
              </div>
              <div className="space-y-2">
                {analyzedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border ${
                      item.selected
                        ? 'border-[#0F766E] bg-teal-50/70 dark:border-[#68B8A7] dark:bg-[#1A2230]'
                        : 'border-[#CBD5E1] bg-[#EEF2F7] dark:border-[#262F3F] dark:bg-[#0F141E] opacity-60'
                    } space-y-2`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setAnalyzedItems((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, selected: !it.selected } : it))
                          )
                        }
                        className="flex items-center gap-2.5 text-left min-w-0 flex-1 min-h-[44px]"
                      >
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                            item.selected
                              ? 'bg-[#0F766E] border-[#0F766E] text-white dark:bg-[#68B8A7] dark:border-[#68B8A7] dark:text-[#0B0F17]'
                              : 'bg-white border-[#94A3B8] dark:bg-[#131924] dark:border-[#2E384B]'
                          }`}
                        >
                          {item.selected && <Check className="w-3.5 h-3.5" />}
                        </span>
                        <FoodIllustration
                          foodName={item.foodName}
                          category={item.category}
                          illustrationKey={item.nutritionDetail.illustrationKey}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F3F5F8] truncate">{item.foodName}</div>
                          <div className="text-xs text-[#475569] dark:text-[#8D96A5] truncate">
                            {t.physical.categories[item.category] || item.category} · {item.portionLabel}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={1}
                            value={item.estimatedGrams}
                            onChange={(e) => {
                              const nextG = Math.max(1, Number(e.target.value) || 0);
                              const scaled = scaleNutritionSnapshot(
                                {
                                  calories: item.baseCalories,
                                  proteinG: item.baseProteinG,
                                  carbsG: item.baseCarbsG,
                                  fatG: item.baseFatG,
                                  fiberG: item.baseFiberG,
                                  detail: item.baseDetail,
                                },
                                nextG,
                                'g'
                              );
                              setAnalyzedItems((prev) =>
                                prev.map((it, i) =>
                                  i === idx
                                    ? {
                                        ...it,
                                        estimatedGrams: nextG,
                                        calories: scaled.calories,
                                        proteinG: scaled.proteinG,
                                        carbsG: scaled.carbsG,
                                        fatG: scaled.fatG,
                                        fiberG: scaled.fiberG,
                                        sugarG: scaled.detail.sugarG,
                                        saturatedFatG: scaled.detail.saturatedFatG,
                                        waterG: scaled.detail.waterG,
                                        nutritionDetail: scaled.detail,
                                      }
                                    : it
                                )
                              );
                            }}
                            className="w-16 min-h-[44px] sm:min-h-[36px] px-1.5 py-1 text-xs font-mono text-right border border-[#94A3B8] dark:border-[#2A3548] rounded-lg tabular-nums"
                            aria-label="Grams"
                          />
                          <span className="text-[11px] text-[#475569] dark:text-[#8D96A5]">g</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            value={item.calories}
                            onChange={(e) =>
                              setAnalyzedItems((prev) =>
                                prev.map((it, i) =>
                                  i === idx ? { ...it, calories: Number(e.target.value) || 0 } : it
                                )
                              )
                            }
                            className="w-16 min-h-[44px] sm:min-h-[36px] px-1.5 py-1 text-xs font-mono text-right border border-[#94A3B8] dark:border-[#2A3548] rounded-lg tabular-nums"
                            aria-label="Calories"
                          />
                          <span className="text-[11px] text-[#475569] dark:text-[#8D96A5]">kcal</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-[#334155] dark:text-[#C3CAD5] tabular-nums pl-7">
                      P {item.proteinG}g · C {item.carbsG}g ({t.physical.nutritionDetail.sugars} {item.sugarG}g) · F {item.fatG}g (Sat {item.saturatedFatG}g) · Antiox {item.antioxidantPct}% · H2O {item.waterG}g
                    </div>
                  </div>
                ))}
              </div>
              {(() => {
                const selectedAnalyzed = analyzedItems.filter((i) => i.selected);
                if (selectedAnalyzed.length === 0) return null;
                const sum = selectedAnalyzed.reduce(
                  (acc, it) => ({
                    calories: acc.calories + it.calories,
                    proteinG: Math.round((acc.proteinG + it.proteinG) * 10) / 10,
                    carbsG: Math.round((acc.carbsG + it.carbsG) * 10) / 10,
                    fatG: Math.round((acc.fatG + it.fatG) * 10) / 10,
                    fiberG: Math.round((acc.fiberG + it.fiberG) * 10) / 10,
                  }),
                  { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0 }
                );
                return (
                  <MacroBreakdownCard
                    compact
                    calories={sum.calories}
                    proteinG={sum.proteinG}
                    carbsG={sum.carbsG}
                    fatG={sum.fatG}
                    fiberG={sum.fiberG}
                    targets={dailyTargets}
                    title={`${t.physical.macroBreakdown.selectedTitle} (${selectedAnalyzed.length})`}
                    subtitle={`${sum.calories} kcal`}
                  />
                );
              })()}
              <button
                type="button"
                disabled={submitting || analyzedItems.every((i) => !i.selected)}
                onClick={handleSaveAnalyzedItems}
                className="w-full min-h-[48px] py-3 rounded-xl bg-[#0F766E] text-white hover:bg-[#0D665F] dark:bg-[#68B8A7] dark:text-[#0B0F17] text-sm font-semibold dark:hover:bg-[#57A796] disabled:opacity-50"
              >
                + {t.physical.addToMeal} ({analyzedItems.filter((i) => i.selected).length})
              </button>
            </div>
          )}
        </div>
      </div>

      <RewardedAdModal
        open={unlockAdOpen}
        placement="nutrition"
        rewardType="ai_scan"
        onUnlocked={() => {
          setAnalyzeError(null);
          setAnalyzeProRequired(false);
        }}
        onClose={() => setUnlockAdOpen(false)}
      />
    </div>
  );
};
