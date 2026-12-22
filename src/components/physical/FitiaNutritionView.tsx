import React, { useEffect, useMemo, useState } from 'react';
import {
  Barcode,
  BookOpen,
  Calendar,
  Camera,
  ClipboardPaste,
  Copy,
  Database,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  useNutritionDiary,
  type CopiedNutritionTemplate,
  type MealType,
} from '../../hooks/useNutritionDiary.ts';
import { EducationalNote, Panel, SectionTitle } from '../ui/Primitives.tsx';
import { FoodDetailModal, type FoodInspectorTarget } from './FoodDetailModal.tsx';
import { FoodIllustration } from './FoodIllustration.tsx';
import { FoodRecipeCatalog } from './FoodRecipeCatalog.tsx';
import { AchievementUnlockBanner } from './AchievementUnlockBanner.tsx';
import { BarcodeScannerModal } from './BarcodeScannerModal.tsx';
import { AdBannerSlot } from '../ads/AdBannerSlot.tsx';
import { NutritionTargetsCard } from './NutritionTargetsCard.tsx';
import { NutritionDiaryList } from './NutritionDiaryList.tsx';
import { NutritionSearchPanel, type SheetMode } from './NutritionSearchPanel.tsx';

type NutritionSubView = 'diary' | 'foods' | 'recipes' | 'planner';

function formatDayPill(
  iso: string,
  today: string,
  lang: string,
  todayWord: string
): { weekday: string; dayNum: string; isToday: boolean } {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.toLocaleDateString(lang || 'en', { weekday: 'short', timeZone: 'UTC' });
  return {
    weekday: iso === today ? todayWord : weekday,
    dayNum: String(d),
    isToday: iso === today,
  };
}

interface FitiaNutritionViewProps {
  initialOpenScan?: boolean;
  onConsumedInitialScan?: () => void;
}

export const FitiaNutritionView: React.FC<FitiaNutritionViewProps> = ({
  initialOpenScan = false,
  onConsumedInitialScan,
}) => {
  const { language, t } = useAppPreferences();
  const diary = useNutritionDiary();
  const {
    data,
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
  } = diary;

  const [subView, setSubView] = useState<NutritionSubView>('diary');
  const [sheetOpen, setSheetOpen] = useState<boolean>(initialOpenScan);
  const [sheetMode, setSheetMode] = useState<SheetMode>(initialOpenScan ? 'scan' : 'quick');
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [activeMeal, setActiveMeal] = useState<MealType>('lunch');
  const [showCompleteDayModal, setShowCompleteDayModal] = useState(false);
  const [completeDayMeal, setCompleteDayMeal] = useState<MealType>('dinner');
  const [inspectorTarget, setInspectorTarget] = useState<FoodInspectorTarget | null>(null);

  const [mpDay, setMpDay] = useState('Monday');
  const [mpMealType, setMpMealType] = useState<MealType>('lunch');
  const [mpName, setMpName] = useState('');
  const [mpCalories, setMpCalories] = useState('');
  const [mpIngredients, setMpIngredients] = useState('');

  const mealSections: Array<{ id: MealType; label: string }> = useMemo(
    () => [
      { id: 'breakfast', label: t.physical.breakfast },
      { id: 'lunch', label: t.physical.lunch },
      { id: 'dinner', label: t.physical.dinner },
      { id: 'snack', label: t.physical.snack },
    ],
    [t]
  );

  useEffect(() => {
    if (initialOpenScan) {
      setSubView('diary');
      setSheetOpen(true);
      setSheetMode('scan');
      onConsumedInitialScan?.();
    }
  }, [initialOpenScan, onConsumedInitialScan]);

  useEffect(() => {
    if (!showCompleteDayModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !batchBusy) {
        setShowCompleteDayModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCompleteDayModal, batchBusy]);

  if (!data || !dayData) return null;

  const isPro = data.profile.planTier === 'pro';
  const completeDayPlan = showCompleteDayModal ? buildCompleteDayCombos() : null;

  const openLogger = (meal: MealType, mode: SheetMode = 'quick') => {
    setActiveMeal(meal);
    setSheetMode(mode);
    setActionError(null);
    setSheetOpen(true);
  };

  const handleAddMealPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mpName.trim()) return;
    const ok = await addMealPlan({
      dayOfWeek: mpDay,
      mealType: mpMealType,
      mealName: mpName.trim(),
      calories: Number(mpCalories) || 0,
      ingredients: mpIngredients.split(',').map((s) => s.trim()).filter(Boolean),
    });
    if (ok) {
      setMpName('');
      setMpCalories('');
      setMpIngredients('');
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[var(--pe-surface)] border border-[var(--pe-border)] rounded-xl overflow-x-auto scrollbar-hide">
          {(
            [
              { id: 'diary', label: t.physical.diaryTab, icon: Utensils },
              { id: 'foods', label: t.physical.foodsDbTab, icon: Database },
              { id: 'recipes', label: t.physical.recipesTab, icon: BookOpen },
              { id: 'planner', label: t.physical.plannerTab, icon: Plus },
            ] as Array<{ id: NutritionSubView; label: string; icon: React.ComponentType<{ className?: string }> }>
          ).map((item) => {
            const Icon = item.icon;
            const active = subView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubView(item.id)}
                className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy'
                    : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-3 sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openLogger('lunch', 'scan')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-4 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy text-xs font-semibold dark:hover:bg-[#25A882] active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>{t.physical.scanMeal}</span>
            {!isPro && (
              <span className="px-1.5 py-0.5 rounded bg-[#0F172A] text-[#FCD34D] dark:bg-[#0B0F17] dark:text-amber-accent text-[10px] font-bold tracking-wide">
                {t.physical.proBadge}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setBarcodeOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-4 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] text-xs font-semibold active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Barcode className="w-4 h-4 shrink-0 text-[var(--pe-accent-teal)]" />
            <span>{t.physicalSuite.page.barcodeShortLabel}</span>
          </button>
          <button
            type="button"
            onClick={() => openLogger('lunch', 'quick')}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-4 py-2 rounded-xl bg-[var(--pe-text)] text-[var(--pe-surface)] hover:opacity-90 text-xs font-semibold active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.physical.addFood}</span>
          </button>
        </div>
      </div>

      <AchievementUnlockBanner
        badgeKeys={newlyUnlockedKeys}
        onDismiss={() => setNewlyUnlockedKeys([])}
      />

      {actionError && (
        <div className="p-3.5 rounded-xl border border-[#B45309]/45 bg-amber-50 text-xs text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] dark:text-amber-accent">
          {actionError}
        </div>
      )}

      {(subView === 'foods' || subView === 'recipes') && (
        <FoodRecipeCatalog
          mode={subView}
          selectedMeal={activeMeal}
          onSelectMeal={setActiveMeal}
          onLogEntry={logEntry}
        />
      )}

      {subView === 'diary' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1">
              {dateStrip.map((iso) => {
                const p = formatDayPill(iso, today, language, t.physicalSuite.common.todayWord);
                const active = iso === selectedDate;
                const hasLogs = dayData.datesWithLogs.has(iso);
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => selectDate(iso)}
                    className={`min-h-[48px] min-w-[54px] px-3 py-1.5 rounded-2xl flex flex-col items-center justify-center transition-all shrink-0 ${
                      active
                        ? 'bg-teal-deep text-white dark:bg-teal-muted dark:text-navy shadow-xs'
                        : 'bg-[var(--pe-surface)] border border-[var(--pe-border)] text-[var(--pe-text-secondary)] hover:border-[var(--pe-border-strong)]'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-medium ${
                        active ? 'text-white/85 dark:text-[#0B0F17]/80' : 'text-[var(--pe-text-muted)]'
                      }`}
                    >
                      {p.weekday}
                    </span>
                    <span className="font-display text-sm font-bold tabular-nums leading-tight mt-0.5">
                      {p.dayNum}
                    </span>
                    {hasLogs && (
                      <span
                        className={`mt-0.5 w-1.5 h-1.5 rounded-full ${
                          active ? 'bg-white dark:bg-[#0B0F17]' : 'bg-[var(--pe-accent-teal)]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <label className="inline-flex items-center gap-2 shrink-0 self-start sm:self-auto">
              <Calendar className="w-4 h-4 text-[var(--pe-text-muted)]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) selectDate(e.target.value);
                }}
                aria-label="Select diary date"
                className="min-h-[44px] px-3 py-1.5 text-xs font-mono border border-[var(--pe-input-border)] rounded-xl tabular-nums"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={batchBusy || previousLoggedDates.length === 0}
              onClick={handleRepeatPreviousDay}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[var(--pe-accent-teal)]" />
              <span>{t.physical.mealActions.repeatPrevDay}</span>
            </button>

            {previousLoggedDates.length > 0 && (
              <select
                value=""
                disabled={batchBusy}
                onChange={(e) => {
                  if (e.target.value) void handleCopyFromDate(e.target.value);
                }}
                aria-label={t.physical.mealActions.copyFromDate}
                className="min-h-[44px] sm:min-h-[40px] max-w-[195px] px-3 py-1.5 text-xs font-semibold bg-[var(--pe-surface)] text-[var(--pe-text)] border border-[var(--pe-border)] rounded-xl disabled:opacity-50"
              >
                <option value="">{t.physical.mealActions.copyFromDate}</option>
                {previousLoggedDates.slice(0, 14).map((d) => (
                  <option key={d.date} value={d.date}>
                    {d.date} ({d.calories} kcal · {d.count})
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              disabled={batchBusy || dayData.foodEntries.length === 0}
              onClick={handleCopyDay}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
            >
              <Copy className="w-3.5 h-3.5 text-[var(--pe-text-muted)]" />
              <span>{t.physical.mealActions.copyDay}</span>
            </button>

            {dayClipboard && dayClipboard.items.length > 0 && (
              <button
                type="button"
                disabled={batchBusy}
                onClick={handlePasteDay}
                className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25A882] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 tabular-nums transition-colors"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>
                  {t.physical.mealActions.pasteDay} ({dayClipboard.items.length})
                </span>
              </button>
            )}

            <button
              type="button"
              disabled={batchBusy}
              onClick={() => {
                const bestMeal: MealType =
                  dayData.byMeal.dinner.length === 0
                    ? 'dinner'
                    : dayData.byMeal.snack.length === 0
                      ? 'snack'
                      : dayData.byMeal.lunch.length === 0
                        ? 'lunch'
                        : 'snack';
                setCompleteDayMeal(bestMeal);
                setShowCompleteDayModal(true);
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-1.5 rounded-xl border border-[#B45309]/50 bg-amber-50/70 text-[#92400E] hover:bg-amber-100/70 dark:border-amber-accent/45 dark:bg-[#261F13] dark:text-amber-accent dark:hover:bg-[#312818] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.physical.mealActions.completeDay}</span>
            </button>

            {dayData.foodEntries.length > 0 &&
              (confirmClearTarget === 'day' ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={batchBusy}
                    onClick={() => handleClearScope('day')}
                    className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl bg-[#DC2626] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    {t.physical.mealActions.confirmClear}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearTarget(null)}
                    className="min-h-[44px] sm:min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[var(--pe-border)] text-xs font-medium text-[var(--pe-text-muted)] whitespace-nowrap shrink-0"
                  >
                    {t.physical.mealActions.cancelClear}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={batchBusy}
                  onClick={() => setConfirmClearTarget('day')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-surface)] text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.physical.mealActions.clearDay}</span>
                </button>
              ))}
          </div>

          {actionNotice && (
            <div className="p-3 rounded-xl border border-[var(--pe-accent-teal)]/40 bg-emerald-50/70 text-xs font-medium text-[var(--pe-accent-teal)] dark:bg-[#112420] flex items-center justify-between gap-2">
              <span>{actionNotice}</span>
              <button
                type="button"
                onClick={() => setActionNotice(null)}
                className="min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center text-xs opacity-75 hover:opacity-100"
                aria-label="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <NutritionTargetsCard
            today={today}
            selectedDate={selectedDate}
            totalCals={dayData.totalCals}
            totalProt={dayData.totalProt}
            totalCarbs={dayData.totalCarbs}
            totalFat={dayData.totalFat}
            totalFiber={dayData.totalFiber}
            totalWater={dayData.totalWater}
            totalHydrationWithFood={dayData.totalHydrationWithFood}
            dailyAggregate={dayData.dailyAggregate}
            calTarget={calTarget}
            protTarget={protTarget}
            carbsTarget={carbsTarget}
            fatTarget={fatTarget}
            dailyEnergyBreakdown={dailyEnergyBreakdown}
            foodEntries={dayData.foodEntries}
            selectedCount={selectedFoodEntries.length}
            savingTargets={savingTargets}
            onSelectAllDay={() => setSelectedEntryIds(dayData.foodEntries.map((e) => e.id))}
            onQuickAddWater={handleQuickAddWater}
            onSaveTargets={saveTargets}
          />

          <NutritionDiaryList
            mealSections={mealSections}
            byMeal={dayData.byMeal}
            foodEntries={dayData.foodEntries}
            selectedFoodEntries={selectedFoodEntries}
            selectedIdSet={selectedIdSet}
            selectedTotals={selectedTotals}
            dailyTargets={dailyTargets}
            batchBusy={batchBusy}
            mealClipboard={mealClipboard}
            confirmClearTarget={confirmClearTarget}
            setConfirmClearTarget={setConfirmClearTarget}
            onSelectAllDay={() => setSelectedEntryIds(dayData.foodEntries.map((e) => e.id))}
            onClearSelection={() => setSelectedEntryIds([])}
            onToggleSelectEntry={toggleSelectEntry}
            onToggleSelectMeal={toggleSelectMeal}
            onOpenLogger={(meal) => openLogger(meal, 'quick')}
            onRepeatMeal={handleRepeatMeal}
            onCopyMeal={handleCopyMeal}
            onPasteMeal={handlePasteMeal}
            onClearMeal={(meal) => void handleClearScope(meal)}
            onDuplicateEntry={handleDuplicateEntry}
            onCopySingleItem={handleCopySingleItem}
            onInspectEntry={setInspectorTarget}
            onDeleteEntry={handleDeleteEntry}
          />
        </>
      )}

      {subView === 'planner' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          <Panel className="lg:col-span-7 p-5 sm:p-6 space-y-4">
            <SectionTitle title={t.physical.mealPlannerTitle} subtitle={t.physical.mealPlannerSubtitle} />
            <form onSubmit={handleAddMealPlan} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <select
                value={mpDay}
                onChange={(e) => setMpDay(e.target.value)}
                className="sm:col-span-3 min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
              >
                {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const).map((d) => (
                  <option key={d} value={d}>
                    {t.physicalSuite.nutrition.weekdays[d]}
                  </option>
                ))}
              </select>
              <select
                value={mpMealType}
                onChange={(e) => setMpMealType(e.target.value as MealType)}
                className="sm:col-span-2 min-h-[44px] px-2.5 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
              >
                <option value="breakfast">{t.physical.breakfast}</option>
                <option value="lunch">{t.physical.lunch}</option>
                <option value="dinner">{t.physical.dinner}</option>
                <option value="snack">{t.physical.snack}</option>
              </select>
              <input
                type="text"
                value={mpName}
                onChange={(e) => setMpName(e.target.value)}
                placeholder={t.physical.foodName}
                className="sm:col-span-4 min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
              />
              <input
                type="number"
                min={0}
                value={mpCalories}
                onChange={(e) => setMpCalories(e.target.value)}
                placeholder="kcal"
                className="sm:col-span-3 min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl tabular-nums"
              />
              <input
                type="text"
                value={mpIngredients}
                onChange={(e) => setMpIngredients(e.target.value)}
                placeholder={`${t.physical.ingredients} (${t.physicalSuite.nutrition.commaSeparatedHint})`}
                className="sm:col-span-9 min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl"
              />
              <button
                type="submit"
                className="sm:col-span-3 min-h-[44px] px-4 py-2 rounded-xl bg-[var(--pe-text)] text-[var(--pe-surface)] hover:opacity-90 text-xs font-semibold whitespace-nowrap transition-opacity"
              >
                + {t.physical.addToMeal}
              </button>
            </form>

            <div className="divide-y divide-[var(--pe-border)]">
              {data.mealPlans.map((mp) => (
                <div key={mp.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-[var(--pe-text)] truncate">{mp.mealName}</div>
                    <div className="text-xs text-[var(--pe-text-muted)] tabular-nums">
                      {t.physicalSuite.nutrition.weekdays[
                        mp.dayOfWeek as keyof typeof t.physicalSuite.nutrition.weekdays
                      ] ?? mp.dayOfWeek}{' '}
                      ·{' '}
                      {t.physical[mp.mealType as MealType] ?? mp.mealType}
                      {mp.calories > 0 ? ` · ${mp.calories} kcal` : ''}
                    </div>
                    {mp.ingredients.length > 0 && (
                      <div className="text-xs text-[var(--pe-text-muted)] truncate mt-0.5">{mp.ingredients.join(', ')}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        setActionError(null);
                        try {
                          await logEntry({
                            mealType: (['breakfast', 'lunch', 'dinner', 'snack'].includes(mp.mealType)
                              ? mp.mealType
                              : 'lunch') as MealType,
                            foodName: mp.mealName,
                            calories: mp.calories,
                            proteinG: mp.proteinG,
                            carbsG: mp.carbsG,
                            fatG: mp.fatG,
                            fiberG: 0,
                          });
                        } catch (err: any) {
                          setActionError(err?.message || t.physicalSuite.nutrition.unableLogPlannedMeal);
                        }
                      }}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] whitespace-nowrap transition-colors"
                    >
                      + {t.physical.addToMeal}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteMealPlan(mp.id)}
                      className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                      aria-label={`${t.physicalSuite.common.deleteItemPrefix} ${mp.mealName}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-3">
            <SectionTitle title={t.physical.shoppingListTitle} subtitle={t.physical.shoppingListSubtitle} />
            {dayData.shoppingList.length === 0 ? (
              <p className="text-xs text-[var(--pe-text-muted)]">—</p>
            ) : (
              <ul className="space-y-1.5 text-sm text-[var(--pe-text-secondary)] list-disc pl-5">
                {dayData.shoppingList.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <EducationalNote>
              {t.physicalSuite.nutrition.aiVisionNote}
            </EducationalNote>
          </Panel>
        </div>
      )}

      <NutritionSearchPanel
        open={sheetOpen}
        sheetMode={sheetMode}
        onChangeSheetMode={setSheetMode}
        activeMeal={activeMeal}
        onChangeActiveMeal={setActiveMeal}
        selectedDate={selectedDate}
        mealSections={mealSections}
        dailyTargets={dailyTargets}
        isPro={isPro}
        onClose={() => setSheetOpen(false)}
        onOpenBarcode={() => setBarcodeOpen(true)}
        onInspectTarget={setInspectorTarget}
        onActionError={setActionError}
        onLogEntry={logEntry}
        onBatchLogEntries={(items) => batchLogTemplates(items, selectedDate, activeMeal)}
      />

      {showCompleteDayModal && completeDayPlan && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
          role="dialog"
          aria-modal="true"
          aria-label={t.physical.mealActions.completeDayTitle}
          onClick={(e) => {
            if (e.target === e.currentTarget && !batchBusy) setShowCompleteDayModal(false);
          }}
        >
          <div className="w-full sm:max-w-2xl bg-[var(--pe-surface)] border border-[var(--pe-border)] rounded-t-3xl sm:rounded-2xl max-h-[90dvh] pb-[env(safe-area-inset-bottom)] sm:pb-0 overflow-y-auto shadow-2xl">
            <div className="sticky top-0 z-10 bg-[var(--pe-surface)] px-5 pt-4 pb-3 border-b border-[var(--pe-border)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display text-base font-bold text-[var(--pe-text)] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--pe-accent-amber)]" />
                  <span className="truncate">{t.physical.mealActions.completeDayTitle}</span>
                </div>
                <p className="text-xs text-[var(--pe-text-muted)] mt-0.5">
                  {t.physical.mealActions.completeDaySubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompleteDayModal(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[var(--pe-inset)] text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] shrink-0"
                aria-label={t.physical.closeBtn}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-[var(--pe-text-muted)]">
                    {t.physical.mealActions.remainingGapLabel} ({selectedDate})
                  </div>
                  <div className="font-mono text-sm font-bold text-[var(--pe-text)] tabular-nums mt-0.5">
                    {completeDayPlan.remKcal} kcal · P {completeDayPlan.remProt}g · C {completeDayPlan.remCarbs}g · F {completeDayPlan.remFat}g
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs shrink-0">
                  <span className="text-[var(--pe-text-muted)]">{t.physical.mealActions.completeDayTargetMeal}:</span>
                  <select
                    value={completeDayMeal}
                    onChange={(e) => setCompleteDayMeal(e.target.value as MealType)}
                    className="min-h-[44px] sm:min-h-[38px] px-2.5 py-1 text-xs font-semibold bg-[var(--pe-surface)] text-[var(--pe-text)] border border-[var(--pe-input-border)] rounded-lg"
                  >
                    {mealSections.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {completeDayPlan.remKcal < 120 && (
                <div className="p-3 rounded-xl border border-[var(--pe-accent-teal)]/40 bg-emerald-50/70 text-xs font-medium text-[var(--pe-accent-teal)] dark:bg-[#112420]">
                  {t.physical.mealActions.completeDayAlreadyMet}
                </div>
              )}

              <div className="space-y-3">
                {completeDayPlan.combos.map((combo) => (
                  <div
                    key={combo.id}
                    className="p-4 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display text-sm font-bold text-[var(--pe-text)]">
                          {combo.title}
                        </h4>
                        <div className="font-mono text-xs text-[var(--pe-accent-teal)] tabular-nums mt-0.5">
                          +{combo.totals.calories} kcal · P {combo.totals.proteinG}g · C {combo.totals.carbsG}g · F {combo.totals.fatG}g
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={batchBusy}
                        onClick={async () => {
                          const templates: CopiedNutritionTemplate[] = combo.items.map((it) => ({
                            mealType: completeDayMeal,
                            foodName: it.displayName,
                            calories: it.calories,
                            proteinG: it.proteinG,
                            carbsG: it.carbsG,
                            fatG: it.fatG,
                            fiberG: it.fiberG,
                            waterMl: 0,
                            notes: 'Complete Day combo',
                            nutritionDetail: it.detail,
                          }));
                          const created = await batchLogTemplates(templates, selectedDate, completeDayMeal);
                          if (created.length > 0) {
                            setActionNotice(`${t.physical.mealActions.completeDayAppliedNotice}: ${combo.title}`);
                            setShowCompleteDayModal(false);
                          }
                        }}
                        className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A664F] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#25A882] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
                      >
                        + {t.physical.mealActions.completeDayApplyBtn}
                      </button>
                    </div>
                    <div className="divide-y divide-[var(--pe-border)]">
                      {combo.items.map((it) => (
                        <div key={it.food.id} className="py-2 flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FoodIllustration
                              foodName={it.displayName}
                              category={it.food.category}
                              illustrationKey={it.detail.illustrationKey}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[var(--pe-text)] truncate">
                                {it.displayName}
                              </div>
                              <div className="text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums">
                                P {it.proteinG}g · C {it.carbsG}g · F {it.fatG}g
                              </div>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold text-[var(--pe-text)] tabular-nums shrink-0">
                            {it.calories} kcal
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {inspectorTarget && (
        <FoodDetailModal
          target={inspectorTarget}
          dailyTargets={dailyTargets}
          onClose={() => setInspectorTarget(null)}
          onConfirm={async (res) => {
            if (res.entryId) {
              await updateEntry(res.entryId, {
                mealType: res.mealType,
                foodName: res.foodName,
                calories: res.calories,
                proteinG: res.proteinG,
                carbsG: res.carbsG,
                fatG: res.fatG,
                fiberG: res.fiberG,
                nutritionDetail: res.nutritionDetail,
              });
            } else {
              await logEntry({
                mealType: res.mealType,
                foodName: res.foodName,
                calories: res.calories,
                proteinG: res.proteinG,
                carbsG: res.carbsG,
                fatG: res.fatG,
                fiberG: res.fiberG,
                nutritionDetail: res.nutritionDetail,
              });
              setSheetOpen(false);
            }
          }}
        />
      )}

      <AdBannerSlot placement="nutrition" compact />

      <BarcodeScannerModal
        open={barcodeOpen}
        onClose={() => setBarcodeOpen(false)}
        defaultDate={selectedDate}
        defaultMealType={activeMeal}
      />
    </div>
  );
};
