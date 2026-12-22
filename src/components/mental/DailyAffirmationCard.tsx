import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronUp, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { formatDisplayDate, todayIso } from '../../lib/utils/format.ts';
import { Panel } from '../ui/Primitives.tsx';
import type { DailyAffirmationItem } from '../../types/domain.ts';

interface DailyAffirmationCardProps {
  variant: 'banner' | 'editor';
  onOpenMental?: () => void;
}

const MAX_LENGTH = 240;

export const DailyAffirmationCard: React.FC<DailyAffirmationCardProps> = ({
  variant,
  onOpenMental,
}) => {
  const { data, setData } = useAuth();
  const { language, timezone, t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const ac = t.mentalGoalsReviews.affirmationCard;
  const today = todayIso(timezone);

  const affirmations = data?.dailyAffirmations ?? [];
  const todayAffirmation = useMemo(
    () => affirmations.find((item) => item.affirmationDate === today) ?? null,
    [affirmations, today]
  );
  const pastAffirmations = useMemo(
    () => affirmations.filter((item) => item.affirmationDate !== today).slice(0, 7),
    [affirmations, today]
  );

  const [draft, setDraft] = useState(todayAffirmation?.text ?? '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedTime, setSavedTime] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setDraft(todayAffirmation?.text ?? '');
  }, [todayAffirmation?.id, todayAffirmation?.text]);

  if (!data) return null;

  if (variant === 'banner') {
    return (
      <section
        aria-label={ac.ariaLabel}
        className="rounded-xl border border-[#E4E2DC] bg-white px-5 py-4 dark:border-[#27272A] dark:bg-[#18181B]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5C5B56] dark:text-gray-soft">
              <Sparkles className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
              <span className="text-teal-deep dark:text-teal-muted">
                {ac.bannerBadge}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDisplayDate(today, language)}</span>
            </div>

            {todayAffirmation ? (
              <p className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory leading-snug text-balance">
                “{todayAffirmation.text}”
              </p>
            ) : (
              <p className="text-sm text-[#5C5B56] dark:text-[#A1A1AA]">
                {ac.emptyHint}
              </p>
            )}
          </div>

          {onOpenMental && (
            <button
              type="button"
              onClick={onOpenMental}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] hover:bg-[#EFECE5] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#2A2A30] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{todayAffirmation ? ac.editBtn : ac.writeBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>
    );
  }

  const trimmedDraft = draft.trim();
  const isDirty = trimmedDraft !== (todayAffirmation?.text ?? '').trim();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedDraft || saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const saved = await apiRequest<DailyAffirmationItem>('/api/mental/affirmation', {
        method: 'PUT',
        body: JSON.stringify({
          affirmationDate: today,
          text: trimmedDraft,
        }),
      });
      setData((prev) => {
        if (!prev) return prev;
        const list = prev.dailyAffirmations ?? [];
        const exists = list.some((item) => item.affirmationDate === saved.affirmationDate);
        return {
          ...prev,
          dailyAffirmations: exists
            ? list.map((item) => (item.affirmationDate === saved.affirmationDate ? saved : item))
            : [saved, ...list],
        };
      });
      const isFirstToday = !todayAffirmation;
      setSavedTime(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
      celebrate({
        xp: isFirstToday ? 15 : 0,
        sound: 'habit',
        mood: 'happy',
        label: isFirstToday ? ac.savedCelebration : undefined,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || ac.saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleClearToday = async () => {
    if (!todayAffirmation || deleting) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      await apiRequest(`/api/mental/affirmation/${todayAffirmation.id}`, {
        method: 'DELETE',
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              dailyAffirmations: (prev.dailyAffirmations ?? []).filter(
                (item) => item.id !== todayAffirmation.id
              ),
            }
          : prev
      );
      setDraft('');
      setSavedTime(null);
    } catch (err: any) {
      setErrorMsg(err?.message || ac.deleteError);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Panel className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5C5B56] dark:text-gray-soft">
            <Sparkles className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
            <span className="text-teal-deep dark:text-teal-muted">
              {ac.editorBadge}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatDisplayDate(today, language)}</span>
          </div>
          <h2 className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory">
            {ac.editorTitle}
          </h2>
        </div>

        <div className="text-xs text-[#6B6A64] dark:text-gray-soft tabular-nums">
          {draft.length} / {MAX_LENGTH}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <textarea
          rows={2}
          maxLength={MAX_LENGTH}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder={ac.textareaPh}
          aria-label={ac.textareaAria}
          className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] placeholder:text-[#8A8982] focus:outline-none focus:border-teal-deep dark:border-[#27272A] dark:bg-[#141417] dark:text-ivory dark:placeholder:text-[#71717A] dark:focus:border-teal-muted resize-none"
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#6B6A64] dark:text-gray-soft">
            {ac.quickPromptsLabel}
          </span>
          {ac.suggestions.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setDraft(preset);
                setErrorMsg(null);
              }}
              className="px-3 sm:px-2.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-[34px] text-[11px] text-left rounded-lg border border-[#E4E2DC] bg-white text-[#5C5B56] hover:text-[#161615] hover:border-[#C9C5BC] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#A1A1AA] dark:hover:text-ivory dark:hover:border-[#3F3F46] transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>

        {errorMsg && (
          <p className="text-xs font-medium text-[#B45309] dark:text-[#FBBF24]">{errorMsg}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3 text-xs">
            {todayAffirmation && !isDirty && (
              <span className="inline-flex items-center gap-1.5 font-medium text-teal-deep dark:text-teal-muted">
                <Check className="w-3.5 h-3.5" />
                {savedTime ? ac.savedAtTemplate.replace('{time}', savedTime) : ac.liveToday}
              </span>
            )}
            {pastAffirmations.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] px-1 text-xs font-medium text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory whitespace-nowrap"
              >
                <span>{ac.previousCountTemplate.replace('{count}', String(pastAffirmations.length))}</span>
                {showHistory ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {todayAffirmation && (
              <button
                type="button"
                disabled={deleting}
                onClick={handleClearToday}
                aria-label={ac.clearAria}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg border border-[#E4E2DC] text-xs font-medium text-[#5C5B56] hover:text-[#B91C1C] hover:border-[#FCA5A5] dark:border-[#27272A] dark:text-gray-soft dark:hover:text-[#FCA5A5] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{ac.clearBtn}</span>
              </button>
            )}

            <button
              type="submit"
              disabled={!trimmedDraft || saving}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>
                {saving ? ac.savingBtn : todayAffirmation ? ac.updateBtn : ac.saveBtn}
              </span>
            </button>
          </div>
        </div>
      </form>

      {showHistory && pastAffirmations.length > 0 && (
        <div className="pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-2">
          <div className="text-[11px] font-medium text-[#6B6A64] dark:text-gray-soft">
            {ac.reuseHint}
          </div>
          <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
            {pastAffirmations.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setDraft(item.text);
                  setShowHistory(false);
                }}
                className="w-full min-h-[44px] sm:min-h-0 py-2 text-left flex items-center justify-between gap-3 hover:bg-[#F8F7F4] dark:hover:bg-[#141417] px-2 rounded-md transition-colors"
              >
                <span className="text-xs text-[#161615] dark:text-ivory line-clamp-1">
                  “{item.text}”
                </span>
                <span className="text-[11px] text-[#6B6A64] dark:text-gray-soft tabular-nums shrink-0">
                  {item.affirmationDate}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
};
