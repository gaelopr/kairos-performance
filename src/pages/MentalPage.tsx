import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookOpen, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useAppPreferences } from '../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../contexts/ConfettiContext.tsx';
import { apiRequest } from '../lib/api.ts';
import {
  applyCreatedHabit,
  applyDeletedHabit,
  applyToggledHabit,
  createHabitRequest,
  deleteHabitRequest,
  toggleHabitRequest,
} from '../lib/habits/habitActions.ts';
import { getStartOfWeekIso } from '../lib/calculations/progress.ts';
import { getDailyPromptForDate } from '../lib/mental/journalPrompts.ts';
import { shiftIsoDate } from '../lib/utils/day.ts';
import { todayIso } from '../lib/utils/format.ts';
import { DailyJournalView } from '../components/mental/DailyJournalView.tsx';
import { DailyAffirmationCard } from '../components/mental/DailyAffirmationCard.tsx';
import { DeepWorkTimer } from '../components/mental/DeepWorkTimer.tsx';
import { SleepRecoveryInsights } from '../components/mental/SleepRecoveryInsights.tsx';
import { EmptyBlock, Panel, ProgressBar, SectionTitle, StatCell } from '../components/ui/Primitives.tsx';
import {
  consumePendingSubTab,
  subscribeSubTabNavigation,
} from '../components/layout/NavView.ts';
import type {
  BookItem,
  SleepEntryItem,
  StudySessionItem,
  WorkSessionItem,
} from '../types/domain.ts';

const MENTAL_TABS = ['overview', 'journal', 'work', 'reading', 'sleep'] as const;
type MentalTab = (typeof MENTAL_TABS)[number];
type FocusSubTab = 'study' | 'work';
type SleepSubTab = 'sleep' | 'habits';

function computeDurationHours(bedtime: string, wakeTime: string): number {
  const [bh = 23, bm = 0] = bedtime.split(':').map(Number);
  const [wh = 7, wm = 0] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 8;
  let start = bh * 60 + bm;
  let end = wh * 60 + wm;
  if (end <= start) end += 24 * 60;
  return Math.round(((end - start) / 60) * 10) / 10;
}

export const MentalPage: React.FC = () => {
  const { data, setData, ensureDomainHistory, historyLoading } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const [tab, setTab] = useState<MentalTab>(
    () => consumePendingSubTab('mental', MENTAL_TABS) ?? 'overview'
  );
  const [focusSubTab, setFocusSubTab] = useState<FocusSubTab>('work');
  const [sleepSubTab, setSleepSubTab] = useState<SleepSubTab>('sleep');
  const today = todayIso(timezone);
  const weekStart = getStartOfWeekIso(timezone);
  const dailyPrompt = useMemo(() => getDailyPromptForDate(today), [today]);
  const mp = t.mentalGoalsReviews.mentalPage;

  useEffect(() => {
    return subscribeSubTabNavigation('mental', MENTAL_TABS, (subTab) => {
      setTab(subTab);
    });
  }, []);

  useEffect(() => {
    if (tab !== 'overview') {
      void ensureDomainHistory('mental', { all: true });
    }
  }, [tab, ensureDomainHistory]);

  // Work state
  const [workProject, setWorkProject] = useState('');
  const [workCategory, setWorkCategory] = useState('Deep Work');
  const [workMinutes, setWorkMinutes] = useState('60');
  const [workDeliverable, setWorkDeliverable] = useState('');
  const [workCompleted, setWorkCompleted] = useState(false);

  // Study state
  const [studySubject, setStudySubject] = useState('');
  const [studyTopic, setStudyTopic] = useState('');
  const [studyMinutes, setStudyMinutes] = useState('45');
  const [studyLessons, setStudyLessons] = useState('1');
  const [studyDistraction, setStudyDistraction] = useState('');

  // Reading state
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookTotalPages, setBookTotalPages] = useState('280');
  const [readingPagesMap, setReadingPagesMap] = useState<Record<number, string>>({});
  const [readingNoteMap, setReadingNoteMap] = useState<Record<number, string>>({});

  // Sleep state
  const [sleepDate, setSleepDate] = useState(today);
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleepQuality, setSleepQuality] = useState(4);
  const [sleepNotes, setSleepNotes] = useState('');

  // Habits state
  const [habitName, setHabitName] = useState('');
  const [habitPillar, setHabitPillar] = useState<'mental' | 'physical' | 'economic'>('mental');
  const [habitTarget, setHabitTarget] = useState(5);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const metrics = useMemo(() => {
    if (!data) return null;
    const weekWorkHrs =
      data.workSessions.filter((w) => w.sessionDate >= weekStart).reduce((s, w) => s + w.durationMinutes, 0) / 60;
    const weekStudyHrs =
      data.studySessions.filter((s) => s.sessionDate >= weekStart).reduce((a, b) => a + b.durationMinutes, 0) / 60;
    const weekPages = data.readingSessions
      .filter((r) => r.sessionDate >= weekStart)
      .reduce((s, r) => s + r.pagesRead, 0);
    const recentSleep = data.sleepEntries.slice(0, 7);
    const avgSleep =
      recentSleep.length > 0 ? recentSleep.reduce((s, e) => s + e.durationHours, 0) / recentSleep.length : null;
    const weekHabitCompletions = data.habitCompletions.filter((c) => c.completedOn >= weekStart).length;
    const totalHabitTarget = data.habits.filter((h) => h.isActive).reduce((s, h) => s + h.frequencyTargetPerWeek, 0);

    return {
      weekWorkHrs,
      weekStudyHrs,
      weekPages,
      avgSleep,
      weekHabitCompletions,
      totalHabitTarget,
    };
  }, [data, weekStart]);

  if (!data || !metrics) return null;

  const last7Days = Array.from({ length: 7 }, (_, i) => shiftIsoDate(today, i - 6));

  const handleLogWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workProject.trim()) return;
    setErrorMsg(null);
    try {
      const created = await apiRequest<WorkSessionItem>('/api/mental/work', {
        method: 'POST',
        body: JSON.stringify({
          projectTitle: workProject.trim(),
          category: workCategory,
          durationMinutes: Number(workMinutes) || 60,
          deliverable: workDeliverable.trim(),
          isCompletedProject: workCompleted,
          sessionDate: today,
        }),
      });
      setData((prev) => (prev ? { ...prev, workSessions: [created, ...prev.workSessions] } : prev));
      celebrate({
        xp: 25,
        confetti: workCompleted,
        sound: workCompleted ? 'goal' : 'xp',
        mood: workCompleted ? 'crown' : 'happy',
        label: workCompleted ? mp.projectCompletedCelebration : undefined,
      });
      setWorkProject('');
      setWorkDeliverable('');
      setWorkCompleted(false);
    } catch (err: any) {
      setErrorMsg(err?.message || mp.logWorkError);
    }
  };

  const handleLogStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studySubject.trim()) return;
    setErrorMsg(null);
    try {
      const created = await apiRequest<StudySessionItem>('/api/mental/study', {
        method: 'POST',
        body: JSON.stringify({
          subject: studySubject.trim(),
          topic: studyTopic.trim(),
          durationMinutes: Number(studyMinutes) || 45,
          lessonsCompleted: Number(studyLessons) || 0,
          distractionNotes: studyDistraction.trim(),
          sessionDate: today,
        }),
      });
      setData((prev) => (prev ? { ...prev, studySessions: [created, ...prev.studySessions] } : prev));
      celebrate({ xp: 25, sound: 'xp' });
      setStudySubject('');
      setStudyTopic('');
      setStudyDistraction('');
    } catch (err: any) {
      setErrorMsg(err?.message || mp.logStudyError);
    }
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;
    setErrorMsg(null);
    try {
      const created = await apiRequest<BookItem>('/api/mental/books', {
        method: 'POST',
        body: JSON.stringify({
          title: bookTitle.trim(),
          author: bookAuthor.trim(),
          totalPages: Number(bookTotalPages) || 250,
          status: 'reading',
        }),
      });
      setData((prev) => (prev ? { ...prev, books: [created, ...prev.books] } : prev));
      setBookTitle('');
      setBookAuthor('');
    } catch (err: any) {
      setErrorMsg(err?.message || mp.addBookError);
    }
  };

  const handleLogReading = async (bookId: number) => {
    const pages = Number(readingPagesMap[bookId]) || 20;
    const note = readingNoteMap[bookId] || '';
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ session: any; book: BookItem }>(`/api/mental/books/${bookId}/reading`, {
        method: 'POST',
        body: JSON.stringify({
          pagesRead: pages,
          durationMinutes: Math.max(10, Math.round(pages * 1.2)),
          sessionDate: today,
          notes: note,
        }),
      });
      const finishedBook = res.book.status === 'completed';
      setData((prev) =>
        prev
          ? {
              ...prev,
              books: prev.books.map((b) => (b.id === res.book.id ? res.book : b)),
              readingSessions: [res.session, ...prev.readingSessions],
            }
          : prev
      );
      celebrate({
        xp: finishedBook ? 50 : 15,
        confetti: finishedBook,
        confettiPalette: finishedBook ? 'gold' : 'default',
        sound: finishedBook ? 'goal' : 'xp',
        mood: finishedBook ? 'crown' : 'happy',
        label: finishedBook
          ? mp.bookFinishedCelebration.replace('{title}', res.book.title)
          : undefined,
      });
      setReadingPagesMap((prev) => ({ ...prev, [bookId]: '' }));
      setReadingNoteMap((prev) => ({ ...prev, [bookId]: '' }));
    } catch (err: any) {
      setErrorMsg(err?.message || mp.logReadingError);
    }
  };

  const handleLogSleep = async (e: React.FormEvent) => {
    e.preventDefault();
    const durationHours = computeDurationHours(bedtime, wakeTime);
    setErrorMsg(null);
    try {
      const created = await apiRequest<SleepEntryItem>('/api/mental/sleep', {
        method: 'POST',
        body: JSON.stringify({
          sleepDate,
          bedtime,
          wakeTime,
          durationHours,
          qualityRating: sleepQuality,
          notes: sleepNotes.trim(),
        }),
      });
      setData((prev) => (prev ? { ...prev, sleepEntries: [created, ...prev.sleepEntries] } : prev));
      celebrate({ xp: 15, sound: 'xp' });
      setSleepNotes('');
    } catch (err: any) {
      setErrorMsg(err?.message || mp.logSleepError);
    }
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    setErrorMsg(null);
    try {
      const created = await createHabitRequest({
        pillar: habitPillar,
        name: habitName.trim(),
        frequencyTargetPerWeek: habitTarget,
      });
      setData((prev) => applyCreatedHabit(prev, created));
      setHabitName('');
    } catch (err: any) {
      setErrorMsg(err?.message || mp.createHabitError);
    }
  };

  const toggleHabitDay = async (habitId: number, dateIso: string) => {
    setErrorMsg(null);
    try {
      const res = await toggleHabitRequest(habitId, { completedOn: dateIso });
      setData((prev) => applyToggledHabit(prev, habitId, dateIso, res));
      if (res.completed) {
        celebrate({ xp: 15, sound: 'habit' });
      }
    } catch (err: any) {
      setErrorMsg(err?.message || mp.toggleHabitError);
    }
  };

  const todayJournalEntry = (data.journalEntries ?? []).find(
    (entry) => entry.entryDate === today && entry.promptKey === dailyPrompt.key
  );

  const formatPillar = (pillar: string) => {
    if (pillar === 'economic') return t.nav.economic;
    if (pillar === 'physical') return t.nav.physical;
    if (pillar === 'mental') return t.nav.mental;
    return pillar;
  };

  const formatWorkCategory = (cat: string) => {
    const map: Record<string, string> = {
      'Deep Work': mp.workCategories.deepWork,
      'Career / Portfolio': mp.workCategories.career,
      'Client Deliverable': mp.workCategories.client,
      'Business Building': mp.workCategories.business,
    };
    return map[cat] || cat;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#161615] dark:text-ivory">
            {t.mental.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5B56] dark:text-gray-soft">
            {t.mental.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#18181B] dark:border-[#27272A] rounded-xl overflow-x-auto scrollbar-hide max-w-full">
          {(
            [
              { id: 'overview', label: t.mental.tabs.overview },
              { id: 'journal', label: t.mental.tabs.journal },
              { id: 'work', label: t.mental.tabs.work },
              { id: 'reading', label: t.mental.tabs.reading },
              { id: 'sleep', label: t.mental.tabs.sleep },
            ] as Array<{ id: MentalTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3.5 py-2 min-h-[44px] sm:min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy'
                  : 'text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl border border-[#B45309]/40 bg-amber-50 text-[#92400E] dark:border-amber-accent/50 dark:bg-[#261F13] text-xs dark:text-ivory">
          {errorMsg}
        </div>
      )}

      {tab !== 'overview' && historyLoading.mental && !data.bootstrapMeta?.loadedDomains?.mental && (
        <div className="text-xs text-[#6F6F6A] dark:text-gray-soft animate-pulse">
          {mp.loadingHistory}
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCell
              label={mp.weeklyStudy}
              value={`${metrics.weekStudyHrs.toFixed(1)}h`}
              detail={`${mp.targetLabel} ${data.preferences.weeklyStudyTargetHours}h`}
              accentClass="text-teal-deep dark:text-teal-muted"
            />
            <StatCell
              label={mp.deepWork}
              value={`${metrics.weekWorkHrs.toFixed(1)}h`}
              detail={`${mp.targetLabel} ${data.preferences.weeklyWorkTargetHours}h`}
            />
            <StatCell
              label={mp.avgSleep}
              value={metrics.avgSleep !== null ? `${metrics.avgSleep.toFixed(1)}h` : '—'}
              detail={`${mp.targetLabel} ${data.preferences.sleepGoalHours}h`}
            />
            <StatCell
              label={mp.weeklyHabits}
              value={`${metrics.weekHabitCompletions} / ${metrics.totalHabitTarget || 0}`}
              detail={`${metrics.weekPages} ${mp.pagesReadSuffix}`}
            />
          </div>

          <DailyAffirmationCard variant="editor" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Panel className="lg:col-span-7 p-6">
              <SectionTitle title={mp.studyAndWork} subtitle={mp.last7DaysMin} />
              {data.studySessions.length > 0 || data.workSessions.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={last7Days.map((day) => ({
                        day: day.slice(5),
                        studyMin: data.studySessions.filter((s) => s.sessionDate === day).reduce((a, b) => a + b.durationMinutes, 0),
                        workMin: data.workSessions.filter((w) => w.sessionDate === day).reduce((a, b) => a + b.durationMinutes, 0),
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                      <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                      <YAxis tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--pe-chart-tooltip-bg)',
                          borderColor: 'var(--pe-chart-tooltip-border)',
                          color: 'var(--pe-chart-tooltip-text)',
                          borderRadius: '10px',
                        }}
                      />
                      <Bar dataKey="studyMin" name={mp.studyMinSeries} fill="var(--pe-accent-blue)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="workMin" name={mp.workMinSeries} fill="var(--pe-accent-emerald)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyBlock
                  title={mp.emptySessionsTitle}
                  description={mp.emptySessionsDesc}
                  actionLabel={mp.openFocusCta}
                  onAction={() => {
                    setFocusSubTab('study');
                    setTab('work');
                  }}
                />
              )}
            </Panel>

            <Panel className="lg:col-span-5 p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-[#5C5B56] dark:text-gray-soft">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <BookOpen className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                    {t.mental.journal.overviewCardTitle}
                  </span>
                  <span className="text-teal-deep dark:text-teal-muted font-medium">
                    {dailyPrompt.theme[language] || dailyPrompt.theme.en}
                  </span>
                </div>
                <p className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory leading-snug text-balance">
                  {dailyPrompt.text[language] || dailyPrompt.text.en}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
                <span className="text-xs text-[#5C5B56] dark:text-gray-soft">
                  {todayJournalEntry
                    ? `${t.mental.journal.overviewWritten} · ${todayJournalEntry.wordCount} ${t.mental.journal.wordsLabel}`
                    : t.mental.journal.overviewPending}
                </span>
                <button
                  type="button"
                  onClick={() => setTab('journal')}
                  className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {todayJournalEntry
                    ? t.mental.journal.overviewContinueBtn
                    : t.mental.journal.overviewWriteBtn}
                </button>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {tab === 'journal' && <DailyJournalView />}

      {tab === 'work' && (
        <div className="space-y-5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#18181B] dark:border-[#27272A]">
            <button
              type="button"
              onClick={() => setFocusSubTab('work')}
              className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                focusSubTab === 'work'
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {mp.deepWorkTab}
            </button>
            <button
              type="button"
              onClick={() => setFocusSubTab('study')}
              className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                focusSubTab === 'study'
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {t.mental.tabs.study}
            </button>
          </div>

          {focusSubTab === 'work' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-6">
                <DeepWorkTimer />
                <Panel className="p-5 space-y-4">
                  <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
                    {mp.logWorkTitle}
                  </h3>
                  <form onSubmit={handleLogWork} className="space-y-3">
                    <input
                      type="text"
                      required
                      value={workProject}
                      onChange={(e) => setWorkProject(e.target.value)}
                      placeholder={mp.projectPlaceholder}
                      className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={workCategory}
                        onChange={(e) => setWorkCategory(e.target.value)}
                        className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                      >
                        <option value="Deep Work">{mp.workCategories.deepWork}</option>
                        <option value="Career / Portfolio">{mp.workCategories.career}</option>
                        <option value="Client Deliverable">{mp.workCategories.client}</option>
                        <option value="Business Building">{mp.workCategories.business}</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={workMinutes}
                        onChange={(e) => setWorkMinutes(e.target.value)}
                        placeholder={mp.minutesPlaceholder}
                        className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                      />
                    </div>
                    <input
                      type="text"
                      value={workDeliverable}
                      onChange={(e) => setWorkDeliverable(e.target.value)}
                      placeholder={mp.deliverablePlaceholder}
                      className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                    />
                    <label className="flex items-center gap-2 min-h-[44px] sm:min-h-[36px] text-xs text-[#5C5B56] dark:text-[#A1A1AA]">
                      <input
                        type="checkbox"
                        checked={workCompleted}
                        onChange={(e) => setWorkCompleted(e.target.checked)}
                      />
                      {mp.markCompleted}
                    </label>
                    <button
                      type="submit"
                      className="w-full min-h-[48px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
                    >
                      {mp.saveWorkBtn}
                    </button>
                  </form>
                </Panel>
              </div>

              <Panel className="lg:col-span-7 p-6">
                <SectionTitle
                  title={mp.workLogTitle}
                  subtitle={`${data.workSessions.length} ${mp.sessionsRecordedSuffix}`}
                />
                {data.workSessions.length === 0 ? (
                  <EmptyBlock title={mp.emptyWorkTitle} description={mp.emptyWorkDesc} />
                ) : (
                  <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                    {data.workSessions.map((w) => (
                      <div key={w.id} className="py-3 flex items-center justify-between text-sm">
                        <div>
                          <div className="font-medium text-[#161615] dark:text-ivory">
                            {w.projectTitle}
                            {w.isCompletedProject && (
                              <span className="text-xs text-[#15803D] dark:text-[#3DD68C]">
                                {' '}
                                · {mp.completedTag}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#5C5B56] dark:text-gray-soft">
                            {w.sessionDate} · {formatWorkCategory(w.category)}
                            {w.deliverable ? ` · ${w.deliverable}` : ''}
                          </div>
                        </div>
                        <span className="font-mono text-xs font-medium text-[#161615] dark:text-ivory tabular-nums">
                          {w.durationMinutes} min
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-6">
                <DeepWorkTimer sessionCategory="study" />

                <Panel className="p-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
                    {mp.recordStudyTitle}
                  </h3>
                  <form onSubmit={handleLogStudy} className="space-y-3">
                    <input
                      type="text"
                      required
                      value={studySubject}
                      onChange={(e) => setStudySubject(e.target.value)}
                      placeholder={mp.studySubjectPlaceholder}
                      className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                    />
                    <input
                      type="text"
                      value={studyTopic}
                      onChange={(e) => setStudyTopic(e.target.value)}
                      placeholder={mp.studyTopicPlaceholder}
                      className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={1}
                        value={studyMinutes}
                        onChange={(e) => setStudyMinutes(e.target.value)}
                        placeholder={mp.minutesPlaceholder}
                        className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                      />
                      <input
                        type="number"
                        min={0}
                        value={studyLessons}
                        onChange={(e) => setStudyLessons(e.target.value)}
                        placeholder={mp.lessonsPlaceholder}
                        className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                      />
                    </div>
                    <input
                      type="text"
                      value={studyDistraction}
                      onChange={(e) => setStudyDistraction(e.target.value)}
                      placeholder={mp.studyNotesPlaceholder}
                      className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                    />
                    <button
                      type="submit"
                      className="w-full min-h-[48px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
                    >
                      {mp.saveStudyBtn}
                    </button>
                  </form>
                </Panel>
              </div>

              <Panel className="lg:col-span-7 p-6">
                <SectionTitle
                  title={mp.studyHistoryTitle}
                  subtitle={`${metrics.weekStudyHrs.toFixed(1)}h ${mp.studiedThisWeekSuffix}`}
                />
                {data.studySessions.length === 0 ? (
                  <EmptyBlock title={mp.emptyStudyTitle} description={mp.emptyStudyDesc} />
                ) : (
                  <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                    {data.studySessions.map((s) => (
                      <div key={s.id} className="py-3 flex items-center justify-between text-sm">
                        <div>
                          <div className="font-medium text-[#161615] dark:text-ivory">
                            {s.subject}
                            {s.topic ? ` — ${s.topic}` : ''}
                          </div>
                          <div className="text-xs text-[#5C5B56] dark:text-gray-soft">
                            {s.sessionDate} · {s.lessonsCompleted} {mp.lessonUnit}
                            {s.distractionNotes ? ` · ${mp.noteLabel}: ${s.distractionNotes}` : ''}
                          </div>
                        </div>
                        <span className="font-mono text-xs font-medium text-teal-deep dark:text-teal-muted tabular-nums">
                          {s.durationMinutes} min
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>
          )}
        </div>
      )}

      {tab === 'reading' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Panel className="lg:col-span-4 p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {mp.addBookTitle}
            </h3>
            <form onSubmit={handleAddBook} className="space-y-3">
              <input
                type="text"
                required
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                placeholder={mp.bookTitlePh}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              />
              <input
                type="text"
                value={bookAuthor}
                onChange={(e) => setBookAuthor(e.target.value)}
                placeholder={mp.bookAuthorPh}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              />
              <input
                type="number"
                min={1}
                value={bookTotalPages}
                onChange={(e) => setBookTotalPages(e.target.value)}
                placeholder={mp.bookTotalPagesPh}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
              <button
                type="submit"
                className="w-full min-h-[48px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
              >
                {mp.addBookBtn}
              </button>
            </form>
          </Panel>

          <div className="lg:col-span-8 space-y-4">
            {data.books.length === 0 ? (
              <EmptyBlock title={mp.emptyBooksTitle} description={mp.emptyBooksDesc} />
            ) : (
              data.books.map((book) => {
                const pct = Math.min(100, Math.round((book.pagesRead / book.totalPages) * 100));
                const statusLabel = book.status === 'completed' ? mp.statusCompleted : mp.statusReading;
                return (
                  <Panel key={book.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <h4 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">{book.title}</h4>
                        <div className="text-xs text-[#5C5B56] dark:text-gray-soft">
                          {book.author || mp.unknownAuthor} ·{' '}
                          <span className="capitalize">{statusLabel}</span>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#161615] dark:text-ivory tabular-nums">
                        {book.pagesRead} / {book.totalPages} {mp.pagesLabel} ({pct}%)
                      </span>
                    </div>
                    <ProgressBar percent={pct} colorHex="var(--pe-accent-blue)" />
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="number"
                        min={1}
                        value={readingPagesMap[book.id] ?? ''}
                        onChange={(e) => setReadingPagesMap((p) => ({ ...p, [book.id]: e.target.value }))}
                        placeholder={mp.pagesReadTodayPh}
                        className="sm:w-48 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs border rounded-lg tabular-nums"
                      />
                      <input
                        type="text"
                        value={readingNoteMap[book.id] ?? ''}
                        onChange={(e) => setReadingNoteMap((p) => ({ ...p, [book.id]: e.target.value }))}
                        placeholder={mp.keyTakeawayPh}
                        className="flex-1 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs border rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handleLogReading(book.id)}
                        className="min-h-[44px] sm:min-h-[38px] px-4 py-1.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7] whitespace-nowrap"
                      >
                        {mp.logReadingBtn}
                      </button>
                    </div>
                    {book.keyTakeaways && (
                      <div className="text-xs text-[#5C5B56] dark:text-[#A1A1AA] bg-[#F2F0EB] dark:bg-[#131316] p-3 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] whitespace-pre-line">
                        {book.keyTakeaways}
                      </div>
                    )}
                  </Panel>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === 'sleep' && (
        <div className="space-y-5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#18181B] dark:border-[#27272A]">
            <button
              type="button"
              onClick={() => setSleepSubTab('sleep')}
              className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                sleepSubTab === 'sleep'
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {mp.sleepTab}
            </button>
            <button
              type="button"
              onClick={() => setSleepSubTab('habits')}
              className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                sleepSubTab === 'habits'
                  ? 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory'
                  : 'text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {t.mental.tabs.habits}
            </button>
          </div>

          {sleepSubTab === 'sleep' ? (
            <div className="space-y-6">
              <SleepRecoveryInsights />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Panel className="lg:col-span-4 p-5 space-y-4">
                <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
                  {mp.logSleepTitle}
                </h3>
                <form onSubmit={handleLogSleep} className="space-y-3">
                  <input
                    type="date"
                    value={sleepDate}
                    onChange={(e) => setSleepDate(e.target.value)}
                    className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="text-xs text-[#5C5B56] dark:text-gray-soft">
                        {mp.bedtimeLabel}
                      </span>
                      <input
                        type="time"
                        value={bedtime}
                        onChange={(e) => setBedtime(e.target.value)}
                        className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-[#5C5B56] dark:text-gray-soft">
                        {mp.wakeTimeLabel}
                      </span>
                      <input
                        type="time"
                        value={wakeTime}
                        onChange={(e) => setWakeTime(e.target.value)}
                        className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                      />
                    </label>
                  </div>
                  <div className="text-xs text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums">
                    {mp.durationLabel}:{' '}
                    <span className="font-mono font-semibold text-[#161615] dark:text-ivory">
                      {computeDurationHours(bedtime, wakeTime)} {mp.hoursLabel}
                    </span>
                  </div>
                  <label className="block">
                    <span className="text-xs text-[#5C5B56] dark:text-gray-soft">
                      {mp.sleepQualityLabel}
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      value={sleepQuality}
                      onChange={(e) => setSleepQuality(Number(e.target.value))}
                      className="mt-1 w-full min-h-[44px] sm:min-h-0 accent-teal-deep dark:accent-teal-muted"
                    />
                    <div className="text-xs font-mono text-[#161615] dark:text-ivory">{sleepQuality} / 5</div>
                  </label>
                  <input
                    type="text"
                    value={sleepNotes}
                    onChange={(e) => setSleepNotes(e.target.value)}
                    placeholder={mp.sleepNotesPh}
                    className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[48px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
                  >
                    {mp.saveSleepBtn}
                  </button>
                </form>
              </Panel>

              <Panel className="lg:col-span-8 p-6 space-y-5">
                <SectionTitle
                  title={mp.sleepChartTitle}
                  subtitle={mp.sleepGoalTemplate.replace('{hours}', String(data.preferences.sleepGoalHours))}
                />
                {data.sleepEntries.length > 1 ? (
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={[...data.sleepEntries].slice(0, 14).reverse()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                        <XAxis dataKey="sleepDate" tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                        <YAxis domain={[0, 12]} tick={{ fontSize: 11, fill: 'var(--pe-chart-tick)' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'var(--pe-chart-tooltip-bg)',
                            borderColor: 'var(--pe-chart-tooltip-border)',
                            color: 'var(--pe-chart-tooltip-text)',
                            borderRadius: '10px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="durationHours"
                          name={mp.hoursSleptSeries}
                          stroke="var(--pe-accent-blue)"
                          strokeWidth={2}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-xs text-[#5C5B56] dark:text-gray-soft">
                    {mp.sleepTrendHint}
                  </p>
                )}
                <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                  {data.sleepEntries.map((s) => (
                    <div key={s.id} className="py-2.5 flex justify-between text-xs tabular-nums">
                      <span className="font-mono text-[#5C5B56] dark:text-gray-soft">{s.sleepDate}</span>
                      <span className="text-[#161615] dark:text-ivory">
                        {s.bedtime} – {s.wakeTime} · <strong>{s.durationHours}h</strong> ·{' '}
                        {mp.qualityLabel} {s.qualityRating}/5
                      </span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Panel className="lg:col-span-4 p-5 space-y-4">
                <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
                  {mp.defineHabitTitle}
                </h3>
                <form onSubmit={handleCreateHabit} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={habitName}
                    onChange={(e) => setHabitName(e.target.value)}
                    placeholder={mp.habitNamePh}
                    className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={habitPillar}
                      onChange={(e) => setHabitPillar(e.target.value as 'mental' | 'physical' | 'economic')}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                    >
                      <option value="mental">{t.nav.mental}</option>
                      <option value="physical">{t.nav.physical}</option>
                      <option value="economic">{t.nav.economic}</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={7}
                      value={habitTarget}
                      onChange={(e) => setHabitTarget(Number(e.target.value) || 5)}
                      placeholder={mp.daysPerWeekPh}
                      className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[48px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
                  >
                    {mp.createHabitBtn}
                  </button>
                </form>
              </Panel>

              <Panel className="lg:col-span-8 p-6 space-y-4">
                <SectionTitle title={mp.consistencyGridTitle} subtitle={mp.consistencyGridSubtitle} />
                {data.habits.length === 0 ? (
                  <EmptyBlock title={mp.noHabitsTitle} description={mp.noHabitsDesc} />
                ) : (
                  <>
                    <div className="md:hidden divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                      {data.habits.map((h) => {
                        const count7 = last7Days.filter((d) =>
                          data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d)
                        ).length;
                        return (
                          <div key={h.id} className="py-3.5 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-medium text-sm text-[#161615] dark:text-ivory truncate">{h.name}</div>
                                <div className="text-xs text-[#5C5B56] dark:text-gray-soft tabular-nums">
                                  {formatPillar(h.pillar)} · {count7}/{h.frequencyTargetPerWeek} {mp.thisWeekSuffix}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteHabitRequest(h.id);
                                  setData((prev) => applyDeletedHabit(prev, h.id));
                                }}
                                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                                aria-label={mp.deleteHabitAria.replace('{name}', h.name)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="grid grid-cols-7 gap-1.5">
                              {last7Days.map((d) => {
                                const done = data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d);
                                const dayNum = d.slice(8);
                                return (
                                  <button
                                    key={d}
                                    type="button"
                                    onClick={() => toggleHabitDay(h.id, d)}
                                    className={`min-h-[44px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-mono tabular-nums active:scale-95 transition-all ${
                                      done
                                        ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy font-semibold'
                                        : 'border-[#E4E2DC] bg-[#F2F0EB] text-[#5C5B56] dark:border-[#27272A] dark:bg-[#202024] dark:text-gray-soft'
                                    }`}
                                    aria-label={mp.toggleHabitAria.replace('{name}', h.name).replace('{date}', d)}
                                  >
                                    <span>{dayNum}</span>
                                    {done && <Check className="w-3 h-3" />}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-[#E4E2DC] dark:border-[#27272A] text-xs text-[#5C5B56] dark:text-gray-soft">
                            <th className="py-2 text-left font-medium">{mp.habitCol}</th>
                            {last7Days.map((d) => (
                              <th key={d} className="py-2 text-center font-mono font-normal">
                                {d.slice(5)}
                              </th>
                            ))}
                            <th className="py-2 text-right font-medium">{mp.pace7dCol}</th>
                            <th className="py-2 w-8"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                          {data.habits.map((h) => {
                            const count7 = last7Days.filter((d) =>
                              data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d)
                            ).length;
                            return (
                              <tr key={h.id}>
                                <td className="py-3">
                                  <div className="font-medium text-[#161615] dark:text-ivory">{h.name}</div>
                                  <div className="text-xs text-[#5C5B56] dark:text-gray-soft">
                                    {formatPillar(h.pillar)} · {mp.targetLabel} {h.frequencyTargetPerWeek}×/{mp.wkShort}
                                  </div>
                                </td>
                                {last7Days.map((d) => {
                                  const done = data.habitCompletions.some((c) => c.habitId === h.id && c.completedOn === d);
                                  return (
                                    <td key={d} className="py-3 text-center">
                                      <button
                                        type="button"
                                        onClick={() => toggleHabitDay(h.id, d)}
                                        className={`w-8 h-8 rounded-md border inline-flex items-center justify-center transition-colors ${
                                          done
                                            ? 'bg-teal-deep border-teal-deep text-white dark:bg-teal-muted dark:border-teal-muted dark:text-navy'
                                            : 'border-[#E4E2DC] bg-[#F2F0EB] hover:bg-[#EAE7E0] dark:border-[#27272A] dark:bg-[#202024] dark:hover:bg-[#27272D]'
                                        }`}
                                        aria-label={mp.toggleHabitAria.replace('{name}', h.name).replace('{date}', d)}
                                      >
                                        {done && <Check className="w-3.5 h-3.5" />}
                                      </button>
                                    </td>
                                  );
                                })}
                                <td className="py-3 text-right font-mono text-xs tabular-nums text-[#5C5B56] dark:text-[#A1A1AA]">
                                  {count7}/{h.frequencyTargetPerWeek}
                                </td>
                                <td className="py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await deleteHabitRequest(h.id);
                                      setData((prev) => applyDeletedHabit(prev, h.id));
                                    }}
                                    aria-label={mp.deleteHabitAria.replace('{name}', h.name)}
                                    className="text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </Panel>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
