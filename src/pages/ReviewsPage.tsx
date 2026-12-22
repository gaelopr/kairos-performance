import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../lib/api.ts';
import { getStartOfWeekIso } from '../lib/calculations/progress.ts';
import { formatCents } from '../lib/utils/format.ts';
import { sumCents } from '../lib/utils/money.ts';
import { Panel, SectionTitle, StatCell } from '../components/ui/Primitives.tsx';
import { MonthlySummaryReport } from '../components/reports/MonthlySummaryReport.tsx';
import { CrossPillarInsightsCard } from '../components/dashboard/CrossPillarInsightsCard.tsx';
import { WeeklyBriefingCard } from '../components/dashboard/WeeklyBriefingCard.tsx';
import { AnalyticsPage } from './AnalyticsPage.tsx';
import {
  consumePendingSubTab,
  subscribeSubTabNavigation,
} from '../components/layout/NavView.ts';
import type { WeeklyReviewItem } from '../types/domain.ts';

const REVIEW_TABS = ['weekly', 'monthly', 'trends'] as const;
type ReviewTab = (typeof REVIEW_TABS)[number];

export const ReviewsPage: React.FC<{ initialTab?: ReviewTab }> = ({ initialTab }) => {
  const { data, setData, ensureDomainHistory } = useAuth();
  const { t, language, timezone } = useAppPreferences();
  const rp = t.mentalGoalsReviews.reviewsPage;
  const weekStart = getStartOfWeekIso(timezone);
  const [reportTab, setReportTab] = useState<ReviewTab>(() => {
    if (initialTab) return initialTab;
    const pendingSub = consumePendingSubTab('reviews', REVIEW_TABS);
    if (pendingSub) return pendingSub;
    try {
      const saved = sessionStorage.getItem('pe_reviews_tab');
      if (saved === 'monthly' || saved === 'trends') return saved;
      return 'weekly';
    } catch {
      return 'weekly';
    }
  });
  const [wentWell, setWentWell] = useState('');
  const [didNotGoWell, setDidNotGoWell] = useState('');
  const [blockers, setBlockers] = useState('');
  const [nextWeekChanges, setNextWeekChanges] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialTab) setReportTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    return subscribeSubTabNavigation('reviews', REVIEW_TABS, (subTab) => {
      setReportTab(subTab);
    });
  }, []);

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('pe_reviews_tab');
      if (pending === 'monthly' || pending === 'weekly' || pending === 'trends') {
        setReportTab(pending);
        sessionStorage.removeItem('pe_reviews_tab');
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (reportTab === 'monthly' || reportTab === 'trends') {
      void ensureDomainHistory('reviews', { all: true });
    }
  }, [reportTab, ensureDomainHistory]);

  const snapshot = useMemo(() => {
    if (!data) return null;
    const weekTx = data.transactions.filter((tx) => tx.occurredOn >= weekStart);
    const weekIncomeCents = sumCents(
      weekTx.filter((tx) => tx.type === 'income').map((tx) => tx.amountCents)
    );
    const weekExpensesCents = sumCents(
      weekTx.filter((tx) => tx.type === 'expense').map((tx) => tx.amountCents)
    );
    const weekWorkouts = data.workouts.filter((w) => w.performedOn >= weekStart).length;
    const weekWorkHrs = data.workSessions.filter((w) => w.sessionDate >= weekStart).reduce((s, w) => s + w.durationMinutes, 0) / 60;
    const weekStudyHrs = data.studySessions.filter((s) => s.sessionDate >= weekStart).reduce((a, b) => a + b.durationMinutes, 0) / 60;
    const weekPages = data.readingSessions.filter((r) => r.sessionDate >= weekStart).reduce((s, r) => s + r.pagesRead, 0);
    const weekHabits = data.habitCompletions.filter((c) => c.completedOn >= weekStart).length;

    return {
      weekIncomeCents,
      weekExpensesCents,
      weekSavedCents: weekIncomeCents - weekExpensesCents,
      weekWorkouts,
      weekWorkHrs: Number(weekWorkHrs.toFixed(1)),
      weekStudyHrs: Number(weekStudyHrs.toFixed(1)),
      weekPages,
      weekHabits,
    };
  }, [data, weekStart]);

  if (!data || !snapshot) return null;
  const currency = data.profile.currency || 'USD';

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await apiRequest<WeeklyReviewItem>('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          weekStartDate: weekStart,
          wentWell: wentWell.trim(),
          didNotGoWell: didNotGoWell.trim(),
          blockers: blockers.trim(),
          nextWeekChanges: nextWeekChanges.trim(),
          snapshotJson: snapshot,
        }),
      });
      setData((prev) => (prev ? { ...prev, weeklyReviews: [created, ...prev.weeklyReviews] } : prev));
      setWentWell('');
      setDidNotGoWell('');
      setBlockers('');
      setNextWeekChanges('');
    } catch (err) {
      console.error('Failed to save weekly review:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#161615] dark:text-ivory">{t.reports.pageTitle}</h1>
          <p className="text-sm text-[#6F6F6A] dark:text-gray-soft">
            {reportTab === 'weekly'
              ? `${rp.weekOfPrefix} ${weekStart}`
              : t.reports.pageSubtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.reports.pageTitle}
          className="inline-flex items-center p-1 rounded-lg bg-[#F2F0EB] dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] self-start md:self-auto"
        >
          {(
            [
              { id: 'weekly', label: t.reports.weeklyTab },
              { id: 'monthly', label: t.reports.monthlyTab },
              { id: 'trends', label: t.reports.trendsTab },
            ] as Array<{ id: ReviewTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={reportTab === item.id}
              onClick={() => setReportTab(item.id)}
              className={`min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                reportTab === item.id
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#6F6F6A] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {reportTab === 'monthly' && <MonthlySummaryReport />}
      {reportTab === 'trends' && <AnalyticsPage embedded />}
      {reportTab === 'weekly' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCell
              label={t.dailyHabits.economic}
              value={formatCents(snapshot.weekSavedCents, currency, language)}
              detail={`+${formatCents(snapshot.weekIncomeCents, currency, language)} · -${formatCents(snapshot.weekExpensesCents, currency, language)}`}
              accentClass="text-[#15803D] dark:text-[#34D399]"
            />
            <StatCell
              label={t.dailyHabits.physical}
              value={`${snapshot.weekWorkouts} ${rp.workoutsUnit}`}
              detail={`${rp.goalPrefix}: ${data.preferences.weeklyWorkoutTarget}/${rp.wkShort}`}
              accentClass="text-teal-deep dark:text-teal-muted"
            />
            <StatCell
              label={t.dailyHabits.mental}
              value={`${snapshot.weekStudyHrs}h · ${snapshot.weekWorkHrs}h`}
              detail={`${snapshot.weekPages} ${rp.pagesShort} · ${snapshot.weekHabits} ${rp.habitsWord}`}
              accentClass="text-[#2563EB] dark:text-[#60A5FA]"
            />
          </div>

          <WeeklyBriefingCard />

          <CrossPillarInsightsCard data={data} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Panel className="lg:col-span-6 p-6 space-y-4">
              <SectionTitle title={rp.reflectionTitle} subtitle={rp.reflectionSubtitle} />
              <form onSubmit={handleSaveReview} className="space-y-3">
                <label className="block">
                  <span className="text-xs font-medium text-[#454542] dark:text-graphite">
                    {rp.wentWellLabel}
                  </span>
                  <textarea
                    rows={2}
                    value={wentWell}
                    onChange={(e) => setWentWell(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#454542] dark:text-graphite">
                    {rp.didNotGoWellLabel}
                  </span>
                  <textarea
                    rows={2}
                    value={didNotGoWell}
                    onChange={(e) => setDidNotGoWell(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#454542] dark:text-graphite">
                    {rp.blockersLabel}
                  </span>
                  <textarea
                    rows={2}
                    value={blockers}
                    onChange={(e) => setBlockers(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#454542] dark:text-graphite">
                    {rp.nextWeekLabel}
                  </span>
                  <textarea
                    rows={2}
                    value={nextWeekChanges}
                    onChange={(e) => setNextWeekChanges(e.target.value)}
                    className="mt-1 w-full px-3 py-2 text-sm border rounded-lg"
                  />
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full min-h-[48px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold"
                >
                  {saving ? rp.savingBtn : rp.saveReviewBtn}
                </button>
              </form>
            </Panel>

            <Panel className="lg:col-span-6 p-6 space-y-4">
              <SectionTitle title={rp.pastReviewsTitle} />
              {data.weeklyReviews.length === 0 ? (
                <p className="text-xs text-[#6F6F6A] dark:text-gray-soft">
                  {rp.noReviewsYet}
                </p>
              ) : (
                <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                  {data.weeklyReviews.map((r) => (
                    <div key={r.id} className="py-4 space-y-1.5 text-xs">
                      <div className="font-display text-sm font-semibold text-[#161615] dark:text-ivory">
                        {r.weekStartDate}
                      </div>
                      {r.wentWell && <p className="text-[#454542] dark:text-graphite"><strong>+</strong> {r.wentWell}</p>}
                      {r.didNotGoWell && <p className="text-[#454542] dark:text-graphite"><strong>–</strong> {r.didNotGoWell}</p>}
                      {r.blockers && <p className="text-[#6F6F6A] dark:text-gray-soft">{r.blockers}</p>}
                      {r.nextWeekChanges && <p className="text-[#15803D] dark:text-[#34D399]"><strong>→</strong> {r.nextWeekChanges}</p>}
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
};
