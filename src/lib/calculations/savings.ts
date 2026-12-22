import type { SavingsGoalItem } from '../../types/domain.ts';
import { addMonthsIso, dayKeyForUser, type TimeZoneInput } from '../utils/day.ts';
import { toSafeCents } from '../utils/money.ts';

export interface SavingsGoalAnalysis {
  remainingCents: number;
  progressPct: number;
  monthsUntilTargetDate: number;
  requiredMonthlyContributionCents: number;
  estimatedMonthsAtCurrentPace: number | null;
  estimatedCompletionDate: string | null;
  monthlyContributionGapCents: number;
  onTrack: boolean;
}

export function analyzeSavingsGoal(
  goal: Pick<
    SavingsGoalItem,
    'targetAmountCents' | 'currentAmountCents' | 'monthlyContributionCents' | 'targetDate'
  >,
  referenceDate: Date = new Date(),
  timeZone?: TimeZoneInput
): SavingsGoalAnalysis {
  const targetCents = Math.max(100, toSafeCents(goal.targetAmountCents));
  const currentCents = Math.max(0, toSafeCents(goal.currentAmountCents));
  const monthlyContribCents = Math.max(0, toSafeCents(goal.monthlyContributionCents));
  const remainingCents = Math.max(0, targetCents - currentCents);
  const progressPct = Math.min(100, Math.round(((currentCents / targetCents) * 100) * 100) / 100);

  const refIso = dayKeyForUser(timeZone, referenceDate);
  const [refYear = 1970, refMonth = 1] = refIso.split('-').map(Number);
  const [tgtYear = refYear, tgtMonth = refMonth] = goal.targetDate.split('-').map(Number);

  const monthsDiff = Math.max(1, (tgtYear - refYear) * 12 + (tgtMonth - refMonth));

  const requiredMonthlyContributionCents =
    remainingCents > 0 ? Math.round(remainingCents / monthsDiff) : 0;

  let estimatedMonthsAtCurrentPace: number | null = null;
  let estimatedCompletionDate: string | null = null;

  if (remainingCents === 0) {
    estimatedMonthsAtCurrentPace = 0;
    estimatedCompletionDate = refIso;
  } else if (monthlyContribCents > 0) {
    estimatedMonthsAtCurrentPace = Math.ceil(remainingCents / monthlyContribCents);
    estimatedCompletionDate = addMonthsIso(refIso, estimatedMonthsAtCurrentPace);
  }

  const monthlyContributionGapCents = Math.max(
    0,
    requiredMonthlyContributionCents - monthlyContribCents
  );
  const onTrack =
    remainingCents === 0 ||
    (estimatedMonthsAtCurrentPace !== null && estimatedMonthsAtCurrentPace <= monthsDiff);

  return {
    remainingCents,
    progressPct,
    monthsUntilTargetDate: monthsDiff,
    requiredMonthlyContributionCents,
    estimatedMonthsAtCurrentPace,
    estimatedCompletionDate,
    monthlyContributionGapCents,
    onTrack,
  };
}
