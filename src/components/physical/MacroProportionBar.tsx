import React from 'react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { computeMacroBreakdown } from '../../lib/nutrition/nutritionMetrics.ts';

interface MacroProportionBarProps {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG?: number;
  heightClass?: string;
  className?: string;
}

export const MacroProportionBar: React.FC<MacroProportionBarProps> = ({
  calories,
  proteinG,
  carbsG,
  fatG,
  fiberG = 0,
  heightClass = 'h-1.5',
  className = '',
}) => {
  const { proteinPct, carbsPct, fatPct } = computeMacroBreakdown({
    calories,
    proteinG,
    carbsG,
    fatG,
    fiberG,
  });

  const hasMacros = proteinPct + carbsPct + fatPct > 0;

  return (
    <div
      className={`w-full ${heightClass} rounded-full bg-[var(--pe-track)] overflow-hidden flex gap-px ${className}`}
      aria-hidden="true"
    >
      {hasMacros ? (
        <>
          {proteinPct > 0 && (
            <div
              className="h-full bg-[#0D7A5F] dark:bg-[#2CC295] transition-opacity duration-150"
              style={{ width: `${proteinPct}%` }}
            />
          )}
          {carbsPct > 0 && (
            <div
              className="h-full bg-[#2563EB] dark:bg-[#60A5FA] transition-opacity duration-150"
              style={{ width: `${carbsPct}%` }}
            />
          )}
          {fatPct > 0 && (
            <div
              className="h-full bg-[#D97706] dark:bg-[#FBBF24] transition-opacity duration-150"
              style={{ width: `${fatPct}%` }}
            />
          )}
        </>
      ) : null}
    </div>
  );
};

export const MacroLegendStrip: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { t } = useAppPreferences();

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[var(--pe-text-muted)] ${className}`}
    >
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-2 h-2 rounded-xs bg-[#0D7A5F] dark:bg-[#2CC295]" aria-hidden="true" />
        <span>{t.physical.protein}</span>
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-2 h-2 rounded-xs bg-[#2563EB] dark:bg-[#60A5FA]" aria-hidden="true" />
        <span>{t.physical.carbs}</span>
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="w-2 h-2 rounded-xs bg-[#D97706] dark:bg-[#FBBF24]" aria-hidden="true" />
        <span>{t.physical.fats}</span>
      </span>
    </div>
  );
};
