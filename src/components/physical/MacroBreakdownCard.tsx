import React from 'react';
import { Scale } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { computeMacroBreakdown, type DailyMacroTargets } from '../../lib/nutrition/nutritionMetrics.ts';

interface MacroBreakdownCardProps {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  targets?: DailyMacroTargets;
  title?: string;
  subtitle?: string;
  compact?: boolean;
  headerActions?: React.ReactNode;
}

export const MacroBreakdownCard: React.FC<MacroBreakdownCardProps> = ({
  calories,
  proteinG,
  carbsG,
  fatG,
  fiberG = 0,
  targets,
  title,
  subtitle,
  compact = false,
  headerActions,
}) => {
  const { t } = useAppPreferences();
  const mb = t.physical.macroBreakdown;

  const breakdown = computeMacroBreakdown(
    { calories, proteinG, carbsG, fatG, fiberG },
    targets
  );

  const statusText =
    breakdown.balanceProfile === 'balanced'
      ? mb.balancedStatus
      : breakdown.balanceProfile === 'protein-dense'
        ? mb.proteinDenseStatus
        : breakdown.balanceProfile === 'carb-dominant'
          ? mb.carbDominantStatus
          : breakdown.balanceProfile === 'fat-dense'
            ? mb.fatDenseStatus
            : mb.emptyStatus;

  const laggingLabel =
    breakdown.laggingMacro === 'protein'
      ? t.physical.protein.toLowerCase()
      : breakdown.laggingMacro === 'carbs'
        ? t.physical.carbs.toLowerCase()
        : breakdown.laggingMacro === 'fats'
          ? t.physical.fats.toLowerCase()
          : null;

  const macroColumns = [
    {
      key: 'protein',
      label: t.physical.protein,
      grams: breakdown.proteinG,
      kcal: breakdown.proteinKcal,
      pct: breakdown.proteinPct,
      targetPct: breakdown.targetProteinPct,
      dailySharePct: breakdown.proteinTargetSharePct,
      targetGrams: targets?.proteinG,
      textColor: 'text-[#0D7A5F] dark:text-[#2CC295]',
      barColor: 'bg-[#0D7A5F] dark:bg-[#2CC295]',
      extra: null as string | null,
    },
    {
      key: 'carbs',
      label: t.physical.carbs,
      grams: breakdown.carbsG,
      kcal: breakdown.carbsKcal,
      pct: breakdown.carbsPct,
      targetPct: breakdown.targetCarbsPct,
      dailySharePct: breakdown.carbsTargetSharePct,
      targetGrams: targets?.carbsG,
      textColor: 'text-[#2563EB] dark:text-[#60A5FA]',
      barColor: 'bg-[#2563EB] dark:bg-[#60A5FA]',
      extra: fiberG > 0 ? `${mb.netCarbs} ${breakdown.netCarbsG}g` : null,
    },
    {
      key: 'fats',
      label: t.physical.fats,
      grams: breakdown.fatG,
      kcal: breakdown.fatKcal,
      pct: breakdown.fatPct,
      targetPct: breakdown.targetFatPct,
      dailySharePct: breakdown.fatTargetSharePct,
      targetGrams: targets?.fatG,
      textColor: 'text-[#B45309] dark:text-[#FBBF24]',
      barColor: 'bg-[#B45309] dark:bg-[#FBBF24]',
      extra: null as string | null,
    },
  ];

  return (
    <div
      className={`${
        compact
          ? 'p-3.5 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]'
          : 'p-4 sm:p-5 rounded-2xl bg-[var(--pe-surface)] border border-[var(--pe-border)]'
      } space-y-3.5`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-[var(--pe-accent-teal)] shrink-0" />
            <h4 className="font-display text-xs sm:text-sm font-bold text-[var(--pe-text)]">
              {title || mb.title}
            </h4>
          </div>
          {subtitle && (
            <p className="text-[11px] text-[var(--pe-text-muted)] tabular-nums mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {headerActions && <div className="flex items-center gap-1.5 shrink-0">{headerActions}</div>}
      </div>

      {/* Stacked Caloric Distribution Bar + Target Split Reference */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-medium text-[var(--pe-text-muted)]">{mb.energyShareLabel}</span>
          <span className="font-mono font-semibold text-[var(--pe-text)] tabular-nums">
            P {breakdown.proteinPct}% · C {breakdown.carbsPct}% · F {breakdown.fatPct}%
            {targets && (
              <span className="font-normal text-[var(--pe-text-muted)] ml-2">
                ({mb.targetSplitLabel}: {breakdown.targetProteinPct}/{breakdown.targetCarbsPct}/{breakdown.targetFatPct})
              </span>
            )}
          </span>
        </div>

        <div
          className="h-3 w-full rounded-full bg-[var(--pe-track)] overflow-hidden flex gap-px"
          role="img"
          aria-label={`Protein ${breakdown.proteinPct}%, Carbs ${breakdown.carbsPct}%, Fats ${breakdown.fatPct}%`}
        >
          {breakdown.proteinPct > 0 && (
            <div
              className="h-full bg-[#0D7A5F] dark:bg-[#2CC295] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${breakdown.proteinPct}%` }}
            />
          )}
          {breakdown.carbsPct > 0 && (
            <div
              className="h-full bg-[#2563EB] dark:bg-[#60A5FA] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${breakdown.carbsPct}%` }}
            />
          )}
          {breakdown.fatPct > 0 && (
            <div
              className="h-full bg-[#B45309] dark:bg-[#FBBF24] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${breakdown.fatPct}%` }}
            />
          )}
        </div>

        {targets && (
          <div
            className="h-1 w-full rounded-full overflow-hidden flex opacity-45"
            aria-hidden="true"
            title={`${mb.targetSplitLabel}: ${breakdown.targetProteinPct}% / ${breakdown.targetCarbsPct}% / ${breakdown.targetFatPct}%`}
          >
            <div className="h-full bg-[#0D7A5F] dark:bg-[#2CC295]" style={{ width: `${breakdown.targetProteinPct}%` }} />
            <div className="h-full bg-[#2563EB] dark:bg-[#60A5FA]" style={{ width: `${breakdown.targetCarbsPct}%` }} />
            <div className="h-full bg-[#B45309] dark:bg-[#FBBF24]" style={{ width: `${breakdown.targetFatPct}%` }} />
          </div>
        )}
      </div>

      {/* 3-Column Macro Metrics */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1">
        {macroColumns.map((col) => (
          <div
            key={col.key}
            className={`${
              compact
                ? 'p-2.5 rounded-lg bg-[var(--pe-surface)] border border-[var(--pe-border)]'
                : 'p-3 rounded-xl bg-[var(--pe-inset)] border border-[var(--pe-border)]'
            } space-y-1.5`}
          >
            <div className="flex items-baseline justify-between gap-1">
              <span className={`text-[11px] font-semibold truncate ${col.textColor}`}>{col.label}</span>
              <span className="font-mono text-[11px] font-bold text-[var(--pe-text)] tabular-nums">
                {col.pct}%
              </span>
            </div>

            <div className="font-mono text-base sm:text-lg font-bold text-[var(--pe-text)] tabular-nums leading-tight">
              {col.grams}g
            </div>

            <div className="text-[10px] font-mono text-[var(--pe-text-muted)] tabular-nums">
              {col.kcal} kcal
              {col.extra ? ` · ${col.extra}` : ''}
            </div>

            {targets && typeof col.targetGrams === 'number' && col.targetGrams > 0 && (
              <div className="space-y-1 pt-0.5">
                <div className="h-1.5 rounded-full bg-[var(--pe-track)] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${col.barColor} transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`}
                    style={{ width: `${Math.min(100, Math.max(0, col.dailySharePct))}%` }}
                  />
                </div>
                <div className="text-[10px] font-mono text-[var(--pe-text-muted)] tabular-nums truncate">
                  {col.dailySharePct}% {mb.ofDailyTarget} ({col.targetGrams}g)
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Diet Balance Insight */}
      <div className="pt-2 border-t border-[var(--pe-border)] text-xs text-[var(--pe-text-secondary)] leading-relaxed">
        <span>{statusText}</span>
        {laggingLabel && (
          <span className="text-[var(--pe-text-muted)]">
            {' '}
            {mb.pairWithPrefix} {laggingLabel}.
          </span>
        )}
      </div>
    </div>
  );
};
