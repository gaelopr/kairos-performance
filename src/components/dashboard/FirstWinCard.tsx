import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Sparkles, X } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import type { BootstrapPayload } from '../../types/domain.ts';
import { navigateToSection, type NavView } from '../layout/NavView.ts';
import { Panel } from '../ui/Primitives.tsx';

const FIRST_WIN_DISMISSED_KEY = 'kairos_first_win_dismissed_v1';

interface FirstWinCardProps {
  data: BootstrapPayload;
  onNavigate: (view: NavView) => void;
  onOpenHabits?: () => void;
}

export const FirstWinCard: React.FC<FirstWinCardProps> = ({
  data,
  onNavigate,
  onOpenHabits,
}) => {
  const { t } = useAppPreferences();
  const fw = t.core.dashboard.firstWin;

  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(FIRST_WIN_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  const activePillars = new Set(data.profile.activePillars);

  const steps = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      actionLabel: string;
      done: boolean;
      onAction: () => void;
    }> = [];

    if (activePillars.has('physical')) {
      items.push({
        id: 'meal',
        title: fw.stepMealTitle,
        actionLabel: fw.stepMealAction,
        done: data.nutritionEntries.length > 0,
        onAction: () => navigateToSection('physical', 'nutrition'),
      });
    }

    if (activePillars.has('mental') || items.length === 0) {
      items.push({
        id: 'focus',
        title: fw.stepFocusTitle,
        actionLabel: fw.stepFocusAction,
        done:
          data.habitCompletions.length > 0 ||
          data.workSessions.length > 0 ||
          data.studySessions.length > 0,
        onAction: () => {
          if (onOpenHabits) {
            onOpenHabits();
          } else {
            onNavigate('mental');
          }
        },
      });
    }

    if (activePillars.has('economic')) {
      items.push({
        id: 'money',
        title: fw.stepMoneyTitle,
        actionLabel: fw.stepMoneyAction,
        done: data.transactions.length > 0 || data.savingsGoals.length > 0,
        onAction: () => navigateToSection('economic', 'transactions'),
      });
    }

    if (items.length < 3) {
      items.push({
        id: 'habit',
        title: fw.stepHabitTitle,
        actionLabel: fw.stepHabitAction,
        done: data.habitCompletions.length > 0,
        onAction: () => {
          if (onOpenHabits) {
            onOpenHabits();
          } else {
            onNavigate('mental');
          }
        },
      });
    }

    return items.slice(0, 3);
  }, [
    activePillars,
    data.habitCompletions.length,
    data.nutritionEntries.length,
    data.savingsGoals.length,
    data.studySessions.length,
    data.transactions.length,
    data.workSessions.length,
    fw,
    onNavigate,
    onOpenHabits,
  ]);

  const completedCount = steps.filter((s) => s.done).length;
  const allCompleted = steps.length > 0 && completedCount === steps.length;
  const isEarlyAccount = data.streakSummary.currentStreak <= 2;

  if (dismissed || !isEarlyAccount) {
    return null;
  }

  const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(FIRST_WIN_DISMISSED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <Panel className="p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="text-xs text-teal-deep dark:text-teal-muted font-medium tabular-nums">
            {fw.kicker} · {fw.progressTemplate.replace('{done}', String(completedCount)).replace('{total}', String(steps.length))}
          </div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory flex items-center gap-2">
            {allCompleted && <Sparkles className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />}
            <span>{allCompleted ? fw.completedTitle : fw.title}</span>
          </h2>
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft leading-relaxed">
            {fw.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label={fw.dismissAria}
          className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl text-[#6F6F6A] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#27272A] shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="h-1.5 rounded-full bg-[#ECEAE4] dark:bg-[#27272A] overflow-hidden">
        <div
          className="h-full rounded-full bg-teal-deep dark:bg-teal-muted transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
        {steps.map((step) => (
          <div
            key={step.id}
            className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {step.done ? (
                <CheckCircle2 className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-[#94A3B8] dark:text-[#52525B] shrink-0" />
              )}
              <span
                className={`text-sm truncate ${
                  step.done
                    ? 'line-through text-[#6F6F6A] dark:text-gray-soft'
                    : 'font-medium text-[#161615] dark:text-ivory'
                }`}
              >
                {step.title}
              </span>
            </div>

            {!step.done && (
              <button
                type="button"
                onClick={step.onAction}
                className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F8F7F4] hover:bg-[#EFECE6] dark:bg-navy dark:hover:bg-[#232329] border border-[#E4E2DC] dark:border-[#27272A] text-xs font-semibold text-[#161615] dark:text-ivory inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>{step.actionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
};
