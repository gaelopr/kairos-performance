import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Share2 } from 'lucide-react';
import type { GoalItem, Pillar } from '../../types/domain.ts';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { EASE_OUT_EXPO, staggerDelay } from '../../lib/motion/presets.ts';
import { Panel, ProgressBar } from '../ui/Primitives.tsx';

interface WeeklyProgressCardProps {
  goals: GoalItem[];
  onOpenGoals: () => void;
  onShareWeekly?: () => void;
  adaptiveInsights?: Array<{ id: string; title: string; suggestion: string }>;
}

const CORE_PILLARS: Array<{
  id: Pillar;
  colorVar: string;
  textClass: string;
}> = [
  {
    id: 'economic',
    colorVar: 'var(--pe-accent-teal)',
    textClass: 'text-teal-deep dark:text-teal-muted',
  },
  {
    id: 'physical',
    colorVar: 'var(--pe-accent-blue)',
    textClass: 'text-[#2563EB] dark:text-[#60A5FA]',
  },
  {
    id: 'mental',
    colorVar: 'var(--pe-accent-amber)',
    textClass: 'text-[#B45309] dark:text-[#FBBF24]',
  },
];

function computeGoalPercent(goal: Pick<GoalItem, 'currentValue' | 'targetValue'>): number {
  if (!Number.isFinite(goal.targetValue) || goal.targetValue <= 0) return 0;
  const raw = (goal.currentValue / goal.targetValue) * 100;
  return Math.max(0, Math.min(100, raw));
}

export const WeeklyProgressCard: React.FC<WeeklyProgressCardProps> = ({
  goals,
  onOpenGoals,
  onShareWeekly,
  adaptiveInsights = [],
}) => {
  const { accessibility, t } = useAppPreferences();
  const wp = t.core.dashboard.weeklyProgress;
  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  const summary = useMemo(() => {
    const activePillarGoals = goals.filter(
      (g) =>
        g.status === 'active' &&
        (g.pillar === 'economic' || g.pillar === 'physical' || g.pillar === 'mental')
    );

    const aggregatePct =
      activePillarGoals.length > 0
        ? Math.round(
            activePillarGoals.reduce((sum, g) => sum + computeGoalPercent(g), 0) /
              activePillarGoals.length
          )
        : 0;

    const labelByPillar: Record<string, string> = {
      economic: t.dailyHabits.economic,
      physical: t.dailyHabits.physical,
      mental: t.dailyHabits.mental,
    };

    const byPillar = CORE_PILLARS.map((pillar) => {
      const activeList = activePillarGoals.filter((g) => g.pillar === pillar.id);
      const avgPct =
        activeList.length > 0
          ? Math.round(
              activeList.reduce((sum, g) => sum + computeGoalPercent(g), 0) / activeList.length
            )
          : 0;

      return {
        ...pillar,
        label: labelByPillar[pillar.id],
        activeCount: activeList.length,
        avgPct,
      };
    });

    return {
      activeCount: activePillarGoals.length,
      aggregatePct,
      byPillar,
    };
  }, [goals, t]);

  const size = 92;
  const strokeWidth = 7;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const sectorArc = (104 / 360) * circumference;

  const handleShareClick = () => {
    if (onShareWeekly) {
      onShareWeekly();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kairos:open-weekly-share'));
    }
  };

  return (
    <Panel className="p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
          {wp.title}
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShareClick}
            className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] hover:border-teal-deep dark:hover:border-teal-muted text-[11px] font-semibold text-teal-deep dark:text-teal-muted inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Share2 className="w-3 h-3" />
            <span>{wp.shareRecapBtn}</span>
          </button>
          <button
            type="button"
            onClick={onOpenGoals}
            className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 text-xs font-medium text-[#6F6F6A] dark:text-gray-soft hover:text-teal-deep dark:hover:text-teal-muted hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>{t.nav.goals}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div
          className="relative inline-flex items-center justify-center shrink-0"
          style={{ width: size, height: size }}
          role="img"
          aria-label={wp.ariaSummary
            .replace('{pct}', String(summary.aggregatePct))
            .replace('{count}', String(summary.activeCount))}
        >
          <svg width={size} height={size}>
            {summary.byPillar.map((pillar, idx) => {
              const startDeg = -82 + idx * 120;
              const fillLen = Math.max(0.01, (pillar.avgPct / 100) * sectorArc);
              return (
                <g key={pillar.id}>
                  <circle
                    cx={center}
                    cy={center}
                    r={radius}
                    fill="none"
                    stroke="var(--pe-track)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={`${sectorArc} ${circumference}`}
                    transform={`rotate(${startDeg} ${center} ${center})`}
                  />
                  {pillar.avgPct > 0 && (
                    <motion.circle
                      cx={center}
                      cy={center}
                      r={radius}
                      fill="none"
                      stroke={pillar.colorVar}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      initial={
                        reducedMotion
                          ? { strokeDasharray: `${fillLen} ${circumference}` }
                          : { strokeDasharray: `0 ${circumference}` }
                      }
                      animate={{ strokeDasharray: `${fillLen} ${circumference}` }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.65,
                        delay: staggerDelay(idx, 0.06, 3),
                        ease: EASE_OUT_EXPO,
                      }}
                      transform={`rotate(${startDeg} ${center} ${center})`}
                    />
                  )}
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
            <span className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums leading-none">
              {summary.aggregatePct}%
            </span>
            <span className="mt-1 text-[10px] font-medium text-[#6F6F6A] dark:text-gray-soft tabular-nums">
              {summary.activeCount}{' '}
              {summary.activeCount === 1 ? wp.goalSingular : wp.goalPlural}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          {summary.byPillar.map((pillar, idx) => (
            <motion.div
              key={pillar.id}
              initial={reducedMotion ? false : { opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.34,
                delay: staggerDelay(idx, 0.055, 3),
                ease: EASE_OUT_EXPO,
              }}
              className="space-y-1"
            >
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className={`font-medium truncate ${pillar.textClass}`}>{pillar.label}</span>
                <span className="font-mono tabular-nums text-[#6F6F6A] dark:text-gray-soft shrink-0">
                  <span className="font-semibold text-[#161615] dark:text-ivory">
                    {pillar.avgPct}%
                  </span>
                  <span className="ml-1 text-[11px]">({pillar.activeCount})</span>
                </span>
              </div>
              <ProgressBar percent={pillar.avgPct} colorHex={pillar.colorVar} />
            </motion.div>
          ))}
        </div>
      </div>

      {summary.activeCount === 0 ? (
        <button
          type="button"
          onClick={onOpenGoals}
          className="min-h-[44px] sm:min-h-0 inline-flex items-center text-xs font-semibold text-teal-deep dark:text-teal-muted hover:underline"
        >
          + {wp.setGoalsCta}
        </button>
      ) : (
        <div className="pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-2">
          {goals
            .filter((g) => g.status === 'active')
            .slice(0, 3)
            .map((g) => {
              const pct = Math.round(computeGoalPercent(g));
              return (
                <div key={g.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#161615] dark:text-ivory truncate">{g.title}</span>
                  <span className="font-mono text-[#6F6F6A] dark:text-gray-soft tabular-nums shrink-0">
                    {pct}%
                  </span>
                </div>
              );
            })}
        </div>
      )}

      {adaptiveInsights[0] && (
        <div className="pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-1">
          <div className="text-[11px] font-semibold text-[#B45309] dark:text-[#E5B45D]">
            {wp.needsAttention} · {adaptiveInsights[0].title}
          </div>
          <p className="text-xs text-[#6F6F6A] dark:text-gray-soft leading-snug">
            {adaptiveInsights[0].suggestion}
          </p>
        </div>
      )}
    </Panel>
  );
};
