import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Printer, Share2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import {
  buildShareableReportText,
  compileMonthlySummary,
  formatMonthHeading,
  getAvailableReportMonths,
} from '../../lib/reports/monthlySummary.ts';
import { currentMonthKey, formatCents } from '../../lib/utils/format.ts';
import { EmptyBlock, Panel, ProgressBar } from '../ui/Primitives.tsx';

function formatNumericDelta(
  current: number,
  previous: number,
  suffix = ''
): string | null {
  if (previous <= 0 && current <= 0) return null;
  if (previous <= 0) return null;
  const diff = Number((current - previous).toFixed(1));
  const sign = diff > 0 ? '+' : '';
  return `${sign}${diff}${suffix}`;
}

export const MonthlySummaryReport: React.FC = () => {
  const { data, ensureDomainHistory, historyLoading } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const rt = t.reports;
  const mr = t.mentalGoalsReviews.monthlyReport;

  useEffect(() => {
    void ensureDomainHistory('reviews', { all: true });
  }, [ensureDomainHistory]);

  const formatCategory = (cat: string) => mr.categories[cat] || cat;

  const formatPillar = (pillar: string) => {
    if (pillar === 'economic') return t.nav.economic;
    if (pillar === 'physical') return t.nav.physical;
    if (pillar === 'mental') return t.nav.mental;
    return pillar;
  };

  const availableMonths = useMemo(
    () => (data ? getAvailableReportMonths(data) : [currentMonthKey(timezone)]),
    [data, timezone]
  );

  const [selectedMonth, setSelectedMonth] = useState<string>(() => currentMonthKey(timezone));
  const [closingNote, setClosingNote] = useState('');
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const activeMonth = availableMonths.includes(selectedMonth)
    ? selectedMonth
    : availableMonths[0] || currentMonthKey(timezone);

  const summary = useMemo(
    () => (data ? compileMonthlySummary(data, activeMonth, language) : null),
    [data, activeMonth, language]
  );

  if (!data || !summary) return null;

  const userName =
    data.profile.fullName || data.user.displayName || data.user.email || '';
  const monthLabel = formatMonthHeading(summary.monthKey, language);

  const shareText = buildShareableReportText(
    summary,
    language,
    userName,
    closingNote
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setShareFeedback(mr.clipboardError);
      window.setTimeout(() => setShareFeedback(null), 2500);
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${rt.documentTitle} — ${monthLabel}`,
          text: shareText,
        });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    await handleCopy();
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([shareText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kairos-monthly-report-${summary.monthKey}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const workoutDelta = formatNumericDelta(
    summary.physical.workoutsCount,
    summary.physical.prevWorkoutsCount
  );
  const workHoursDelta = formatNumericDelta(
    summary.mental.workHours,
    summary.mental.prevWorkHours,
    'h'
  );
  const studyHoursDelta = formatNumericDelta(
    summary.mental.studyHours,
    summary.mental.prevStudyHours,
    'h'
  );

  return (
    <div className="space-y-6">
      {/* Controls & Sharing Toolbar (Hidden when printing) */}
      <Panel className="no-print p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2.5 text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
            <span className="whitespace-nowrap">{rt.selectMonth}</span>
            <select
              value={activeMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label={rt.selectMonth}
              className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-lg capitalize"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthHeading(m, language)} ({m})
                </option>
              ))}
            </select>
          </label>
          {historyLoading.reviews && !data.bootstrapMeta?.loadedDomains?.reviews && (
            <span className="text-xs text-[#6F6F6A] dark:text-gray-soft animate-pulse">
              {mr.loadingMonths}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            {rt.printBtn}
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-3.5 h-3.5" />
            {rt.shareBtn}
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#4ADE80]" />
                {rt.copiedBtn}
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                {rt.copyBtn}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] bg-white text-[#161615] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#29292E] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {rt.downloadMdBtn}
          </button>
        </div>
      </Panel>

      {shareFeedback && (
        <p className="no-print text-xs text-[#B45309] dark:text-[#FBBF24]">{shareFeedback}</p>
      )}

      {/* Optional Executive Closing Note Editor (Hidden when printing) */}
      <Panel className="no-print p-4 sm:p-5 space-y-2">
        <label className="block">
          <span className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
            {rt.closingNoteTitle}
          </span>
          <textarea
            rows={2}
            value={closingNote}
            onChange={(e) => setClosingNote(e.target.value)}
            placeholder={rt.closingNotePlaceholder}
            className="mt-1.5 w-full px-3.5 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-lg"
          />
        </label>
      </Panel>

      {/* Printable & Shareable Executive Sheet */}
      <article
        id="monthly-report-sheet"
        className="print-sheet bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-xl p-6 sm:p-10 space-y-8"
      >
        {/* Document Masthead */}
        <header className="pb-6 border-b border-[#E4E2DC] dark:border-[#27272A] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#6B6A64] dark:text-gray-soft">
              <FileText className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
              <span>Kairos Performance</span>
              <span aria-hidden="true">·</span>
              <span>{rt.documentTitle}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#161615] dark:text-ivory capitalize">
              {monthLabel}
            </h2>
          </div>

          <div className="text-xs text-[#6B6A64] dark:text-gray-soft sm:text-right space-y-0.5 tabular-nums">
            <div>
              {rt.preparedFor}:{' '}
              <span className="font-medium text-[#161615] dark:text-ivory">
                {userName || mr.workspaceFallback}
              </span>
            </div>
            <div>
              {rt.generatedOn}: <span className="font-mono">{summary.generatedAtIso}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono">
                {summary.currency} · {summary.weightUnit}
              </span>
            </div>
          </div>
        </header>

        {summary.totalEventsCount === 0 && summary.goals.length === 0 ? (
          <EmptyBlock title={rt.emptyMonthTitle} description={rt.emptyMonthDesc} />
        ) : (
          <div className="space-y-8">
            {/* 01. ECONOMIC PILLAR */}
            <section className="print-avoid-break space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#E4E2DC] dark:border-[#27272A] pb-2">
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory">
                  {rt.economicSection}
                </h3>
                <span className="text-xs font-mono text-[#6B6A64] dark:text-gray-soft tabular-nums">
                  {summary.economic.transactionCount} tx
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.incomeLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#15803D] dark:text-[#4ADE80] tabular-nums mt-0.5">
                    {formatCents(summary.economic.incomeCents, summary.currency, language)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.expensesLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {formatCents(summary.economic.expensesCents, summary.currency, language)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.netCashflowLabel}</div>
                  <div
                    className={`font-mono text-lg sm:text-xl font-semibold tabular-nums mt-0.5 ${
                      summary.economic.netCashflowCents >= 0
                        ? 'text-[#15803D] dark:text-[#4ADE80]'
                        : 'text-[#B91C1C] dark:text-[#F87171]'
                    }`}
                  >
                    {formatCents(summary.economic.netCashflowCents, summary.currency, language)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.savingsRateLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.economic.savingsRatePct !== null
                      ? `${summary.economic.savingsRatePct}%`
                      : '—'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] text-xs">
                <div className="flex items-center justify-between py-1">
                  <span className="text-[#6B6A64] dark:text-gray-soft">{rt.netWorthLabel}</span>
                  <span className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums">
                    {formatCents(summary.economic.netWorthCents, summary.currency, language)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-[#6B6A64] dark:text-gray-soft">{rt.portfolioLabel}</span>
                  <span className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums">
                    {formatCents(summary.economic.portfolioValueCents, summary.currency, language)}
                  </span>
                </div>
              </div>

              {summary.economic.topExpenses.length > 0 ? (
                <div className="pt-2 space-y-2.5">
                  <div className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                    {rt.topExpensesLabel}
                  </div>
                  <div className="space-y-2">
                    {summary.economic.topExpenses.map((cat) => (
                      <div key={cat.category} className="space-y-1">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="text-[#161615] dark:text-ivory font-medium">
                            {formatCategory(cat.category)}
                          </span>
                          <span className="font-mono text-[#6B6A64] dark:text-gray-soft">
                            {formatCents(cat.amountCents, summary.currency, language)} · {cat.sharePct}%
                          </span>
                        </div>
                        <ProgressBar
                          percent={cat.sharePct}
                          colorHex="var(--pe-accent-emerald)"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.noExpensesLabel}</p>
              )}
            </section>

            {/* 02. PHYSICAL PILLAR */}
            <section className="print-avoid-break space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#E4E2DC] dark:border-[#27272A] pb-2">
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory">
                  {rt.physicalSection}
                </h3>
                {summary.physical.latestWeight !== null && (
                  <span className="text-xs font-mono text-[#6B6A64] dark:text-gray-soft tabular-nums">
                    {rt.latestWeightLabel}: {summary.physical.latestWeight} {summary.weightUnit}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.workoutsLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-teal-deep dark:text-teal-muted tabular-nums mt-0.5">
                    {summary.physical.workoutsCount}
                  </div>
                  {workoutDelta && (
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft tabular-nums">
                      {workoutDelta} {rt.vsLastMonth}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.trainingTimeLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.physical.totalWorkoutMinutes} min
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.trainingVolumeLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.physical.totalVolume.toLocaleString()} {summary.weightUnit}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.prsLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#B45309] dark:text-[#FBBF24] tabular-nums mt-0.5">
                    {summary.physical.prsAchieved}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] text-xs">
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">{rt.nutritionDaysLabel}</div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.physical.nutritionDaysLogged}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">{rt.avgCaloriesLabel}</div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.physical.avgDailyCalories !== null
                      ? `${summary.physical.avgDailyCalories} kcal`
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">{rt.avgProteinLabel}</div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.physical.avgDailyProteinG !== null
                      ? `${summary.physical.avgDailyProteinG}g`
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">{rt.avgWaterLabel}</div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.physical.avgDailyWaterMl !== null
                      ? `${(summary.physical.avgDailyWaterMl / 1000).toFixed(2)} L`
                      : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">{rt.physicalHabitsLabel}</div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.physical.habitCheckins} · {summary.physical.badgesUnlockedCount}{' '}
                    {rt.badgesUnlockedLabel.toLowerCase()}
                  </div>
                </div>
              </div>

              {summary.physical.badgesUnlockedTitles.length > 0 && (
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  <span className="font-medium text-[#161615] dark:text-ivory">
                    {rt.badgesUnlockedLabel}:
                  </span>{' '}
                  {summary.physical.badgesUnlockedTitles.join(' · ')}
                </div>
              )}
            </section>

            {/* 03. MENTAL PILLAR */}
            <section className="print-avoid-break space-y-4">
              <div className="flex items-baseline justify-between border-b border-[#E4E2DC] dark:border-[#27272A] pb-2">
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory">
                  {rt.mentalSection}
                </h3>
                <span className="text-xs font-mono text-[#6B6A64] dark:text-gray-soft tabular-nums">
                  {summary.mental.habitCheckins} {rt.mentalHabitsLabel.toLowerCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.workHoursLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#2563EB] dark:text-[#60A5FA] tabular-nums mt-0.5">
                    {summary.mental.workHours}h
                  </div>
                  {workHoursDelta && (
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft tabular-nums">
                      {workHoursDelta} {rt.vsLastMonth}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.studyHoursLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.mental.studyHours}h
                  </div>
                  {studyHoursDelta && (
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft tabular-nums">
                      {studyHoursDelta} {rt.vsLastMonth}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.pagesReadLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.mental.pagesRead}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.avgSleepLabel}</div>
                  <div className="font-mono text-lg sm:text-xl font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.mental.avgSleepHours !== null
                      ? `${summary.mental.avgSleepHours}h`
                      : '—'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] text-xs">
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">
                    {rt.completedProjectsLabel}
                  </div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.mental.completedProjectsCount}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">{rt.lessonsLabel}</div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.mental.lessonsCompleted}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">{rt.booksCompletedLabel}</div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.mental.booksCompletedCount}
                  </div>
                </div>
                <div>
                  <div className="text-[#6B6A64] dark:text-gray-soft">
                    {rt.journalEntriesLabel}
                  </div>
                  <div className="font-mono font-semibold text-[#161615] dark:text-ivory tabular-nums mt-0.5">
                    {summary.mental.journalEntriesCount} ({summary.mental.journalWordsWritten}{' '}
                    {t.mental.journal.wordsLabel})
                  </div>
                </div>
              </div>
            </section>

            {/* 04. GOALS SNAPSHOT */}
            <section className="print-avoid-break space-y-3">
              <div className="border-b border-[#E4E2DC] dark:border-[#27272A] pb-2">
                <h3 className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory">
                  {rt.goalsSection}
                </h3>
              </div>

              {summary.goals.length === 0 ? (
                <p className="text-xs text-[#6B6A64] dark:text-gray-soft">{rt.noGoalsLabel}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-[#E4E2DC] dark:border-[#27272A] text-[#6B6A64] dark:text-gray-soft">
                        <th className="py-2 text-left font-medium">{mr.goalHeader}</th>
                        <th className="py-2 text-left font-medium">{mr.areaHeader}</th>
                        <th className="py-2 text-right font-medium">{mr.currentTargetHeader}</th>
                        <th className="py-2 text-right font-medium">{mr.progressHeader}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                      {summary.goals.map((g) => (
                        <tr key={g.id}>
                          <td className="py-2.5 pr-3 font-medium text-[#161615] dark:text-ivory">
                            {g.title}
                          </td>
                          <td className="py-2.5 pr-3 text-[#6B6A64] dark:text-gray-soft">
                            {formatPillar(g.pillar)}
                          </td>
                          <td className="py-2.5 pr-3 text-right font-mono text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums">
                            {g.currentValue} / {g.targetValue} {g.unit}
                          </td>
                          <td className="py-2.5 text-right font-mono font-semibold text-teal-deep dark:text-teal-muted tabular-nums">
                            {g.progressPct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Optional Closing Note */}
            {closingNote.trim() && (
              <section className="print-avoid-break pt-4 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-1.5">
                <div className="text-xs font-medium text-[#6B6A64] dark:text-gray-soft">
                  {t.mental.journal.dailyPromptLabel} / {mr.noteWord}
                </div>
                <p className="text-sm text-[#161615] dark:text-ivory leading-relaxed whitespace-pre-line">
                  {closingNote.trim()}
                </p>
              </section>
            )}
          </div>
        )}
      </article>
    </div>
  );
};
