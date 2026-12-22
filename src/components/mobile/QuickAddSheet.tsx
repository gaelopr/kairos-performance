import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  createSheetVariants,
  EASE_IN_FAST,
  EASE_OUT_EXPO,
  SPRING_SNAPPY,
} from '../../lib/motion/presets.ts';
import {
  ArrowUpRight,
  Barcode,
  Check,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Landmark,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Timer,
  Undo2,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { getPlanEntitlements } from '../../lib/billing/plans.ts';
import {
  type FocusTimerMode,
  formatCountdown,
  getElapsedMinutes,
  pauseFocusTimer,
  resetFocusTimer,
  startFocusTimer,
  useFocusTimer,
} from '../../lib/focus/focusTimer.ts';
import { inferNutritionDetail } from '../../lib/nutrition/nutritionMetrics.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import { tryParseMoneyToCents } from '../../lib/utils/money.ts';
import { BarcodeScannerModal } from '../physical/BarcodeScannerModal.tsx';
import { AmbientSoundscapeBar } from '../mental/AmbientSoundscapeBar.tsx';
import { navigateToSection, type NavView } from '../layout/NavView.ts';
import type {
  NutritionEntryItem,
  StudySessionItem,
  TransactionItem,
  WorkSessionItem,
  WorkoutItem,
} from '../../types/domain.ts';

export type QuickAddTab = 'menu' | 'nutrition' | 'money' | 'workout' | 'focus';

export function triggerQuickAddSheet(tab: QuickAddTab = 'menu', options?: { openBarcode?: boolean }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('kairos:open-quick-add', {
      detail: { tab, openBarcode: Boolean(options?.openBarcode) },
    })
  );
}

export function getQuickMoneyPresets(currency: string): number[] {
  const code = (currency || 'USD').toUpperCase();
  if (code === 'COP' || code === 'CLP' || code === 'KRW' || code === 'VND') {
    return [5000, 15000, 30000, 50000];
  }
  if (code === 'JPY') {
    return [500, 1000, 3000, 5000];
  }
  if (code === 'MXN' || code === 'ARS' || code === 'CZK' || code === 'SEK' || code === 'NOK' || code === 'DKK') {
    return [50, 150, 300, 500];
  }
  return [5, 15, 30, 50];
}

type UndoTarget =
  | { kind: 'nutrition'; id: number }
  | { kind: 'transaction'; id: number }
  | { kind: 'workout'; id: number };

interface ToastState {
  message: string;
  undo?: UndoTarget;
}

interface QuickAddSheetProps {
  onNavigate?: (view: NavView) => void;
  hideFloatingTrigger?: boolean;
}

const INSTANT_LOG_HINT: Record<string, string> = {
  es: 'Registro en 1 toque',
  en: '1-tap instant log',
  pt: 'Registro em 1 toque',
  fr: 'Ajout en 1 clic',
  de: '1-Klick-Buchung',
  it: 'Salva in 1 tocco',
};

export const QuickAddSheet: React.FC<QuickAddSheetProps> = ({
  onNavigate,
  hideFloatingTrigger = false,
}) => {
  const { data, setData, syncWorkspaceSilent } = useAuth();
  const { language, timezone, accessibility, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const { celebrate } = useConfetti();
  const qa = t.core.quickAdd;
  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;
  const sheetVariants = createSheetVariants(reducedMotion);
  const today = todayIso(timezone);
  const focusTimer = useFocusTimer();
  const isPro = getPlanEntitlements(data?.profile.planTier).aiCoachQuickLog;

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<QuickAddTab>('menu');
  const [barcodeOpen, setBarcodeOpen] = useState(false);

  const [busy, setBusy] = useState(false);
  const [undoBusy, setUndoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Quick Nutrition state
  const [mealName, setMealName] = useState('');
  const [mealCalories, setMealCalories] = useState('');
  const [mealProtein, setMealProtein] = useState('');
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>(() => {
    const h = new Date().getHours();
    return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 21 ? 'dinner' : 'snack';
  });

  // Quick Money state
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState('Food');
  const [txDescription, setTxDescription] = useState('');

  // Quick Workout state
  const [workoutTitle, setWorkoutTitle] = useState('');
  const [workoutMinutes, setWorkoutMinutes] = useState('40');

  // Quick Focus state
  const [focusLabel, setFocusLabel] = useState('');
  const [focusMode, setFocusMode] = useState<FocusTimerMode>(focusTimer.mode);

  const recentItems = useMemo(() => {
    if (!data) {
      return {
        lastMeal: null,
        lastTx: null,
        lastWorkout: null,
        recentMeals: [] as NutritionEntryItem[],
        recentTxs: [] as TransactionItem[],
        recentWorkouts: [] as WorkoutItem[],
      };
    }

    const recentMeals: NutritionEntryItem[] = [];
    const seenMeals = new Set<string>();
    for (const n of data.nutritionEntries) {
      if (n.calories === 0 && n.waterMl > 0 && n.foodName.toLowerCase() === 'water') continue;
      const key = n.foodName.trim().toLowerCase();
      if (!key || seenMeals.has(key)) continue;
      seenMeals.add(key);
      recentMeals.push(n);
      if (recentMeals.length >= 3) break;
    }

    const recentTxs: TransactionItem[] = [];
    const seenTxs = new Set<string>();
    for (const tx of data.transactions) {
      const key = `${tx.type}:${tx.category}:${tx.amountCents}:${(tx.description || '').trim().toLowerCase()}`;
      if (seenTxs.has(key)) continue;
      seenTxs.add(key);
      recentTxs.push(tx);
      if (recentTxs.length >= 3) break;
    }

    const recentWorkouts: WorkoutItem[] = [];
    const seenWorkouts = new Set<string>();
    for (const w of data.workouts) {
      const key = w.title.trim().toLowerCase();
      if (!key || seenWorkouts.has(key)) continue;
      seenWorkouts.add(key);
      recentWorkouts.push(w);
      if (recentWorkouts.length >= 3) break;
    }

    return {
      lastMeal: recentMeals[0] ?? null,
      lastTx: recentTxs[0] ?? null,
      lastWorkout: recentWorkouts[0] ?? null,
      recentMeals,
      recentTxs,
      recentWorkouts,
    };
  }, [data]);

  useEffect(() => {
    const onOpenEvent = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: QuickAddTab; openBarcode?: boolean }>;
      setError(null);
      if (custom.detail?.openBarcode) {
        setOpen(false);
        setBarcodeOpen(true);
        return;
      }
      setTab(custom.detail?.tab ?? 'menu');
      setOpen(true);
    };
    window.addEventListener('kairos:open-quick-add', onOpenEvent);
    return () => window.removeEventListener('kairos:open-quick-add', onOpenEvent);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, busy]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  if (!data) return null;

  const currency = data.profile.currency || 'USD';
  const moneyPresets = getQuickMoneyPresets(currency);

  const showToast = (message: string, undo?: UndoTarget) => {
    setToast({ message, undo });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, undo ? 5000 : 2400);
  };

  const handleUndo = async () => {
    if (!toast?.undo || undoBusy) return;
    const target = toast.undo;
    setUndoBusy(true);
    try {
      if (target.kind === 'nutrition') {
        await apiRequest(`/api/physical/nutrition/${target.id}`, { method: 'DELETE' });
        setData((prev) =>
          prev
            ? { ...prev, nutritionEntries: prev.nutritionEntries.filter((n) => n.id !== target.id) }
            : prev
        );
      } else if (target.kind === 'transaction') {
        await apiRequest(`/api/economic/transactions/${target.id}`, { method: 'DELETE' });
        setData((prev) =>
          prev
            ? { ...prev, transactions: prev.transactions.filter((tx) => tx.id !== target.id) }
            : prev
        );
      } else if (target.kind === 'workout') {
        await apiRequest(`/api/physical/workouts/${target.id}`, { method: 'DELETE' });
        setData((prev) =>
          prev
            ? { ...prev, workouts: prev.workouts.filter((w) => w.id !== target.id) }
            : prev
        );
      }
      void syncWorkspaceSilent();
      showToast(qa.undoneToast);
    } catch {
      // ignore failed undo delete
      setToast(null);
    } finally {
      setUndoBusy(false);
    }
  };

  const navigateFromSheet = (target: NavView, subTab?: string) => {
    setOpen(false);
    if (subTab) {
      navigateToSection(target, subTab);
    } else if (onNavigate) {
      onNavigate(target);
    } else {
      navigateToSection(target);
    }
  };

  const handleOpenAiCoach = () => {
    setOpen(false);
    if (!isPro) {
      openPaywall('ai_coach');
      return;
    }
    navigateToSection('dashboard');
    window.setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>('[data-smart-checkin-input="true"]');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        input.focus();
      }
    }, 120);
  };

  const quickWater = async (ml = 250) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: today,
          mealType: 'snack',
          foodName: 'Water',
          calories: 0,
          proteinG: 0,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          waterMl: ml,
          notes: 'Quick-Add',
        }),
      });
      setData((prev) => (prev ? { ...prev, nutritionEntries: [created, ...prev.nutritionEntries] } : prev));
      void syncWorkspaceSilent();
      setOpen(false);
      celebrate({ xp: 5, sound: 'xp' });
      showToast(qa.nutrition.waterToast.replace('{ml}', String(ml)), {
        kind: 'nutrition',
        id: created.id,
      });
    } catch (err: any) {
      setError(err?.message || qa.nutrition.waterError);
    } finally {
      setBusy(false);
    }
  };

  const repeatMeal = async (meal: NutritionEntryItem) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: today,
          mealType,
          foodName: meal.foodName,
          calories: meal.calories,
          proteinG: meal.proteinG,
          carbsG: meal.carbsG,
          fatG: meal.fatG,
          fiberG: meal.fiberG,
          waterMl: meal.waterMl,
          notes: 'Quick-Add Repeat',
          nutritionDetail: meal.nutritionDetail ?? undefined,
        }),
      });
      setData((prev) => (prev ? { ...prev, nutritionEntries: [created, ...prev.nutritionEntries] } : prev));
      void syncWorkspaceSilent();
      setOpen(false);
      celebrate({ xp: 10, sound: 'xp' });
      showToast(qa.nutrition.kcalToast.replace('{kcal}', String(meal.calories)), {
        kind: 'nutrition',
        id: created.id,
      });
    } catch (err: any) {
      setError(err?.message || qa.nutrition.mealError);
    } finally {
      setBusy(false);
    }
  };

  const repeatTransaction = async (tx: TransactionItem) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const created = await apiRequest<TransactionItem>('/api/economic/transactions', {
        method: 'POST',
        body: JSON.stringify({
          type: tx.type,
          category: tx.category,
          amountCents: tx.amountCents,
          description: tx.description || tx.category,
          occurredOn: today,
          isRecurring: false,
          recurringInterval: null,
        }),
      });
      setData((prev) => (prev ? { ...prev, transactions: [created, ...prev.transactions] } : prev));
      void syncWorkspaceSilent();
      setOpen(false);
      celebrate({ xp: 10, sound: 'xp' });
      showToast(
        qa.money.savedToast
          .replace('{kind}', tx.type === 'expense' ? qa.money.expenseWord : qa.money.incomeWord)
          .replace('{amount}', formatCents(tx.amountCents, currency, language)),
        { kind: 'transaction', id: created.id }
      );
    } catch (err: any) {
      setError(err?.message || qa.money.saveError);
    } finally {
      setBusy(false);
    }
  };

  const handleQuickMealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const kcal = Math.max(0, Math.round(Number(mealCalories) || 0));
    if (!mealName.trim() || kcal <= 0) {
      setError(qa.nutrition.validationError);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const prot = Math.max(0, Number(mealProtein) || 0);
      const detail = inferNutritionDetail({
        foodName: mealName.trim(),
        category: 'quick',
        baseGrams: 100,
        servingLabel: '1 portion',
        calories: kcal,
        proteinG: prot,
        carbsG: 0,
        fatG: 0,
        fiberG: 0,
      });
      const created = await apiRequest<NutritionEntryItem>('/api/physical/nutrition', {
        method: 'POST',
        body: JSON.stringify({
          loggedOn: today,
          mealType,
          foodName: mealName.trim(),
          calories: kcal,
          proteinG: prot,
          carbsG: 0,
          fatG: 0,
          fiberG: 0,
          waterMl: 0,
          notes: 'Quick-Add',
          nutritionDetail: detail,
        }),
      });
      setData((prev) => (prev ? { ...prev, nutritionEntries: [created, ...prev.nutritionEntries] } : prev));
      void syncWorkspaceSilent();
      setMealName('');
      setMealCalories('');
      setMealProtein('');
      setOpen(false);
      celebrate({ xp: 10, sound: 'xp' });
      showToast(qa.nutrition.kcalToast.replace('{kcal}', String(kcal)), {
        kind: 'nutrition',
        id: created.id,
      });
    } catch (err: any) {
      setError(err?.message || qa.nutrition.mealError);
    } finally {
      setBusy(false);
    }
  };

  const quickLogTransaction = async (amountCents: number) => {
    if (busy || amountCents <= 0) return;
    setBusy(true);
    setError(null);
    try {
      const created = await apiRequest<TransactionItem>('/api/economic/transactions', {
        method: 'POST',
        body: JSON.stringify({
          type: txType,
          category: txCategory,
          amountCents,
          description: txDescription.trim() || txCategory,
          occurredOn: today,
          isRecurring: false,
          recurringInterval: null,
        }),
      });
      setData((prev) => (prev ? { ...prev, transactions: [created, ...prev.transactions] } : prev));
      void syncWorkspaceSilent();
      setTxAmount('');
      setTxDescription('');
      setOpen(false);
      celebrate({ xp: 10, sound: 'xp' });
      showToast(
        qa.money.savedToast
          .replace('{kind}', txType === 'expense' ? qa.money.expenseWord : qa.money.incomeWord)
          .replace('{amount}', formatCents(amountCents, currency, language)),
        { kind: 'transaction', id: created.id }
      );
    } catch (err: any) {
      setError(err?.message || qa.money.saveError);
    } finally {
      setBusy(false);
    }
  };

  const handleQuickMoneySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = tryParseMoneyToCents(txAmount);
    if (amountCents === null || amountCents <= 0) {
      setError(qa.money.validationError);
      return;
    }
    await quickLogTransaction(amountCents);
  };

  const quickLogWorkout = async (title: string, minutes: number) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const created = await apiRequest<WorkoutItem>('/api/physical/workouts', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim() || qa.workout.quickFallbackTitle,
          performedOn: today,
          durationMinutes: Math.max(5, Math.min(300, Math.round(minutes))),
          notes: 'Quick-Add',
          sets: [],
        }),
      });
      setData((prev) => (prev ? { ...prev, workouts: [created, ...prev.workouts] } : prev));
      void syncWorkspaceSilent();
      setWorkoutTitle('');
      setOpen(false);
      celebrate({
        xp: 45,
        confetti: true,
        sound: 'goal',
        mood: 'fire',
        label: qa.workout.completeLabel,
      });
      showToast(qa.workout.savedToast, { kind: 'workout', id: created.id });
    } catch (err: any) {
      setError(err?.message || qa.workout.saveError);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveFocusSession = async (minutesOverride?: number) => {
    if (busy) return;
    const mins = minutesOverride ?? getElapsedMinutes(focusTimer);
    setBusy(true);
    setError(null);
    try {
      const label = focusLabel.trim() || focusTimer.label || (focusMode === 'study' ? 'Study Focus' : 'Deep Work');
      if (focusMode === 'study') {
        const created = await apiRequest<StudySessionItem>('/api/mental/study', {
          method: 'POST',
          body: JSON.stringify({
            subject: label,
            topic: 'Focus Timer',
            durationMinutes: mins,
            lessonsCompleted: 0,
            distractionNotes: '',
            sessionDate: today,
            notes: 'Quick-Add Focus',
          }),
        });
        setData((prev) => (prev ? { ...prev, studySessions: [created, ...prev.studySessions] } : prev));
      } else {
        const created = await apiRequest<WorkSessionItem>('/api/mental/work', {
          method: 'POST',
          body: JSON.stringify({
            projectTitle: label,
            category: 'Deep Work',
            durationMinutes: mins,
            deliverable: '',
            isCompletedProject: false,
            sessionDate: today,
            notes: 'Quick-Add Focus',
          }),
        });
        setData((prev) => (prev ? { ...prev, workSessions: [created, ...prev.workSessions] } : prev));
      }
      resetFocusTimer(focusTimer.targetMinutes);
      void syncWorkspaceSilent();
      setOpen(false);
      celebrate({
        xp: 25,
        confetti: mins >= 20,
        sound: mins >= 20 ? 'focusComplete' : 'xp',
        mood: 'happy',
        label: mins >= 20 ? qa.focus.deepFocusDone.replace('{mins}', String(mins)) : undefined,
      });
      showToast(qa.focus.savedToast.replace('{mins}', String(mins)));
    } catch (err: any) {
      setError(err?.message || qa.focus.saveError);
    } finally {
      setBusy(false);
    }
  };

  const activeMoneyCats = txType === 'expense' ? qa.money.expenseCategories : qa.money.incomeCategories;
  const hasAnyRepeat = Boolean(recentItems.lastMeal || recentItems.lastTx || recentItems.lastWorkout);

  return (
    <>
      {/* Non-intrusive confirmation toast with 5s Undo */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="quickadd-toast"
            role="status"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0, transition: { duration: 0.08 } }
                : { opacity: 0, y: 8, scale: 0.97, transition: { duration: 0.14, ease: EASE_IN_FAST } }
            }
            transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
            className="fixed bottom-[calc(env(safe-area-inset-bottom)+8.25rem)] lg:bottom-22 right-[max(1rem,env(safe-area-inset-right))] lg:right-[max(1.5rem,env(safe-area-inset-right))] z-40 pl-3.5 pr-2.5 py-2 rounded-xl bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold shadow-lg flex items-center gap-2.5 max-w-[calc(100vw-2rem-env(safe-area-inset-left)-env(safe-area-inset-right))] will-change-transform"
          >
            <Check className="w-4 h-4 text-teal-muted dark:text-teal-deep shrink-0" />
            <span className="truncate">{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                disabled={undoBusy}
                onClick={() => void handleUndo()}
                className="min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-lg bg-white/14 hover:bg-white/22 dark:bg-navy/12 dark:hover:bg-navy/20 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
              >
                <Undo2 className="w-3 h-3" />
                <span>{qa.undoBtn}</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Thumb-Zone Quick-Add (+) Trigger */}
      {!hideFloatingTrigger && (
        <motion.button
          type="button"
          whileHover={reducedMotion ? undefined : { scale: 1.03, y: -1 }}
          whileTap={reducedMotion ? undefined : { scale: 0.95 }}
          transition={SPRING_SNAPPY}
          onClick={() => {
            setError(null);
            setTab('menu');
            setOpen(true);
          }}
          aria-label={qa.fabAria}
          className="fixed bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] right-[max(1rem,env(safe-area-inset-right))] lg:bottom-6 lg:right-6 z-30 min-h-[54px] min-w-[54px] px-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25AA82] transition-colors duration-150 will-change-transform"
        >
          <Plus className="w-6 h-6 stroke-[2.4]" />
          <span className="hidden sm:inline text-xs font-semibold">{qa.fabLabel}</span>
        </motion.button>
      )}

      {/* Bottom Sheet Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="quickadd-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE_IN_FAST } }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
            role="dialog"
            aria-modal="true"
            aria-label={qa.dialogAria}
            onClick={(e) => {
              if (e.target === e.currentTarget && !busy) {
                setOpen(false);
              }
            }}
          >
            <motion.div
              key="quickadd-sheet"
              variants={sheetVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full sm:max-w-md bg-white dark:bg-[#18181B] rounded-t-3xl sm:rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col pb-[env(safe-area-inset-bottom)] will-change-transform"
            >
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-[#D4D2CA] dark:bg-[#3F3F46]" />
            </div>

            <div className="px-5 py-3 border-b border-[#E4E2DC] dark:border-[#27272A] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {tab !== 'menu' && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setTab('menu');
                    }}
                    className="min-h-[44px] px-3 py-1 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#454542] dark:text-graphite"
                  >
                    ← {qa.back}
                  </button>
                )}
                <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
                  {qa.tabTitles[tab]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-white"
                aria-label={qa.closeAria}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {error && (
                <div className="p-3 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/40 dark:bg-[#261F13] dark:text-[#FBBF24] text-xs">
                  {error}
                </div>
              )}

              {/* STEP 1: 2-TAP MAIN MENU */}
              {tab === 'menu' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setTab('nutrition')}
                      className="min-h-[76px] p-3.5 rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-teal-deep text-left flex flex-col justify-between transition-colors"
                    >
                      <Utensils className="w-5 h-5 text-teal-deep dark:text-teal-muted" />
                      <div>
                        <div className="text-sm font-semibold text-[#161615] dark:text-ivory">
                          {qa.menu.foodWater}
                        </div>
                        <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                          {qa.menu.foodWaterSub}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('money')}
                      className="min-h-[76px] p-3.5 rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-[#15803D] text-left flex flex-col justify-between transition-colors"
                    >
                      <Landmark className="w-5 h-5 text-[#15803D] dark:text-[#34D399]" />
                      <div>
                        <div className="text-sm font-semibold text-[#161615] dark:text-ivory">
                          {qa.menu.moneyLog}
                        </div>
                        <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                          {qa.menu.moneyLogSub}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('workout')}
                      className="min-h-[76px] p-3.5 rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-teal-deep text-left flex flex-col justify-between transition-colors"
                    >
                      <Dumbbell className="w-5 h-5 text-teal-deep dark:text-teal-muted" />
                      <div>
                        <div className="text-sm font-semibold text-[#161615] dark:text-ivory">
                          {qa.menu.workout}
                        </div>
                        <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                          {qa.menu.workoutSub}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('focus')}
                      className="min-h-[76px] p-3.5 rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-[#2563EB] text-left flex flex-col justify-between transition-colors"
                    >
                      <Timer className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA]" />
                      <div>
                        <div className="text-sm font-semibold text-[#161615] dark:text-ivory">
                          {qa.menu.focus25m}
                        </div>
                        <div className="text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums">
                          {focusTimer.status === 'running'
                            ? formatCountdown(focusTimer.remainingSeconds)
                            : qa.menu.startTimer}
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Direct 2nd-tap shortcuts */}
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickWater(250)}
                      className="min-h-[46px] px-2.5 py-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] text-xs font-semibold text-[#161615] dark:text-ivory inline-flex items-center justify-center gap-1.5 hover:bg-[#F2F0EB] dark:hover:bg-[#202024] whitespace-nowrap"
                    >
                      <Droplets className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                      <span>+250 ml</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickWater(500)}
                      className="min-h-[46px] px-2.5 py-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] text-xs font-semibold text-[#161615] dark:text-ivory inline-flex items-center justify-center gap-1.5 hover:bg-[#F2F0EB] dark:hover:bg-[#202024] whitespace-nowrap"
                    >
                      <Droplets className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                      <span>{qa.water500Btn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        setBarcodeOpen(true);
                      }}
                      className="min-h-[46px] px-2.5 py-2.5 rounded-xl bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Barcode className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{qa.menu.scanBarcode}</span>
                    </button>
                  </div>

                  {/* 1-Tap Repeat Recent */}
                  {hasAnyRepeat && (
                    <div className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-2">
                      <div className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
                        {qa.repeatLabel}
                      </div>
                      <div className="space-y-1.5">
                        {recentItems.lastMeal && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void repeatMeal(recentItems.lastMeal!)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-teal-deep flex items-center justify-between gap-2 text-left transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Utensils className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
                              <span className="text-xs font-medium text-[#161615] dark:text-ivory truncate">
                                {recentItems.lastMeal.foodName}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono text-[#6F6F6A] dark:text-gray-soft tabular-nums whitespace-nowrap shrink-0">
                              {recentItems.lastMeal.calories} kcal · {qa.repeatAgainBtn}
                            </span>
                          </button>
                        )}
                        {recentItems.lastTx && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void repeatTransaction(recentItems.lastTx!)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-[#15803D] flex items-center justify-between gap-2 text-left transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Landmark className="w-3.5 h-3.5 text-[#15803D] dark:text-[#34D399] shrink-0" />
                              <span className="text-xs font-medium text-[#161615] dark:text-ivory truncate">
                                {recentItems.lastTx.description || recentItems.lastTx.category}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono text-[#6F6F6A] dark:text-gray-soft tabular-nums whitespace-nowrap shrink-0">
                              {formatCents(recentItems.lastTx.amountCents, currency, language)} · {qa.repeatAgainBtn}
                            </span>
                          </button>
                        )}
                        {recentItems.lastWorkout && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void quickLogWorkout(
                                recentItems.lastWorkout!.title,
                                recentItems.lastWorkout!.durationMinutes
                              )
                            }
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-teal-deep flex items-center justify-between gap-2 text-left transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Dumbbell className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
                              <span className="text-xs font-medium text-[#161615] dark:text-ivory truncate">
                                {recentItems.lastWorkout.title}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono text-[#6F6F6A] dark:text-gray-soft tabular-nums whitespace-nowrap shrink-0">
                              {recentItems.lastWorkout.durationMinutes}m · {qa.repeatAgainBtn}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenAiCoach}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-dashed border-[#D4D2CA] dark:border-[#3F3F46] text-xs font-medium text-[#454542] dark:text-graphite hover:border-teal-deep dark:hover:border-teal-muted hover:text-teal-deep dark:hover:text-teal-muted inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{qa.aiCoachShortcut}</span>
                  </button>
                </div>
              )}

              {/* NUTRITION SUB-PANEL */}
              {tab === 'nutrition' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickWater(250)}
                      className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <Droplets className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                      <span>+250 ml</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickWater(500)}
                      className="min-h-[44px] px-2.5 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <Droplets className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                      <span>{qa.water500Btn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        setBarcodeOpen(true);
                      }}
                      className="min-h-[44px] px-2.5 py-2 rounded-xl border border-teal-deep text-teal-deep dark:border-teal-muted dark:text-teal-muted text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                    >
                      <Barcode className="w-3.5 h-3.5 shrink-0" />
                      <span>{qa.nutrition.barcode}</span>
                    </button>
                  </div>

                  {recentItems.recentMeals.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
                        {qa.repeatLabel}
                      </div>
                      <div className="space-y-1.5">
                        {recentItems.recentMeals.map((meal) => (
                          <button
                            key={meal.id}
                            type="button"
                            disabled={busy}
                            onClick={() => void repeatMeal(meal)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-teal-deep flex items-center justify-between gap-2 text-left transition-colors"
                          >
                            <span className="text-xs font-semibold text-[#161615] dark:text-ivory truncate">
                              {meal.foodName}
                            </span>
                            <span className="text-xs font-mono text-teal-deep dark:text-teal-muted tabular-nums whitespace-nowrap shrink-0">
                              {meal.calories} kcal · {qa.repeatAgainBtn}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleQuickMealSubmit} className="space-y-3">
                    <input
                      type="text"
                      value={mealName}
                      onChange={(e) => setMealName(e.target.value)}
                      placeholder={qa.nutrition.mealPlaceholder}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        value={mealCalories}
                        onChange={(e) => setMealCalories(e.target.value)}
                        placeholder="kcal"
                        className="min-h-[44px] px-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
                      />
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        value={mealProtein}
                        onChange={(e) => setMealProtein(e.target.value)}
                        placeholder={qa.nutrition.proteinPh}
                        className="min-h-[44px] px-3 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
                      />
                      <select
                        value={mealType}
                        onChange={(e) => setMealType(e.target.value as 'breakfast' | 'lunch' | 'dinner' | 'snack')}
                        className="min-h-[44px] px-2.5 py-2 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
                      >
                        <option value="breakfast">{qa.nutrition.breakfast}</option>
                        <option value="lunch">{qa.nutrition.lunch}</option>
                        <option value="dinner">{qa.nutrition.dinner}</option>
                        <option value="snack">{qa.nutrition.snack}</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-teal-deep text-white dark:bg-teal-muted dark:text-navy text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Flame className="w-4 h-4" />}
                      <span>{qa.nutrition.saveMeal}</span>
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => navigateFromSheet('physical', 'nutrition')}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                  >
                    <span>{qa.nutrition.openFull}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* MONEY SUB-PANEL */}
              {tab === 'money' && (
                <form onSubmit={handleQuickMoneySubmit} className="space-y-3">
                  {recentItems.recentTxs.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
                        {qa.repeatLabel}
                      </div>
                      <div className="space-y-1.5">
                        {recentItems.recentTxs.map((tx) => (
                          <button
                            key={tx.id}
                            type="button"
                            disabled={busy}
                            onClick={() => void repeatTransaction(tx)}
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-[#15803D] flex items-center justify-between gap-2 text-left transition-colors"
                          >
                            <span className="text-xs font-semibold text-[#161615] dark:text-ivory truncate">
                              {tx.description || tx.category}
                            </span>
                            <span className="text-xs font-mono text-[#15803D] dark:text-[#34D399] tabular-nums whitespace-nowrap shrink-0">
                              {formatCents(tx.amountCents, currency, language)} · {qa.repeatAgainBtn}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2F0EB] dark:bg-navy border border-[#E4E2DC] dark:border-[#27272A]">
                    <button
                      type="button"
                      onClick={() => {
                        setTxType('expense');
                        setTxCategory('Food');
                      }}
                      className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors ${
                        txType === 'expense'
                          ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                          : 'text-[#6F6F6A] dark:text-gray-soft'
                      }`}
                    >
                      {qa.money.expenseBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTxType('income');
                        setTxCategory('Salary');
                      }}
                      className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors ${
                        txType === 'income'
                          ? 'bg-white text-[#15803D] dark:bg-[#27272A] dark:text-[#34D399]'
                          : 'text-[#6F6F6A] dark:text-gray-soft'
                      }`}
                    >
                      {qa.money.incomeBtn}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {activeMoneyCats.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => setTxCategory(cat.value)}
                        className={`min-h-[44px] px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                          txCategory === cat.value
                            ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                            : 'bg-[#F8F7F4] text-[#454542] border-[#E4E2DC] dark:bg-navy dark:text-graphite dark:border-[#27272A]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#6F6F6A] dark:text-gray-soft">
                      <span>{qa.quickAmounts} ({txCategory})</span>
                      <span className="font-medium text-[#15803D] dark:text-[#34D399]">
                        {INSTANT_LOG_HINT[language] ?? INSTANT_LOG_HINT.en}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {moneyPresets.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            const cents = tryParseMoneyToCents(String(amt));
                            if (cents !== null && cents > 0) {
                              void quickLogTransaction(cents);
                            }
                          }}
                          className="min-h-[44px] sm:min-h-[38px] px-2 py-1 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-[#15803D] text-xs font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums transition-colors disabled:opacity-50"
                        >
                          {txType === 'expense' ? '-' : '+'}
                          {amt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="min-h-[44px] px-3 flex items-center rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy text-xs font-mono font-semibold text-[#6F6F6A] dark:text-gray-soft">
                      {currency}
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      inputMode="decimal"
                      min="0.01"
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      placeholder="0.00"
                      className="flex-1 min-h-[44px] px-3.5 py-2 text-lg font-mono font-bold border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums"
                    />
                  </div>

                  <input
                    type="text"
                    value={txDescription}
                    onChange={(e) => setTxDescription(e.target.value)}
                    placeholder={qa.money.notePlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
                  />

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-[#15803D] text-white dark:bg-[#34D399] dark:text-navy text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Landmark className="w-4 h-4" />}
                    <span>{qa.money.saveTx}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateFromSheet('economic', 'transactions')}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                  >
                    <span>{qa.money.openFull}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}

              {/* WORKOUT SUB-PANEL */}
              {tab === 'workout' && (
                <div className="space-y-3">
                  {recentItems.recentWorkouts.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-medium text-[#6F6F6A] dark:text-gray-soft">
                        {qa.repeatLabel}
                      </div>
                      <div className="space-y-1.5">
                        {recentItems.recentWorkouts.slice(0, 2).map((w) => (
                          <button
                            key={w.id}
                            type="button"
                            disabled={busy}
                            onClick={() => void quickLogWorkout(w.title, w.durationMinutes)}
                            className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-teal-deep/40 dark:border-teal-muted/40 bg-[#ECFDF5]/60 dark:bg-[#122620]/60 flex items-center justify-between gap-2 text-left"
                          >
                            <span className="text-sm font-semibold text-[#161615] dark:text-ivory truncate">
                              {w.title}
                            </span>
                            <span className="text-xs font-mono text-teal-deep dark:text-teal-muted tabular-nums whitespace-nowrap shrink-0">
                              {w.durationMinutes} min →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2">
                    {qa.workout.presets.map((preset) => (
                      <button
                        key={preset.title}
                        type="button"
                        disabled={busy}
                        onClick={() => void quickLogWorkout(preset.title, preset.mins)}
                        className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy hover:border-teal-deep flex items-center justify-between text-left"
                      >
                        <span className="text-sm font-semibold text-[#161615] dark:text-ivory">
                          {preset.title}
                        </span>
                        <span className="text-xs font-mono text-teal-deep dark:text-teal-muted tabular-nums">
                          {preset.mins} min →
                        </span>
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void quickLogWorkout(
                        workoutTitle || qa.workout.defaultTitle,
                        Number(workoutMinutes) || 35
                      );
                    }}
                    className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-2.5"
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={workoutTitle}
                        onChange={(e) => setWorkoutTitle(e.target.value)}
                        placeholder={qa.workout.customPlaceholder}
                        className="flex-1 min-h-[44px] px-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
                      />
                      <input
                        type="number"
                        inputMode="numeric"
                        min={5}
                        max={240}
                        value={workoutMinutes}
                        onChange={(e) => setWorkoutMinutes(e.target.value)}
                        className="w-20 min-h-[44px] px-2.5 py-2 text-sm font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-xl tabular-nums text-center"
                        aria-label={qa.workout.durationAria}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-teal-deep text-white dark:bg-teal-muted dark:text-navy text-sm font-semibold"
                    >
                      {qa.workout.logBtn}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => navigateFromSheet('physical', 'workouts')}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                  >
                    <span>{qa.workout.openFull}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* FOCUS TIMER SUB-PANEL */}
              {tab === 'focus' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-navy text-center space-y-3">
                    <div className="font-mono text-4xl font-bold text-[#161615] dark:text-ivory tabular-nums tracking-tight">
                      {formatCountdown(focusTimer.remainingSeconds)}
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      {[15, 25, 50, 90].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => resetFocusTimer(mins)}
                          className={`min-h-[44px] px-3.5 py-1 rounded-lg border text-xs font-mono font-semibold tabular-nums ${
                            focusTimer.targetMinutes === mins
                              ? 'bg-[#2563EB] text-white border-[#2563EB] dark:bg-[#60A5FA] dark:text-navy'
                              : 'bg-white text-[#454542] border-[#E4E2DC] dark:bg-[#18181B] dark:text-graphite dark:border-[#27272A]'
                          }`}
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-center gap-2 pt-1">
                      {focusTimer.status === 'running' ? (
                        <button
                          type="button"
                          onClick={() => pauseFocusTimer()}
                          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold inline-flex items-center gap-2"
                        >
                          <Pause className="w-4 h-4" />
                          <span>{qa.focus.pause}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            startFocusTimer({
                              mode: focusMode,
                              label: focusLabel.trim() || qa.focus.deepFocusDefault,
                            })
                          }
                          className="min-h-[44px] px-5 py-2 rounded-xl bg-[#2563EB] text-white dark:bg-[#60A5FA] dark:text-navy text-xs font-semibold inline-flex items-center gap-2"
                        >
                          <Play className="w-4 h-4" />
                          <span>{qa.focus.start}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resetFocusTimer()}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-[#6F6F6A] dark:text-gray-soft"
                        aria-label={qa.focus.resetAria}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <AmbientSoundscapeBar compact />

                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2F0EB] dark:bg-navy border border-[#E4E2DC] dark:border-[#27272A]">
                      <button
                        type="button"
                        onClick={() => setFocusMode('work')}
                        className={`min-h-[44px] rounded-lg text-xs font-semibold ${
                          focusMode === 'work'
                            ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                            : 'text-[#6F6F6A] dark:text-gray-soft'
                        }`}
                      >
                        {qa.focus.deepWork}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFocusMode('study')}
                        className={`min-h-[44px] rounded-lg text-xs font-semibold ${
                          focusMode === 'study'
                            ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                            : 'text-[#6F6F6A] dark:text-gray-soft'
                        }`}
                      >
                        {qa.focus.study}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={focusLabel}
                      onChange={(e) => setFocusLabel(e.target.value)}
                      placeholder={qa.focus.topicPlaceholder}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-xl"
                    />

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSaveFocusSession()}
                      className="w-full min-h-[46px] px-4 py-2 rounded-xl bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Clock className="w-4 h-4" />
                      <span>
                        {qa.focus.saveBlock.replace('{mins}', String(getElapsedMinutes(focusTimer)))}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateFromSheet('mental', 'work')}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                    >
                      <span>{qa.focus.openFull}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BarcodeScannerModal open={barcodeOpen} onClose={() => setBarcodeOpen(false)} />
    </>
  );
};
