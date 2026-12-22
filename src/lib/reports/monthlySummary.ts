import { BADGE_CATALOG } from '../achievements/badges.ts';
import { getMentalGoalsReviewsTranslations } from '../i18n/bundles/mentalGoalsReviews.ts';
import { dayKeyForUser, monthKeyForUser, shiftMonthKey as shiftCalendarMonthKey } from '../utils/day.ts';
import { formatCents } from '../utils/format.ts';
import { addCents, multiplyCentsByFactor, sumCents } from '../utils/money.ts';
import type { AppLanguage, BootstrapPayload } from '../../types/domain.ts';

export interface MonthlyExpenseCategory {
  category: string;
  amountCents: number;
  sharePct: number;
}

export interface MonthlyGoalSnapshot {
  id: number;
  title: string;
  pillar: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  progressPct: number;
  status: string;
}

export interface MonthlySummaryData {
  monthKey: string;
  prevMonthKey: string;
  currency: string;
  weightUnit: string;
  generatedAtIso: string;
  economic: {
    incomeCents: number;
    expensesCents: number;
    netCashflowCents: number;
    savingsRatePct: number | null;
    transactionCount: number;
    topExpenses: MonthlyExpenseCategory[];
    netWorthCents: number;
    portfolioValueCents: number;
    savingsGoalsCurrentCents: number;
    savingsGoalsTargetCents: number;
    prevIncomeCents: number;
    prevExpensesCents: number;
    prevNetCashflowCents: number;
  };
  physical: {
    workoutsCount: number;
    totalWorkoutMinutes: number;
    totalVolume: number;
    prsAchieved: number;
    nutritionDaysLogged: number;
    avgDailyCalories: number | null;
    avgDailyProteinG: number | null;
    avgDailyWaterMl: number | null;
    totalWaterMl: number;
    habitCheckins: number;
    badgesUnlockedCount: number;
    badgesUnlockedTitles: string[];
    latestWeight: number | null;
    prevWorkoutsCount: number;
    prevTotalVolume: number;
  };
  mental: {
    workHours: number;
    workSessionsCount: number;
    completedProjectsCount: number;
    studyHours: number;
    studySessionsCount: number;
    lessonsCompleted: number;
    pagesRead: number;
    booksCompletedCount: number;
    sleepNightsLogged: number;
    avgSleepHours: number | null;
    avgSleepQuality: number | null;
    journalEntriesCount: number;
    journalWordsWritten: number;
    habitCheckins: number;
    prevWorkHours: number;
    prevStudyHours: number;
    prevPagesRead: number;
  };
  goals: MonthlyGoalSnapshot[];
  totalEventsCount: number;
}

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  return shiftCalendarMonthKey(monthKey, deltaMonths);
}

export function getAvailableReportMonths(data: BootstrapPayload): string[] {
  const set = new Set<string>();
  const currentMonth = monthKeyForUser(data.profile);
  for (let i = 0; i < 6; i += 1) {
    set.add(shiftCalendarMonthKey(currentMonth, -i));
  }

  for (const t of data.transactions) if (t.occurredOn.length >= 7) set.add(t.occurredOn.slice(0, 7));
  for (const w of data.workouts) if (w.performedOn.length >= 7) set.add(w.performedOn.slice(0, 7));
  for (const n of data.nutritionEntries) if (n.loggedOn.length >= 7) set.add(n.loggedOn.slice(0, 7));
  for (const w of data.workSessions) if (w.sessionDate.length >= 7) set.add(w.sessionDate.slice(0, 7));
  for (const s of data.studySessions) if (s.sessionDate.length >= 7) set.add(s.sessionDate.slice(0, 7));
  for (const r of data.readingSessions) if (r.sessionDate.length >= 7) set.add(r.sessionDate.slice(0, 7));
  for (const s of data.sleepEntries) if (s.sleepDate.length >= 7) set.add(s.sleepDate.slice(0, 7));
  for (const c of data.habitCompletions) if (c.completedOn.length >= 7) set.add(c.completedOn.slice(0, 7));
  for (const j of data.journalEntries ?? []) if (j.entryDate.length >= 7) set.add(j.entryDate.slice(0, 7));

  return Array.from(set)
    .filter((m) => /^\d{4}-\d{2}$/.test(m))
    .sort((a, b) => b.localeCompare(a));
}

export function formatMonthHeading(monthKey: string, language: AppLanguage): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const dt = new Date(Date.UTC(y, m - 1, 15));
  const localeMap: Record<AppLanguage, string> = {
    es: 'es-ES',
    en: 'en-US',
    pt: 'pt-BR',
    fr: 'fr-FR',
    de: 'de-DE',
    it: 'it-IT',
  };
  return new Intl.DateTimeFormat(localeMap[language] || 'en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export function compileMonthlySummary(
  data: BootstrapPayload,
  monthKey: string,
  language: AppLanguage = 'en'
): MonthlySummaryData {
  const prevMonthKey = shiftMonthKey(monthKey, -1);
  const currency = data.profile.currency || 'USD';
  const weightUnit = data.preferences.weightUnit || 'kg';

  // --- ECONOMIC ---
  const monthTx = data.transactions.filter((t) => t.occurredOn.startsWith(monthKey));
  const prevTx = data.transactions.filter((t) => t.occurredOn.startsWith(prevMonthKey));

  const incomeCents = sumCents(
    monthTx.filter((t) => t.type === 'income').map((t) => t.amountCents)
  );
  const expensesCents = sumCents(
    monthTx.filter((t) => t.type === 'expense').map((t) => t.amountCents)
  );
  const netCashflowCents = incomeCents - expensesCents;
  const savingsRatePct =
    incomeCents > 0 ? Math.round((netCashflowCents / incomeCents) * 100) : null;

  const prevIncomeCents = sumCents(
    prevTx.filter((t) => t.type === 'income').map((t) => t.amountCents)
  );
  const prevExpensesCents = sumCents(
    prevTx.filter((t) => t.type === 'expense').map((t) => t.amountCents)
  );

  const expenseMap = new Map<string, number>();
  for (const tx of monthTx) {
    if (tx.type !== 'expense') continue;
    expenseMap.set(tx.category, addCents(expenseMap.get(tx.category) ?? 0, tx.amountCents));
  }
  const topExpenses: MonthlyExpenseCategory[] = Array.from(expenseMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([category, amountCents]) => ({
      category,
      amountCents,
      sharePct: expensesCents > 0 ? Math.round((amountCents / expensesCents) * 100) : 0,
    }));

  const assetsTotalCents = sumCents(
    data.netWorthItems.filter((i) => i.itemType === 'asset').map((i) => i.amountCents)
  );
  const liabilitiesTotalCents = sumCents(
    data.netWorthItems.filter((i) => i.itemType === 'liability').map((i) => i.amountCents)
  );
  const portfolioValueCents = sumCents(
    data.holdings.map((h) => multiplyCentsByFactor(h.currentPriceCents, h.quantity))
  );
  const savingsGoalsCurrentCents = sumCents(
    data.savingsGoals.map((g) => g.currentAmountCents)
  );
  const savingsGoalsTargetCents = sumCents(
    data.savingsGoals.map((g) => g.targetAmountCents)
  );
  const netWorthCents =
    assetsTotalCents + portfolioValueCents + savingsGoalsCurrentCents - liabilitiesTotalCents;

  // --- PHYSICAL ---
  const monthWorkouts = data.workouts.filter((w) => w.performedOn.startsWith(monthKey));
  const prevWorkouts = data.workouts.filter((w) => w.performedOn.startsWith(prevMonthKey));

  const workoutsCount = monthWorkouts.length;
  const totalWorkoutMinutes = monthWorkouts.reduce((s, w) => s + w.durationMinutes, 0);
  const totalVolume = Math.round(monthWorkouts.reduce((s, w) => s + w.totalVolume, 0));
  const prsAchieved = monthWorkouts.reduce(
    (s, w) => s + (w.sets ?? []).filter((set) => set.isPr).length,
    0
  );

  const monthNutrition = data.nutritionEntries.filter((n) => n.loggedOn.startsWith(monthKey));
  const nutritionByDay = new Map<
    string,
    { calories: number; protein: number; waterMl: number }
  >();
  for (const n of monthNutrition) {
    const day = nutritionByDay.get(n.loggedOn) ?? { calories: 0, protein: 0, waterMl: 0 };
    day.calories += n.calories;
    day.protein += n.proteinG;
    day.waterMl += n.waterMl;
    nutritionByDay.set(n.loggedOn, day);
  }
  const calorieDays = Array.from(nutritionByDay.values()).filter((d) => d.calories > 0);
  const waterDays = Array.from(nutritionByDay.values()).filter((d) => d.waterMl > 0);
  const totalWaterMl = monthNutrition.reduce((s, n) => s + n.waterMl, 0);
  const avgDailyCalories =
    calorieDays.length > 0
      ? Math.round(calorieDays.reduce((s, d) => s + d.calories, 0) / calorieDays.length)
      : null;
  const avgDailyProteinG =
    calorieDays.length > 0
      ? Math.round(calorieDays.reduce((s, d) => s + d.protein, 0) / calorieDays.length)
      : null;
  const avgDailyWaterMl =
    waterDays.length > 0
      ? Math.round(waterDays.reduce((s, d) => s + d.waterMl, 0) / waterDays.length)
      : null;

  const habitPillarMap = new Map(data.habits.map((h) => [h.id, h.pillar]));
  const monthCompletions = data.habitCompletions.filter((c) => c.completedOn.startsWith(monthKey));
  const physicalHabitCheckins = monthCompletions.filter(
    (c) => habitPillarMap.get(c.habitId) === 'physical'
  ).length;
  const mentalHabitCheckins = monthCompletions.filter(
    (c) => habitPillarMap.get(c.habitId) !== 'physical'
  ).length;

  const badgeTitleMap = new Map<string, string>(
    BADGE_CATALOG.map((b) => [b.key, b.titles[language] ?? b.titles.en])
  );
  const badgesThisMonth = (data.achievements ?? []).filter((a) =>
    a.unlockedAt.slice(0, 7) === monthKey
  );

  const monthWeights = data.bodyMeasurements
    .filter((m) => m.weightKg !== null && m.measuredOn.slice(0, 7) <= monthKey)
    .sort((a, b) => b.measuredOn.localeCompare(a.measuredOn));

  // --- MENTAL ---
  const monthWork = data.workSessions.filter((w) => w.sessionDate.startsWith(monthKey));
  const prevWork = data.workSessions.filter((w) => w.sessionDate.startsWith(prevMonthKey));
  const workHours = Number(
    (monthWork.reduce((s, w) => s + w.durationMinutes, 0) / 60).toFixed(1)
  );
  const prevWorkHours = Number(
    (prevWork.reduce((s, w) => s + w.durationMinutes, 0) / 60).toFixed(1)
  );
  const completedProjectsCount = monthWork.filter((w) => w.isCompletedProject).length;

  const monthStudy = data.studySessions.filter((s) => s.sessionDate.startsWith(monthKey));
  const prevStudy = data.studySessions.filter((s) => s.sessionDate.startsWith(prevMonthKey));
  const studyHours = Number(
    (monthStudy.reduce((s, e) => s + e.durationMinutes, 0) / 60).toFixed(1)
  );
  const prevStudyHours = Number(
    (prevStudy.reduce((s, e) => s + e.durationMinutes, 0) / 60).toFixed(1)
  );
  const lessonsCompleted = monthStudy.reduce((s, e) => s + e.lessonsCompleted, 0);

  const monthReading = data.readingSessions.filter((r) => r.sessionDate.startsWith(monthKey));
  const prevReading = data.readingSessions.filter((r) => r.sessionDate.startsWith(prevMonthKey));
  const pagesRead = monthReading.reduce((s, r) => s + r.pagesRead, 0);
  const prevPagesRead = prevReading.reduce((s, r) => s + r.pagesRead, 0);
  const booksCompletedCount = data.books.filter(
    (b) => b.status === 'completed' && b.completedOn?.startsWith(monthKey)
  ).length;

  const monthSleep = data.sleepEntries.filter((s) => s.sleepDate.startsWith(monthKey));
  const avgSleepHours =
    monthSleep.length > 0
      ? Number(
          (
            monthSleep.reduce((s, e) => s + e.durationHours, 0) / monthSleep.length
          ).toFixed(1)
        )
      : null;
  const avgSleepQuality =
    monthSleep.length > 0
      ? Number(
          (
            monthSleep.reduce((s, e) => s + e.qualityRating, 0) / monthSleep.length
          ).toFixed(1)
        )
      : null;

  const monthJournal = (data.journalEntries ?? []).filter((j) =>
    j.entryDate.startsWith(monthKey)
  );
  const journalEntriesCount = monthJournal.length;
  const journalWordsWritten = monthJournal.reduce((s, j) => s + j.wordCount, 0);

  // --- GOALS SNAPSHOT ---
  const goals: MonthlyGoalSnapshot[] = data.goals.slice(0, 8).map((g) => ({
    id: g.id,
    title: g.title,
    pillar: g.pillar,
    currentValue: g.currentValue,
    targetValue: g.targetValue,
    unit: g.unit,
    progressPct:
      g.targetValue > 0
        ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100))
        : 0,
    status: g.status,
  }));

  const totalEventsCount =
    monthTx.length +
    workoutsCount +
    monthNutrition.length +
    monthWork.length +
    monthStudy.length +
    monthReading.length +
    monthSleep.length +
    monthCompletions.length +
    journalEntriesCount;

  return {
    monthKey,
    prevMonthKey,
    currency,
    weightUnit,
    generatedAtIso: dayKeyForUser(data.profile),
    economic: {
      incomeCents,
      expensesCents,
      netCashflowCents,
      savingsRatePct,
      transactionCount: monthTx.length,
      topExpenses,
      netWorthCents,
      portfolioValueCents,
      savingsGoalsCurrentCents,
      savingsGoalsTargetCents,
      prevIncomeCents,
      prevExpensesCents,
      prevNetCashflowCents: prevIncomeCents - prevExpensesCents,
    },
    physical: {
      workoutsCount,
      totalWorkoutMinutes,
      totalVolume,
      prsAchieved,
      nutritionDaysLogged: nutritionByDay.size,
      avgDailyCalories,
      avgDailyProteinG,
      avgDailyWaterMl,
      totalWaterMl,
      habitCheckins: physicalHabitCheckins,
      badgesUnlockedCount: badgesThisMonth.length,
      badgesUnlockedTitles: badgesThisMonth.map(
        (b) => badgeTitleMap.get(b.badgeKey) ?? b.badgeKey
      ),
      latestWeight: monthWeights[0]?.weightKg ?? null,
      prevWorkoutsCount: prevWorkouts.length,
      prevTotalVolume: Math.round(prevWorkouts.reduce((s, w) => s + w.totalVolume, 0)),
    },
    mental: {
      workHours,
      workSessionsCount: monthWork.length,
      completedProjectsCount,
      studyHours,
      studySessionsCount: monthStudy.length,
      lessonsCompleted,
      pagesRead,
      booksCompletedCount,
      sleepNightsLogged: monthSleep.length,
      avgSleepHours,
      avgSleepQuality,
      journalEntriesCount,
      journalWordsWritten,
      habitCheckins: mentalHabitCheckins,
      prevWorkHours,
      prevStudyHours,
      prevPagesRead,
    },
    goals,
    totalEventsCount,
  };
}

export function buildShareableReportText(
  summary: MonthlySummaryData,
  language: AppLanguage,
  userName: string,
  closingNote = ''
): string {
  const mr = getMentalGoalsReviewsTranslations(language).monthlyReport;
  const s = mr.share;
  const monthLabel = formatMonthHeading(summary.monthKey, language);
  const fmtMoney = (cents: number) =>
    formatCents(cents, summary.currency, language, { maximumFractionDigits: 0 });

  const catLabel = (cat: string) => mr.categories[cat] || cat;
  const pillarLabel = (p: string) => {
    if (p === 'economic') return s.pillars.economic;
    if (p === 'physical') return s.pillars.physical;
    if (p === 'mental') return s.pillars.mental;
    return p;
  };

  const lines: string[] = [
    s.heading.replace('{month}', monthLabel),
    s.preparedFor
      .replace('{name}', userName || mr.workspaceFallback)
      .replace('{date}', summary.generatedAtIso),
    '',
    s.economicSection,
    s.income.replace('{val}', fmtMoney(summary.economic.incomeCents)),
    s.expenses.replace('{val}', fmtMoney(summary.economic.expensesCents)),
    `${s.netCashflow.replace('{val}', fmtMoney(summary.economic.netCashflowCents))}${
      summary.economic.savingsRatePct !== null
        ? s.savingsRateSuffix.replace('{pct}', String(summary.economic.savingsRatePct))
        : ''
    }`,
    s.netWorth
      .replace('{nw}', fmtMoney(summary.economic.netWorthCents))
      .replace('{port}', fmtMoney(summary.economic.portfolioValueCents)),
  ];

  if (summary.economic.topExpenses.length > 0) {
    const listStr = summary.economic.topExpenses
      .map((c) => `${catLabel(c.category)} (${fmtMoney(c.amountCents)}, ${c.sharePct}%)`)
      .join(', ');
    lines.push(s.topExpenses.replace('{list}', listStr));
  }

  const calProt =
    summary.physical.avgDailyCalories !== null
      ? s.avgCalProt
          .replace('{cal}', String(summary.physical.avgDailyCalories))
          .replace('{prot}', String(summary.physical.avgDailyProteinG ?? 0))
      : '';
  const avgWater =
    summary.physical.avgDailyWaterMl !== null
      ? s.avgWater.replace('{liters}', (summary.physical.avgDailyWaterMl / 1000).toFixed(2))
      : '';

  lines.push(
    '',
    s.physicalSection,
    s.workoutsValue
      .replace('{count}', String(summary.physical.workoutsCount))
      .replace('{mins}', String(summary.physical.totalWorkoutMinutes))
      .replace('{vol}', summary.physical.totalVolume.toLocaleString())
      .replace('{unit}', summary.weightUnit)
      .replace('{prs}', String(summary.physical.prsAchieved)),
    `${s.nutritionLine.replace('{days}', String(summary.physical.nutritionDaysLogged))}${calProt}${avgWater}`,
    s.physicalHabitsLine
      .replace('{checkins}', String(summary.physical.habitCheckins))
      .replace('{badges}', String(summary.physical.badgesUnlockedCount))
  );

  lines.push(
    '',
    s.mentalSection,
    s.deepWorkLine
      .replace('{hrs}', String(summary.mental.workHours))
      .replace('{sessions}', String(summary.mental.workSessionsCount))
      .replace('{milestones}', String(summary.mental.completedProjectsCount)),
    s.studyReadingLine
      .replace('{hrs}', String(summary.mental.studyHours))
      .replace('{lessons}', String(summary.mental.lessonsCompleted))
      .replace('{pages}', String(summary.mental.pagesRead))
      .replace('{books}', String(summary.mental.booksCompletedCount)),
    summary.mental.avgSleepHours !== null
      ? s.sleepValue
          .replace('{avg}', String(summary.mental.avgSleepHours))
          .replace('{nights}', String(summary.mental.sleepNightsLogged))
          .replace('{quality}', String(summary.mental.avgSleepQuality ?? '-'))
      : s.noSleep,
    s.journalLine
      .replace('{entries}', String(summary.mental.journalEntriesCount))
      .replace('{words}', summary.mental.journalWordsWritten.toLocaleString())
      .replace('{habits}', String(summary.mental.habitCheckins))
  );

  if (summary.goals.length > 0) {
    lines.push('', s.goalsSection);
    for (const g of summary.goals) {
      lines.push(
        `- [${pillarLabel(g.pillar)}] ${g.title}: ${g.currentValue} / ${g.targetValue} ${g.unit} (${g.progressPct}%)`
      );
    }
  }

  if (closingNote.trim()) {
    lines.push('', s.closingNoteHeading, closingNote.trim());
  }

  return lines.join('\n');
}
