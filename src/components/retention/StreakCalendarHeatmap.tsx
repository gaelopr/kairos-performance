import React, { useMemo, useState } from 'react';
import { CalendarDays, Check, Flame, ShieldCheck, Snowflake } from 'lucide-react';
import type {
  HabitCompletionItem,
  NutritionEntryItem,
  StreakSummary,
  TaskItem,
  WorkoutItem,
} from '../../types/domain.ts';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { formatDisplayDate, todayIso } from '../../lib/utils/format.ts';
import {
  buildStreakHeatmapModel,
  type HeatmapIntensity,
  type StreakHeatmapCell,
} from '../../lib/retention/streakCalendar.ts';
import { Panel } from '../ui/Primitives.tsx';
import { useCountUpNumber } from './StreakCounterEffect.tsx';

interface StreakCalendarHeatmapProps {
  streakSummary: StreakSummary;
  nutritionEntries?: NutritionEntryItem[];
  workouts?: WorkoutItem[];
  tasks?: TaskItem[];
  habitCompletions?: HabitCompletionItem[];
}

type HeatmapRangeWeeks = 12 | 20;

const CELL_TONE_CLASSES: Record<HeatmapIntensity, string> = {
  0: 'bg-[#F2F0EB] hover:bg-[#E7E4DC] text-[#6F6F6A] dark:bg-[#232327] dark:hover:bg-[#2E2E34] dark:text-gray-soft',
  1: 'bg-[#D1FAE5] hover:bg-[#A7F3D0] text-[#065F46] dark:bg-[#064E3B]/70 dark:hover:bg-[#065F46] dark:text-[#6EE7B7]',
  2: 'bg-[#6EE7B7] hover:bg-[#34D399] text-[#064E3B] dark:bg-[#059669]/70 dark:hover:bg-[#10B981]/80 dark:text-[#ECFDF5]',
  3: 'bg-teal-deep hover:bg-[#0B6951] text-white dark:bg-teal-muted dark:hover:bg-[#25AA82] dark:text-navy',
  4: 'bg-[#09614B] hover:bg-[#074E3C] text-white dark:bg-[#34D399] dark:hover:bg-teal-muted dark:text-navy',
};

export const StreakCalendarHeatmap: React.FC<StreakCalendarHeatmapProps> = ({
  streakSummary,
  nutritionEntries = [],
  workouts = [],
  tasks = [],
  habitCompletions = [],
}) => {
  const { accessibility, language, timezone, t } = useAppPreferences();
  const hm = t.core.retention.heatmap;
  const today = todayIso(timezone);
  const [weeksCount, setWeeksCount] = useState<HeatmapRangeWeeks>(12);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  const model = useMemo(
    () =>
      buildStreakHeatmapModel({
        streakSummary,
        todayIso: today,
        weeksCount,
        language,
        timeZone: timezone,
        activity: {
          nutritionEntries,
          workouts,
          tasks,
          habitCompletions,
        },
      }),
    [streakSummary, today, weeksCount, language, timezone, nutritionEntries, workouts, tasks, habitCompletions]
  );

  const { displayValue: animatedHeatmapStreak } = useCountUpNumber(
    model.consecutiveStreakDays,
    reducedMotion
  );

  const activeSelectedIso = selectedIso ?? model.defaultSelectedIso;

  const selectedCell = useMemo<StreakHeatmapCell | null>(() => {
    for (const week of model.weeks) {
      for (const day of week.days) {
        if (day.iso === activeSelectedIso && !day.isFuture) {
          return day;
        }
      }
    }
    for (let w = model.weeks.length - 1; w >= 0; w--) {
      const week = model.weeks[w];
      if (!week) continue;
      for (let d = week.days.length - 1; d >= 0; d--) {
        const candidate = week.days[d];
        if (candidate && !candidate.isFuture) return candidate;
      }
    }
    return null;
  }, [model.weeks, activeSelectedIso]);

  const describeStatus = (cell: StreakHeatmapCell): string => {
    if (cell.isFrozen) {
      return hm.statusFrozen;
    }
    if (cell.inCurrentStreak && cell.streakDayNumber !== null) {
      return hm.statusStreak
        .replace('{n}', String(cell.streakDayNumber))
        .replace('{total}', String(model.consecutiveStreakDays));
    }
    if (cell.goalsCompleted >= 2) {
      return hm.statusQualified;
    }
    if (cell.goalsCompleted === 1 || cell.habitCompletionsCount > 0) {
      return hm.statusPartial;
    }
    return hm.statusNone;
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      {/* Header Row: Consecutive Days Readout + Range Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-[#6F6F6A] dark:text-gray-soft">
            <CalendarDays className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
            <span>{hm.title}</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#161615] dark:text-ivory tabular-nums inline-flex items-center gap-1.5">
              <Flame
                className={`w-5 h-5 shrink-0 ${
                  model.consecutiveStreakDays > 0
                    ? 'text-amber-500 dark:text-amber-400'
                    : 'text-gray-soft'
                }`}
              />
              <span>
                {animatedHeatmapStreak}{' '}
                {model.consecutiveStreakDays === 1 ? hm.daySingular : hm.dayPlural}
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6F6F6A] dark:text-gray-soft tabular-nums">
            <span>
              {hm.best}: {model.longestStreakDays}d
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {model.qualifyingDaysInWindow}/{model.totalDaysInWindow} {hm.goalDays}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {hm.today}: {streakSummary.todayGoalsCompleted}/3
            </span>
            {model.streakWindowStartIso && model.streakWindowEndIso && model.consecutiveStreakDays > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-teal-deep dark:text-teal-muted font-medium">
                  {formatDisplayDate(model.streakWindowStartIso, language)} –{' '}
                  {formatDisplayDate(model.streakWindowEndIso, language)}
                </span>
              </>
            )}
          </div>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F0EB] dark:bg-[#131316] border border-[#E4E2DC] dark:border-[#27272A] self-start shrink-0"
          role="group"
          aria-label={hm.rangeAria}
        >
          {(
            [
              { weeks: 12 as const, label: hm.weeks12 },
              { weeks: 20 as const, label: hm.weeks20 },
            ] as const
          ).map((option) => (
            <button
              key={option.weeks}
              type="button"
              onClick={() => setWeeksCount(option.weeks)}
              className={`min-h-[44px] sm:min-h-[36px] px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                weeksCount === option.weeks
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Matrix */}
      <div className="overflow-x-auto pb-1 -mx-1 px-1">
        <div className="inline-flex items-start gap-2 min-w-max">
          {/* Weekday Axis Labels */}
          <div className="flex flex-col gap-1 pt-5 shrink-0 select-none" aria-hidden="true">
            {hm.weekdays.map((label, idx) => (
              <div
                key={`${label}-${idx}`}
                className="h-[18px] sm:h-[22px] w-4 flex items-center justify-end text-[10px] font-medium text-[#6F6F6A] dark:text-gray-soft"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Week Columns */}
          <div
            className="flex items-start gap-1 sm:gap-1.5"
            role="grid"
            aria-label={hm.gridAria}
          >
            {model.weeks.map((week) => (
              <div key={week.weekStartIso} className="flex flex-col gap-1 sm:gap-1.5">
                <div className="h-4 flex items-end text-[10px] font-medium text-[#6F6F6A] dark:text-gray-soft whitespace-nowrap select-none">
                  {week.monthLabel ?? ''}
                </div>

                {week.days.map((day) => {
                  if (day.isFuture) {
                    return (
                      <div
                        key={day.iso}
                        aria-hidden="true"
                        className="w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] rounded-[5px] border border-dashed border-[#E4E2DC]/60 dark:border-[#27272A]/60 opacity-40"
                      />
                    );
                  }

                  const isSelected = selectedCell?.iso === day.iso;
                  const cellClass = day.isFrozen
                    ? 'bg-[#E0F2FE] border border-[#0284C7]/60 text-[#0369A1] hover:bg-[#BAE6FD] dark:bg-[#0C2131] dark:border-[#38BDF8]/60 dark:text-[#38BDF8]'
                    : CELL_TONE_CLASSES[day.intensity];

                  const outlineClass = isSelected
                    ? 'ring-2 ring-[#161615] dark:ring-ivory ring-offset-1 ring-offset-white dark:ring-offset-[#18181B]'
                    : day.isStreakAnchor || (day.isToday && day.inCurrentStreak)
                      ? 'ring-2 ring-amber-500/80 dark:ring-amber-400 ring-offset-1 ring-offset-white dark:ring-offset-[#18181B]'
                      : day.isToday
                        ? 'ring-1 ring-[#161615]/50 dark:ring-ivory/50'
                        : '';

                  return (
                    <button
                      key={day.iso}
                      type="button"
                      onClick={() => setSelectedIso(day.iso)}
                      aria-pressed={isSelected}
                      aria-label={`${formatDisplayDate(day.iso, language)} — ${describeStatus(day)}`}
                      title={`${formatDisplayDate(day.iso, language)} · ${describeStatus(day)}`}
                      className={`w-[18px] h-[18px] sm:w-[22px] sm:h-[22px] rounded-[5px] flex items-center justify-center transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-deep ${cellClass} ${outlineClass}`}
                    >
                      {day.isFrozen ? (
                        <Snowflake className="w-2.5 h-2.5" aria-hidden="true" />
                      ) : day.isStreakAnchor ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-300 dark:bg-navy" aria-hidden="true" />
                      ) : day.isToday ? (
                        <span className="w-1 h-1 rounded-full bg-current opacity-80" aria-hidden="true" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Day Inspector + Heatmap Legend */}
      <div className="pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] flex flex-col md:flex-row md:items-center justify-between gap-3">
        {selectedCell && (
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-[#161615] dark:text-ivory tabular-nums">
                {formatDisplayDate(selectedCell.iso, language)}
                {selectedCell.isToday ? ` ${hm.todayTag}` : ''}
              </span>
              <span aria-hidden="true" className="text-gray-soft">·</span>
              <span
                className={
                  selectedCell.isFrozen
                    ? 'font-medium text-[#0284C7] dark:text-[#38BDF8] inline-flex items-center gap-1'
                    : selectedCell.inCurrentStreak
                      ? 'font-medium text-teal-deep dark:text-teal-muted'
                      : 'text-[#6F6F6A] dark:text-gray-soft'
                }
              >
                {selectedCell.isFrozen && <ShieldCheck className="w-3.5 h-3.5 shrink-0" />}
                <span>{describeStatus(selectedCell)}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6F6F6A] dark:text-gray-soft tabular-nums">
              {[
                { label: hm.nutrition, done: selectedCell.nutritionDone },
                { label: hm.workout, done: selectedCell.workoutDone },
                { label: hm.tasks, done: selectedCell.tasksDone },
              ].map((item) => (
                <span
                  key={item.label}
                  className={`inline-flex items-center gap-1 ${
                    item.done
                      ? 'text-teal-deep dark:text-teal-muted font-medium'
                      : 'text-[#6F6F6A] dark:text-gray-soft'
                  }`}
                >
                  {item.done ? (
                    <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="inline-block w-2.5 text-center" aria-hidden="true">–</span>
                  )}
                  <span>{item.label}</span>
                </span>
              ))}
              {selectedCell.habitCompletionsCount > 0 && (
                <span>
                  · {selectedCell.habitCompletionsCount}{' '}
                  {selectedCell.habitCompletionsCount === 1 ? hm.habitSingular : hm.habitPlural}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6F6F6A] dark:text-gray-soft shrink-0">
          <span>{hm.less}</span>
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="w-3 h-3 rounded-[3px] bg-[#F2F0EB] dark:bg-[#232327]" />
            <span className="w-3 h-3 rounded-[3px] bg-[#D1FAE5] dark:bg-[#064E3B]/70" />
            <span className="w-3 h-3 rounded-[3px] bg-[#6EE7B7] dark:bg-[#059669]/70" />
            <span className="w-3 h-3 rounded-[3px] bg-teal-deep dark:bg-teal-muted" />
            <span className="w-3 h-3 rounded-[3px] bg-[#09614B] dark:bg-[#34D399]" />
          </div>
          <span>{hm.activeStreak}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-3 rounded-[3px] bg-[#E0F2FE] border border-[#0284C7]/60 dark:bg-[#0C2131] dark:border-[#38BDF8]/60 inline-flex items-center justify-center">
              <Snowflake className="w-2 h-2 text-[#0369A1] dark:text-[#38BDF8]" />
            </span>
            <span>{hm.freeze}</span>
          </span>
        </div>
      </div>
    </Panel>
  );
};
