import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Droplets, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { MICRONUTRIENT_DAILY_VALUES } from '../../lib/nutrition/nutritionMetrics.ts';
import { Panel, ProgressBar } from '../ui/Primitives.tsx';
import { CalorieRing } from './CalorieRing.tsx';
import { MacroLegendStrip } from './MacroProportionBar.tsx';
import type { DailyNutritionAggregate } from '../../lib/nutrition/nutritionMetrics.ts';
import type { NutritionEntryItem } from '../../types/domain.ts';

const WATER_GOAL_ML = 2500;

interface NutritionTargetsCardProps {
  today: string;
  selectedDate: string;
  totalCals: number;
  totalProt: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  totalWater: number;
  totalHydrationWithFood: number;
  dailyAggregate: DailyNutritionAggregate;
  calTarget: number;
  protTarget: number;
  carbsTarget: number;
  fatTarget: number;
  dailyEnergyBreakdown: {
    proteinPct: number;
    carbsPct: number;
    fatPct: number;
    targetProteinPct: number;
    targetCarbsPct: number;
    targetFatPct: number;
  };
  foodEntries: NutritionEntryItem[];
  selectedCount: number;
  savingTargets: boolean;
  onSelectAllDay: () => void;
  onQuickAddWater: (ml: number) => void;
  onSaveTargets: (targets: {
    dailyCalorieTarget: number;
    dailyProteinTarget: number;
    dailyCarbsTarget: number;
    dailyFatTarget: number;
  }) => Promise<boolean>;
}

export const NutritionTargetsCard: React.FC<NutritionTargetsCardProps> = ({
  today,
  selectedDate,
  totalCals,
  totalProt,
  totalCarbs,
  totalFat,
  totalFiber,
  totalWater,
  totalHydrationWithFood,
  dailyAggregate,
  calTarget,
  protTarget,
  carbsTarget,
  fatTarget,
  dailyEnergyBreakdown,
  foodEntries,
  selectedCount,
  savingTargets,
  onSelectAllDay,
  onQuickAddWater,
  onSaveTargets,
}) => {
  const { t } = useAppPreferences();
  const [editingTargets, setEditingTargets] = useState(false);
  const [targetCalories, setTargetCalories] = useState<number>(calTarget);
  const [targetProtein, setTargetProtein] = useState<number>(protTarget);
  const [targetCarbs, setTargetCarbs] = useState<number>(carbsTarget);
  const [targetFat, setTargetFat] = useState<number>(fatTarget);
  const [showDailyMicros, setShowDailyMicros] = useState(false);

  const applyBalancedMacroSplit = (kcal: number, split: 'balanced' | 'high-protein' | 'low-carb') => {
    const ratios =
      split === 'high-protein'
        ? { p: 0.35, c: 0.4, f: 0.25 }
        : split === 'low-carb'
          ? { p: 0.35, c: 0.25, f: 0.4 }
          : { p: 0.3, c: 0.45, f: 0.25 };
    setTargetProtein(Math.round((kcal * ratios.p) / 4));
    setTargetCarbs(Math.round((kcal * ratios.c) / 4));
    setTargetFat(Math.round((kcal * ratios.f) / 9));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSaveTargets({
      dailyCalorieTarget: targetCalories,
      dailyProteinTarget: targetProtein,
      dailyCarbsTarget: targetCarbs,
      dailyFatTarget: targetFat,
    });
    if (ok) {
      setEditingTargets(false);
    }
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[var(--pe-text)]">
            {selectedDate === today ? t.physical.todayBudget : `${t.physical.nutrition} · ${selectedDate}`}
          </h2>
          <p className="text-xs text-[var(--pe-text-muted)] tabular-nums">
            {totalCals} {t.physical.consumed} · {calTarget} {t.physical.target} · {totalFiber}g {t.physical.fiber}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setTargetCalories(calTarget);
            setTargetProtein(protTarget);
            setTargetCarbs(carbsTarget);
            setTargetFat(fatTarget);
            setEditingTargets((prev) => !prev);
          }}
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{editingTargets ? t.physical.closeBtn : t.physical.targetsBtn}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-4 flex flex-col items-center justify-center gap-3">
          <CalorieRing consumed={totalCals} target={calTarget} size={156} strokeWidth={12} />
          <div className="flex items-center gap-5 text-xs tabular-nums">
            <div className="text-center">
              <div className="text-[var(--pe-text-muted)]">{t.physical.eaten}</div>
              <div className="font-mono font-semibold text-[var(--pe-text)]">{totalCals}</div>
            </div>
            <div className="w-px h-6 bg-[var(--pe-border)]" aria-hidden="true" />
            <div className="text-center">
              <div className="text-[var(--pe-text-muted)]">{t.physical.targetsBtn}</div>
              <div className="font-mono font-semibold text-[var(--pe-text)]">{calTarget}</div>
            </div>
          </div>
        </div>

        <div className="md:col-span-8 space-y-4">
          {[
            { label: t.physical.protein, consumed: totalProt, target: protTarget, color: 'var(--pe-accent-teal)' },
            { label: t.physical.carbs, consumed: totalCarbs, target: carbsTarget, color: 'var(--pe-accent-blue)' },
            { label: t.physical.fats, consumed: totalFat, target: fatTarget, color: 'var(--pe-accent-amber)' },
          ].map((macro) => {
            const left = Math.max(0, Math.round((macro.target - macro.consumed) * 10) / 10);
            const pct = macro.target > 0 ? (macro.consumed / macro.target) * 100 : 0;
            return (
              <div key={macro.label} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-[var(--pe-text)]">{macro.label}</span>
                  <div className="font-mono tabular-nums text-xs">
                    <span className="font-semibold text-[var(--pe-text)]">{macro.consumed}g</span>
                    <span className="text-[var(--pe-text-muted)]">
                      {' '}
                      / {macro.target}g · {left}g {t.physical.left}
                    </span>
                  </div>
                </div>
                <ProgressBar percent={pct} colorHex={macro.color} />
              </div>
            );
          })}

          <div className="pt-1 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium text-[var(--pe-text-muted)]">
                  {t.physical.macroBreakdown.energyShareLabel}
                </span>
                <MacroLegendStrip />
              </div>
              <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
                P {dailyEnergyBreakdown.proteinPct}% · C {dailyEnergyBreakdown.carbsPct}% · F {dailyEnergyBreakdown.fatPct}%
                <span className="font-normal text-[var(--pe-text-muted)] ml-1.5">
                  ({dailyEnergyBreakdown.targetProteinPct}/{dailyEnergyBreakdown.targetCarbsPct}/{dailyEnergyBreakdown.targetFatPct})
                </span>
              </span>
            </div>
            <div
              className="h-2.5 w-full rounded-full bg-[var(--pe-track)] overflow-hidden flex gap-px"
              aria-label={`Daily energy split: Protein ${dailyEnergyBreakdown.proteinPct}%, Carbs ${dailyEnergyBreakdown.carbsPct}%, Fats ${dailyEnergyBreakdown.fatPct}%`}
            >
              {dailyEnergyBreakdown.proteinPct > 0 && (
                <div
                  className="h-full bg-[#0D7A5F] dark:bg-[#2CC295] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: `${dailyEnergyBreakdown.proteinPct}%` }}
                />
              )}
              {dailyEnergyBreakdown.carbsPct > 0 && (
                <div
                  className="h-full bg-[#2563EB] dark:bg-[#60A5FA] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: `${dailyEnergyBreakdown.carbsPct}%` }}
                />
              )}
              {dailyEnergyBreakdown.fatPct > 0 && (
                <div
                  className="h-full bg-[#D97706] dark:bg-[#FBBF24] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: `${dailyEnergyBreakdown.fatPct}%` }}
                />
              )}
            </div>
            {foodEntries.length > 0 && selectedCount === 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--pe-text-muted)]">
                <span>{t.physical.macroBreakdown.selectItemsHint}</span>
                <button
                  type="button"
                  onClick={onSelectAllDay}
                  className="min-h-[44px] sm:min-h-0 px-1 inline-flex items-center font-semibold text-[var(--pe-accent-teal)] hover:underline whitespace-nowrap"
                >
                  {t.physical.macroBreakdown.selectAllDayBtn}
                </button>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--pe-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Droplets className="w-4 h-4 text-[var(--pe-accent-blue)] shrink-0" />
              <div>
                <div className="text-xs font-semibold text-[var(--pe-text)]">{t.physical.hydration}</div>
                <div className="text-xs text-[var(--pe-text-muted)] font-mono tabular-nums">
                  {totalWater} / {WATER_GOAL_ML} ml · {t.physical.nutritionDetail.foodWater} +{dailyAggregate.foodWaterG}ml ({Math.round((totalHydrationWithFood / WATER_GOAL_ML) * 100)}%)
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[250, 500, 750].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => onQuickAddWater(ml)}
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] active:scale-[0.97] transition-all tabular-nums whitespace-nowrap"
                >
                  +{ml}ml
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Macro Subtypes, Bioactives & Micronutrients Summary */}
      <div className="pt-4 border-t border-[var(--pe-border)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-semibold text-[var(--pe-accent-blue)]">{t.physical.carbs}</div>
            <div className="font-mono text-[var(--pe-text-secondary)] tabular-nums">
              {t.physical.nutritionDetail.sugars} {dailyAggregate.sugarG}g · {t.physical.nutritionDetail.complexCarbs} {dailyAggregate.complexCarbsG}g · {t.physical.fiber} {totalFiber}g
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="font-semibold text-[var(--pe-accent-amber)]">{t.physical.fats}</div>
            <div className="font-mono text-[var(--pe-text-secondary)] tabular-nums">
              {t.physical.nutritionDetail.saturatedFat} {dailyAggregate.saturatedFatG}g · Mono {dailyAggregate.monounsaturatedFatG}g · Ω3 {dailyAggregate.omega3G}g · Colest {dailyAggregate.cholesterolMg}mg
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="font-semibold text-[var(--pe-accent-teal)] inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t.physical.nutritionDetail.antioxidantIndex}
            </div>
            <div className="font-mono text-[var(--pe-text)] tabular-nums">
              {dailyAggregate.avgAntioxidantPct}%{' '}
              <span className="font-sans text-[var(--pe-text-muted)]">
                {dailyAggregate.avgAntioxidantPct >= 70
                  ? t.physical.nutritionDetail.antioxidantHigh
                  : dailyAggregate.avgAntioxidantPct >= 35
                    ? t.physical.nutritionDetail.antioxidantModerate
                    : t.physical.nutritionDetail.antioxidantLow}
              </span>
            </div>
          </div>
          <div className="space-y-0.5">
            <div className="font-semibold text-[var(--pe-accent-blue)]">{t.physical.nutritionDetail.totalHydrationWithFood}</div>
            <div className="font-mono text-[var(--pe-text)] tabular-nums">
              {totalHydrationWithFood} ml{' '}
              <span className="text-[var(--pe-text-muted)]">
                ({totalWater}ml + {dailyAggregate.foodWaterG}ml)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowDailyMicros((prev) => !prev)}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-xl border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-semibold text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors whitespace-nowrap"
          >
            <span>
              {showDailyMicros
                ? t.physical.nutritionDetail.hideMicronutrients
                : t.physical.nutritionDetail.showMicronutrients}
            </span>
            {showDailyMicros ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <span className="text-[11px] font-mono text-[var(--pe-text-muted)] tabular-nums">
            {t.physical.nutritionDetail.dailyMicronutrients} · {t.physical.nutritionDetail.dailyValuePct}
          </span>
        </div>

        {showDailyMicros && (
          <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                heading: t.physical.nutritionDetail.vitaminsLabel,
                barClass: 'bg-[#0D7A5F] dark:bg-[#2CC295]',
                rows: [
                  { label: t.physical.nutritionDetail.vitA, val: dailyAggregate.micronutrients.vitaminAMcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminAMcg },
                  { label: t.physical.nutritionDetail.vitC, val: dailyAggregate.micronutrients.vitaminCMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminCMg },
                  { label: t.physical.nutritionDetail.vitD, val: dailyAggregate.micronutrients.vitaminDMcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminDMcg },
                  { label: t.physical.nutritionDetail.vitE, val: dailyAggregate.micronutrients.vitaminEMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminEMg },
                  { label: t.physical.nutritionDetail.vitB12, val: dailyAggregate.micronutrients.vitaminB12Mcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.vitaminB12Mcg },
                  { label: t.physical.nutritionDetail.folate, val: dailyAggregate.micronutrients.folateMcg, unit: 'mcg', dv: MICRONUTRIENT_DAILY_VALUES.folateMcg },
                ],
              },
              {
                heading: t.physical.nutritionDetail.mineralsLabel,
                barClass: 'bg-[#D97706] dark:bg-[#FBBF24]',
                rows: [
                  { label: t.physical.nutritionDetail.calcium, val: dailyAggregate.micronutrients.calciumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.calciumMg },
                  { label: t.physical.nutritionDetail.iron, val: dailyAggregate.micronutrients.ironMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.ironMg },
                  { label: t.physical.nutritionDetail.magnesium, val: dailyAggregate.micronutrients.magnesiumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.magnesiumMg },
                  { label: t.physical.nutritionDetail.potassium, val: dailyAggregate.micronutrients.potassiumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.potassiumMg },
                  { label: t.physical.nutritionDetail.zinc, val: dailyAggregate.micronutrients.zincMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.zincMg },
                  { label: t.physical.nutritionDetail.sodium, val: dailyAggregate.micronutrients.sodiumMg, unit: 'mg', dv: MICRONUTRIENT_DAILY_VALUES.sodiumMg },
                ],
              },
            ].map((group) => (
              <div key={group.heading} className="space-y-2">
                <div className="text-[11px] font-semibold text-[var(--pe-text-muted)]">{group.heading}</div>
                {group.rows.map((m) => {
                  const pct = m.dv > 0 ? Math.min(100, Math.round((m.val / m.dv) * 100)) : 0;
                  return (
                    <div key={m.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--pe-text-secondary)]">{m.label}</span>
                        <span className="font-mono tabular-nums text-[var(--pe-text)]">
                          {m.val} {m.unit}
                          <span className="text-[11px] text-[var(--pe-text-muted)] ml-1.5">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[var(--pe-track)] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${group.barClass} transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {editingTargets && (
        <form onSubmit={handleSubmit} className="pt-4 border-t border-[var(--pe-border)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--pe-text)]">{t.physical.targetsBtn}</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'balanced', label: '30/45/25' },
                  { id: 'high-protein', label: '35/40/25' },
                  { id: 'low-carb', label: '35/25/40' },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyBalancedMacroSplit(targetCalories, preset.id)}
                  className="min-h-[44px] sm:min-h-[36px] px-3 sm:px-2.5 py-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)] text-[11px] font-medium text-[var(--pe-text-secondary)] hover:text-[var(--pe-text)] hover:border-[var(--pe-border-strong)] transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <label className="block">
              <span className="text-[11px] text-[var(--pe-text-muted)]">{t.physical.calories}</span>
              <input
                type="number"
                min={800}
                max={8000}
                value={targetCalories}
                onChange={(e) => setTargetCalories(Number(e.target.value) || 0)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-[var(--pe-text-muted)]">{t.physical.protein} (g)</span>
              <input
                type="number"
                min={20}
                max={500}
                value={targetProtein}
                onChange={(e) => setTargetProtein(Number(e.target.value) || 0)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-[var(--pe-text-muted)]">{t.physical.carbs} (g)</span>
              <input
                type="number"
                min={20}
                max={900}
                value={targetCarbs}
                onChange={(e) => setTargetCarbs(Number(e.target.value) || 0)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] text-[var(--pe-text-muted)]">{t.physical.fats} (g)</span>
              <input
                type="number"
                min={15}
                max={400}
                value={targetFat}
                onChange={(e) => setTargetFat(Number(e.target.value) || 0)}
                className="mt-1 w-full min-h-[44px] px-3 py-2 text-sm border border-[var(--pe-input-border)] rounded-xl tabular-nums"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingTargets}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--pe-text)] text-[var(--pe-surface)] text-xs font-semibold hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
            >
              {savingTargets ? '...' : t.physical.saveTargets}
            </button>
          </div>
        </form>
      )}
    </Panel>
  );
};
