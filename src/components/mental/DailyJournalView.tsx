import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Pencil, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  calculateJournalStreak,
  DAILY_JOURNAL_PROMPTS,
  getDailyPromptForDate,
} from '../../lib/mental/journalPrompts.ts';
import { shiftIsoDate } from '../../lib/utils/day.ts';
import { todayIso } from '../../lib/utils/format.ts';
import { EmptyBlock, Panel, SectionTitle, StatCell } from '../ui/Primitives.tsx';
import type { JournalEntryItem } from '../../types/domain.ts';

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const DailyJournalView: React.FC = () => {
  const { data, setData } = useAuth();
  const { language, t } = useAppPreferences();
  const jt = t.mental.journal;
  const today = todayIso();

  const [promptOffset, setPromptOffset] = useState(0);
  const [editingEntryId, setEditingEntryId] = useState<number | null>(null);
  const [content, setContent] = useState('');
  const [moodRating, setMoodRating] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [justSavedAt, setJustSavedAt] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [timeframeFilter, setTimeframeFilter] = useState<'all' | 'week'>('all');
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  const entries = data?.journalEntries ?? [];
  const activePrompt = useMemo(
    () => getDailyPromptForDate(today, promptOffset),
    [today, promptOffset]
  );

  const promptText = activePrompt.text[language] || activePrompt.text.en;
  const promptTheme = activePrompt.theme[language] || activePrompt.theme.en;

  const matchingTodayEntry = useMemo(
    () => entries.find((e) => e.entryDate === today && e.promptKey === activePrompt.key) ?? null,
    [entries, today, activePrompt.key]
  );

  const editingEntry = useMemo(
    () => (editingEntryId !== null ? entries.find((e) => e.id === editingEntryId) ?? null : null),
    [entries, editingEntryId]
  );

  // Sync editor when switching between today's prompt / bonus prompt / editing an archive item
  useEffect(() => {
    if (editingEntry) {
      setContent(editingEntry.content);
      setMoodRating(editingEntry.moodRating ?? null);
      setSaveError(null);
      return;
    }
    if (matchingTodayEntry) {
      setContent(matchingTodayEntry.content);
      setMoodRating(matchingTodayEntry.moodRating ?? null);
    } else {
      setContent('');
      setMoodRating(null);
    }
    setSaveError(null);
  }, [editingEntry, matchingTodayEntry]);

  const stats = useMemo(() => {
    const totalEntries = entries.length;
    const totalWords = entries.reduce((sum, e) => sum + (e.wordCount || countWords(e.content)), 0);
    const streakDays = calculateJournalStreak(
      entries.map((e) => e.entryDate),
      today
    );
    return { totalEntries, totalWords, streakDays };
  }, [entries, today]);

  const weekCutoffIso = useMemo(() => shiftIsoDate(today, -6), [today]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (timeframeFilter === 'week' && entry.entryDate < weekCutoffIso) return false;
      if (!q) return true;
      return (
        entry.content.toLowerCase().includes(q) ||
        entry.promptText.toLowerCase().includes(q) ||
        entry.promptTheme.toLowerCase().includes(q) ||
        entry.entryDate.includes(q)
      );
    });
  }, [entries, searchQuery, timeframeFilter, weekCutoffIso]);

  if (!data) return null;

  const liveWordCount = countWords(content);

  const formatDisplayDate = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    const dateObj = new Date(Date.UTC(y, m - 1, d));
    const localeMap: Record<string, string> = {
      es: 'es-ES',
      en: 'en-US',
      pt: 'pt-BR',
      fr: 'fr-FR',
      de: 'de-DE',
      it: 'it-IT',
    };
    return new Intl.DateTimeFormat(localeMap[language] || 'en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(dateObj);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || saving) return;

    setSaving(true);
    setSaveError(null);
    try {
      if (editingEntry) {
        const updated = await apiRequest<JournalEntryItem>(`/api/mental/journal/${editingEntry.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            content: trimmed,
            moodRating,
          }),
        });
        setData((prev) =>
          prev
            ? {
                ...prev,
                journalEntries: prev.journalEntries.map((item) =>
                  item.id === updated.id ? updated : item
                ),
              }
            : prev
        );
        setEditingEntryId(null);
      } else {
        const saved = await apiRequest<JournalEntryItem>('/api/mental/journal', {
          method: 'POST',
          body: JSON.stringify({
            entryDate: today,
            promptKey: activePrompt.key,
            promptText,
            promptTheme,
            content: trimmed,
            moodRating,
          }),
        });
        setData((prev) => {
          if (!prev) return prev;
          const exists = prev.journalEntries.some((item) => item.id === saved.id);
          return {
            ...prev,
            journalEntries: exists
              ? prev.journalEntries.map((item) => (item.id === saved.id ? saved : item))
              : [saved, ...prev.journalEntries],
          };
        });
      }
      setJustSavedAt(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    } catch (err: any) {
      setSaveError(err?.message || 'Unable to save reflection.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiRequest(`/api/mental/journal/${id}`, { method: 'DELETE' });
      setData((prev) =>
        prev
          ? {
              ...prev,
              journalEntries: prev.journalEntries.filter((item) => item.id !== id),
            }
          : prev
      );
      if (editingEntryId === id) {
        setEditingEntryId(null);
      }
    } catch (err: any) {
      setSaveError(err?.message || 'Unable to delete entry.');
    }
  };

  const displayedPromptText = editingEntry ? editingEntry.promptText : promptText;
  const displayedPromptTheme = editingEntry ? editingEntry.promptTheme : promptTheme;
  const displayedDateLabel = editingEntry
    ? formatDisplayDate(editingEntry.entryDate)
    : formatDisplayDate(today);

  const isUpdatingExisting = Boolean(editingEntry || matchingTodayEntry);

  return (
    <div className="space-y-6">
      {/* Top 3-column summary metrics */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <StatCell
          label={jt.statEntries}
          value={String(stats.totalEntries)}
          accentClass="text-[#0D7A5F] dark:text-[#2CC295]"
        />
        <StatCell
          label={jt.statStreak}
          value={`${stats.streakDays}${jt.daysUnit}`}
        />
        <StatCell
          label={jt.statWords}
          value={stats.totalWords.toLocaleString()}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Focal Anchor: Daily Prompt & Writing Space */}
        <Panel className="lg:col-span-7 p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6B6A64] dark:text-[#8E8E98]">
              <BookOpen className="w-3.5 h-3.5 text-[#0D7A5F] dark:text-[#2CC295]" />
              <span>{jt.dailyPromptLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{displayedDateLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#0D7A5F] dark:text-[#2CC295]">{displayedPromptTheme}</span>
            </div>

            {editingEntry ? (
              <button
                type="button"
                onClick={() => setEditingEntryId(null)}
                className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5] hover:bg-[#F2F0EB] dark:hover:bg-[#202024] transition-colors whitespace-nowrap shrink-0"
              >
                {jt.cancelEdit}
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                {promptOffset !== 0 && (
                  <button
                    type="button"
                    onClick={() => setPromptOffset(0)}
                    className="min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#0D7A5F] dark:text-[#2CC295] hover:bg-[#F2F0EB] dark:hover:bg-[#202024] transition-colors whitespace-nowrap shrink-0"
                  >
                    {jt.backToDailyBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setPromptOffset((prev) => (prev + 1) % DAILY_JOURNAL_PROMPTS.length)
                  }
                  className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5] hover:bg-[#F2F0EB] dark:hover:bg-[#202024] transition-colors whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {jt.bonusPromptBtn}
                </button>
              </div>
            )}
          </div>

          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#161615] dark:text-[#F4F4F5] leading-snug text-balance">
            {displayedPromptText}
          </h2>

          {!editingEntry && matchingTodayEntry && (
            <p className="text-xs text-[#0D7A5F] dark:text-[#2CC295]">
              {jt.editSavedBanner}
            </p>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <textarea
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (justSavedAt) setJustSavedAt(null);
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                    e.preventDefault();
                    void handleSave();
                  }
                }}
                rows={8}
                maxLength={10000}
                placeholder={jt.placeholder}
                aria-label={displayedPromptText}
                className="w-full min-h-[210px] sm:min-h-[240px] px-4 py-3.5 text-[15px] leading-[1.65] border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-[#F8F7F4] dark:bg-[#141417] text-[#161615] dark:text-[#F4F4F5] placeholder:text-[#8A8882] dark:placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/40 dark:focus:ring-[#2CC295]/40 resize-y"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-[#6B6A64] dark:text-[#8E8E98] font-mono tabular-nums">
                <span>
                  {liveWordCount} {jt.wordsLabel}
                </span>
                {justSavedAt && (
                  <span className="inline-flex items-center gap-1 text-[#0D7A5F] dark:text-[#2CC295] font-sans">
                    <Check className="w-3.5 h-3.5" />
                    {jt.savedStatus} · {justSavedAt}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[#6B6A64] dark:text-[#8E8E98]">
                {jt.moodLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((level) => {
                  const active = moodRating === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setMoodRating(active ? null : level)}
                      className={`min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#0D7A5F] border-[#0D7A5F] text-white dark:bg-[#2CC295] dark:border-[#2CC295] dark:text-[#111113]'
                          : 'border-[#E4E2DC] bg-white text-[#5C5B56] hover:bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#A1A1AA] dark:hover:bg-[#29292E]'
                      }`}
                    >
                      {jt.moods[level]}
                    </button>
                  );
                })}
              </div>
            </div>

            {saveError && (
              <p className="text-xs text-[#B91C1C] dark:text-[#F87171]" role="alert">
                {saveError}
              </p>
            )}

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={saving || !content.trim()}
                className="w-full sm:w-auto min-h-[48px] sm:min-h-[44px] px-6 py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-[#F4F4F5] dark:text-[#111113] dark:hover:bg-[#E4E4E7] text-sm font-semibold disabled:opacity-45 active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
              >
                {saving
                  ? jt.savingBtn
                  : isUpdatingExisting
                    ? jt.updateBtn
                    : jt.saveBtn}
              </button>
            </div>
          </form>
        </Panel>

        {/* Reflection Archive */}
        <Panel className="lg:col-span-5 p-5 sm:p-6 space-y-4">
          <SectionTitle title={jt.archiveTitle} subtitle={jt.archiveSubtitle} />

          <div className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B6A64] dark:text-[#8E8E98] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={jt.searchPlaceholder}
                className="w-full min-h-[44px] sm:min-h-[40px] pl-9 pr-3 py-2 text-sm border border-[#E4E2DC] dark:border-[#27272A] rounded-lg"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#202024] dark:border-[#27272A] rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setTimeframeFilter('all')}
                className={`px-3 py-1.5 min-h-[44px] sm:min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  timeframeFilter === 'all'
                    ? 'bg-white text-[#161615] shadow-xs dark:bg-[#18181B] dark:text-[#F4F4F5]'
                    : 'text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {jt.allEntriesFilter}
              </button>
              <button
                type="button"
                onClick={() => setTimeframeFilter('week')}
                className={`px-3 py-1.5 min-h-[44px] sm:min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  timeframeFilter === 'week'
                    ? 'bg-white text-[#161615] shadow-xs dark:bg-[#18181B] dark:text-[#F4F4F5]'
                    : 'text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {jt.thisWeekFilter}
              </button>
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <EmptyBlock title={jt.emptyTitle} description={jt.emptyDesc} />
          ) : (
            <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
              {filteredEntries.map((entry) => {
                const isExpanded = Boolean(expandedIds[entry.id]);
                const isLong = entry.content.length > 220;
                const displayBody =
                  isLong && !isExpanded
                    ? `${entry.content.slice(0, 220).trimEnd()}…`
                    : entry.content;
                const moodText =
                  entry.moodRating && entry.moodRating >= 1 && entry.moodRating <= 5
                    ? jt.moods[entry.moodRating as 1 | 2 | 3 | 4 | 5]
                    : null;
                const isCurrentlyEditing = editingEntryId === entry.id;

                return (
                  <article key={entry.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs text-[#6B6A64] dark:text-[#8E8E98] tabular-nums">
                        <span className="font-mono text-[#161615] dark:text-[#F4F4F5]">
                          {formatDisplayDate(entry.entryDate)}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{entry.promptTheme}</span>
                        {moodText && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="text-[#0D7A5F] dark:text-[#2CC295]">{moodText}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingEntryId(isCurrentlyEditing ? null : entry.id)
                          }
                          aria-label={`${jt.editAction} ${entry.entryDate}`}
                          className={`min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-lg transition-colors ${
                            isCurrentlyEditing
                              ? 'text-[#0D7A5F] dark:text-[#2CC295] bg-[#F2F0EB] dark:bg-[#202024]'
                              : 'text-[#6B6A64] hover:text-[#161615] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5]'
                          }`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(entry.id)}
                          aria-label={`${jt.deleteAction} ${entry.entryDate}`}
                          className="min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-lg text-[#6B6A64] hover:text-[#B91C1C] dark:text-[#8E8E98] dark:hover:text-[#F87171] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] leading-relaxed">
                      {entry.promptText}
                    </p>

                    <p className="text-sm text-[#161615] dark:text-[#F4F4F5] leading-relaxed whitespace-pre-line">
                      {displayBody}
                    </p>

                    <div className="flex items-center justify-between text-xs text-[#6B6A64] dark:text-[#8E8E98] font-mono tabular-nums">
                      <span>
                        {entry.wordCount || countWords(entry.content)} {jt.wordsLabel}
                      </span>
                      {isLong && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedIds((prev) => ({
                              ...prev,
                              [entry.id]: !prev[entry.id],
                            }))
                          }
                          className="font-sans text-xs font-medium text-[#0D7A5F] dark:text-[#2CC295] hover:underline min-h-[44px] sm:min-h-0 px-1 inline-flex items-center"
                        >
                          {isExpanded ? jt.showLess : jt.showMore}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
};
