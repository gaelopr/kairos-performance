import type { AppLanguage, BootstrapPayload } from '../../types/domain.ts';
import { getCoreTranslations } from '../i18n/bundles/core.ts';
import {
  dayKeyForUser,
  startOfWeekIso,
  type TimeZoneInput,
  weekdayIsoNumber,
} from '../utils/day.ts';
import { formatCents, getActiveClientTimeZone } from '../utils/format.ts';
import { analyzeSavingsGoal } from './savings.ts';

export interface NextMoveRecommendation {
  title: string;
  pillar: 'economic' | 'physical' | 'mental' | 'integrated';
  reason: string;
  estimatedMinutes: number;
  actionView: string;
}

export interface AdaptiveInsight {
  id: string;
  pillar: 'economic' | 'physical' | 'mental';
  severity: 'info' | 'attention';
  title: string;
  explanation: string;
  suggestion: string;
}

function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => String(vars[key] ?? ''));
}

export function getStartOfWeekIso(
  dateOrTz: Date | TimeZoneInput = new Date(),
  maybeTimeZone?: TimeZoneInput
): string {
  if (dateOrTz instanceof Date) {
    const tz = maybeTimeZone !== undefined ? maybeTimeZone : getActiveClientTimeZone();
    return startOfWeekIso(dayKeyForUser(tz, dateOrTz));
  }
  const tz = dateOrTz !== undefined ? dateOrTz : getActiveClientTimeZone();
  return startOfWeekIso(dayKeyForUser(tz, new Date()));
}

export function computeNextMove(
  data: BootstrapPayload,
  now: Date = new Date(),
  language: AppLanguage = 'en'
): NextMoveRecommendation {
  const { nextMove: nm } = getCoreTranslations(language).insights;
  const todayIso = dayKeyForUser(data.profile, now);
  const weekStart = startOfWeekIso(todayIso);

  const urgentTask = data.tasks
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const pWeight = (p: string) => (p === 'high' ? 0 : p === 'medium' ? 1 : 2);
      return pWeight(a.priority) - pWeight(b.priority);
    })[0];

  if (urgentTask && urgentTask.priority === 'high') {
    return {
      title: urgentTask.title,
      pillar: (urgentTask.pillar as 'economic' | 'physical' | 'mental' | 'integrated') || 'mental',
      reason: urgentTask.dueDate
        ? interpolate(nm.highPriorityDueReason, { date: urgentTask.dueDate })
        : nm.highPriorityActiveReason,
      estimatedMinutes: urgentTask.estimatedMinutes || 30,
      actionView: urgentTask.pillar === 'economic' ? 'economic' : urgentTask.pillar === 'physical' ? 'physical' : 'mental',
    };
  }

  const weeklyWorkouts = data.workouts.filter((w) => w.performedOn >= weekStart).length;
  const workoutTarget = data.preferences.weeklyWorkoutTarget || 4;
  if (
    data.profile.activePillars.includes('physical') &&
    weeklyWorkouts < workoutTarget &&
    !data.workouts.some((w) => w.performedOn === todayIso)
  ) {
    return {
      title: interpolate(nm.workoutTitle, { next: weeklyWorkouts + 1, target: workoutTarget }),
      pillar: 'physical',
      reason: interpolate(nm.workoutReason, {
        done: weeklyWorkouts,
        target: workoutTarget,
        weekStart,
      }),
      estimatedMinutes: 45,
      actionView: 'physical',
    };
  }

  const studyMinutesWeek = data.studySessions
    .filter((s) => s.sessionDate >= weekStart)
    .reduce((acc, s) => acc + s.durationMinutes, 0);
  const studyHoursWeek = Math.round((studyMinutesWeek / 60) * 10) / 10;
  const studyTarget = data.preferences.weeklyStudyTargetHours || 10;

  if (data.profile.activePillars.includes('mental') && studyTarget > 0 && studyHoursWeek < studyTarget) {
    const remainingHrs = Math.max(0, Math.round((studyTarget - studyHoursWeek) * 10) / 10);
    return {
      title: nm.studyTitle,
      pillar: 'mental',
      reason: interpolate(nm.studyReason, {
        done: studyHoursWeek,
        target: studyTarget,
        remaining: remainingHrs,
      }),
      estimatedMinutes: 45,
      actionView: 'mental',
    };
  }

  const offTrackSaving = data.savingsGoals.find((g) => !analyzeSavingsGoal(g, now, data.profile).onTrack);
  if (data.profile.activePillars.includes('economic') && offTrackSaving) {
    const analysis = analyzeSavingsGoal(offTrackSaving, now, data.profile);
    const currency = data.profile.currency || 'USD';
    const paceLabel = formatCents(offTrackSaving.monthlyContributionCents, currency, language);
    const gapLabel = formatCents(analysis.monthlyContributionGapCents, currency, language);
    return {
      title: interpolate(nm.savingsTitle, { name: offTrackSaving.name }),
      pillar: 'economic',
      reason: interpolate(nm.savingsReason, {
        pace: paceLabel,
        gap: gapLabel,
        targetDate: offTrackSaving.targetDate,
      }),
      estimatedMinutes: 15,
      actionView: 'economic',
    };
  }

  if (urgentTask) {
    return {
      title: urgentTask.title,
      pillar: (urgentTask.pillar as 'economic' | 'physical' | 'mental' | 'integrated') || 'mental',
      reason: nm.nextPendingReason,
      estimatedMinutes: urgentTask.estimatedMinutes || 30,
      actionView: 'dashboard',
    };
  }

  return {
    title: nm.caughtUpTitle,
    pillar: 'integrated',
    reason: nm.caughtUpReason,
    estimatedMinutes: 10,
    actionView: 'reviews',
  };
}

export function computeAdaptiveInsights(
  data: BootstrapPayload,
  now: Date = new Date(),
  language: AppLanguage = 'en'
): AdaptiveInsight[] {
  const { adaptive: ad } = getCoreTranslations(language).insights;
  const insights: AdaptiveInsight[] = [];
  const todayIso = dayKeyForUser(data.profile, now);
  const weekStart = startOfWeekIso(todayIso);
  const dayOfWeek = weekdayIsoNumber(todayIso);

  if (data.profile.activePillars.includes('economic')) {
    const currency = data.profile.currency || 'USD';
    for (const sg of data.savingsGoals) {
      const analysis = analyzeSavingsGoal(sg, now, data.profile);
      if (!analysis.onTrack && analysis.remainingCents > 0) {
        const paceLabel = formatCents(sg.monthlyContributionCents, currency, language);
        const remainingLabel = formatCents(analysis.remainingCents, currency, language);
        const gapLabel = formatCents(analysis.monthlyContributionGapCents, currency, language);
        insights.push({
          id: `eco-sg-${sg.id}`,
          pillar: 'economic',
          severity: 'attention',
          title: interpolate(ad.savingsTitle, { name: sg.name }),
          explanation: analysis.estimatedCompletionDate
            ? interpolate(ad.savingsEtaExplanation, {
                pace: paceLabel,
                eta: analysis.estimatedCompletionDate,
                targetDate: sg.targetDate,
              })
            : interpolate(ad.savingsNoMonthlyExplanation, {
                name: sg.name,
                remaining: remainingLabel,
              }),
          suggestion: interpolate(ad.savingsSuggestion, { gap: gapLabel }),
        });
      }
    }
  }

  if (data.profile.activePillars.includes('physical')) {
    const weeklyWorkouts = data.workouts.filter((w) => w.performedOn >= weekStart).length;
    const target = data.preferences.weeklyWorkoutTarget || 4;

    if (dayOfWeek >= 5 && weeklyWorkouts < Math.floor(target / 2)) {
      insights.push({
        id: 'phys-freq-gap',
        pillar: 'physical',
        severity: 'attention',
        title: interpolate(ad.freqTitle, { done: weeklyWorkouts, target }),
        explanation: interpolate(ad.freqExplanation, { done: weeklyWorkouts, target }),
        suggestion: ad.freqSuggestion,
      });
    }

    const recentSleep = data.sleepEntries.slice(0, 7);
    if (recentSleep.length >= 3) {
      const avgSleep = recentSleep.reduce((s, e) => s + e.durationHours, 0) / recentSleep.length;
      if (avgSleep < data.preferences.sleepGoalHours - 0.75) {
        insights.push({
          id: 'phys-recovery-sleep',
          pillar: 'physical',
          severity: 'attention',
          title: interpolate(ad.sleepTitle, {
            avg: avgSleep.toFixed(1),
            target: data.preferences.sleepGoalHours,
          }),
          explanation: ad.sleepExplanation,
          suggestion: ad.sleepSuggestion,
        });
      }
    }
  }

  if (data.profile.activePillars.includes('mental')) {
    const studyHours = data.studySessions
      .filter((s) => s.sessionDate >= weekStart)
      .reduce((acc, s) => acc + s.durationMinutes, 0) / 60;
    const studyTarget = data.preferences.weeklyStudyTargetHours || 10;
    if (studyTarget > 0 && studyHours < studyTarget * 0.5 && dayOfWeek >= 5) {
      insights.push({
        id: 'mental-study-gap',
        pillar: 'mental',
        severity: 'attention',
        title: interpolate(ad.studyTitle, {
          done: studyHours.toFixed(1),
          target: studyTarget,
        }),
        explanation: interpolate(ad.studyExplanation, {
          remaining: (studyTarget - studyHours).toFixed(1),
        }),
        suggestion: ad.studySuggestion,
      });
    }
  }

  return insights;
}
