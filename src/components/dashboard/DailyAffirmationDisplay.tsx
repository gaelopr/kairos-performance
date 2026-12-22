import React, { useEffect, useState } from 'react';
import { ArrowRight, Pencil, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { formatDisplayDate, todayIso } from '../../lib/utils/format.ts';
import type { DailyAffirmationItem } from '../../types/domain.ts';

interface DailyAffirmationDisplayProps {
  onEditInMental: () => void;
}

interface AffirmationFetchResponse {
  affirmation: DailyAffirmationItem | null;
  latestAffirmation: DailyAffirmationItem | null;
  recentAffirmations: DailyAffirmationItem[];
}

export const DailyAffirmationDisplay: React.FC<DailyAffirmationDisplayProps> = ({
  onEditInMental,
}) => {
  const { data, setData } = useAuth();
  const { language, t } = useAppPreferences();
  const c = t.core.dashboard.affirmation;
  const today = todayIso();

  const cachedToday =
    (data?.dailyAffirmations ?? []).find((item) => item.affirmationDate === today) ?? null;

  const [affirmation, setAffirmation] = useState<DailyAffirmationItem | null>(cachedToday);
  const [loading, setLoading] = useState<boolean>(cachedToday === null);
  const [fetchError, setFetchError] = useState<boolean>(false);

  useEffect(() => {
    setAffirmation(cachedToday);
  }, [cachedToday]);

  useEffect(() => {
    let cancelled = false;

    const loadAffirmation = async () => {
      if (!data?.user?.id) return;
      if (!cachedToday) setLoading(true);
      setFetchError(false);

      try {
        const res = await apiRequest<AffirmationFetchResponse>(
          `/api/mental/affirmation?date=${encodeURIComponent(today)}`
        );
        if (cancelled) return;
        setAffirmation(res.affirmation);

        if (Array.isArray(res.recentAffirmations)) {
          setData((prev) =>
            prev
              ? {
                  ...prev,
                  dailyAffirmations: res.recentAffirmations,
                }
              : prev
          );
        }
      } catch {
        if (!cancelled) {
          setFetchError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadAffirmation();
    return () => {
      cancelled = true;
    };
  }, [data?.user?.id, today]);

  if (!data) return null;

  return (
    <section
      aria-label={c.ariaLabel}
      className="rounded-2xl border border-[#E4E2DC] bg-white px-5 py-4 dark:border-[#27272A] dark:bg-[#18181B]"
      style={{ boxShadow: 'var(--pe-card-shadow)' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1 flex-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5C5B56] dark:text-gray-soft">
            <Sparkles className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
            <span className="text-teal-deep dark:text-teal-muted">
              {c.badge}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatDisplayDate(today, language)}</span>
          </div>

          {loading && !affirmation ? (
            <div
              className="h-5 w-3/4 max-w-md rounded bg-[#F2F0EB] dark:bg-[#27272A] animate-pulse"
              aria-hidden="true"
            />
          ) : affirmation ? (
            <blockquote className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-ivory leading-snug text-balance">
              “{affirmation.text}”
            </blockquote>
          ) : (
            <p className="text-sm text-[#5C5B56] dark:text-[#A1A1AA]">
              {fetchError ? c.loadError : c.emptyHint}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onEditInMental}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] hover:bg-[#EFECE5] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#2A2A30] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>{affirmation ? c.editBtn : c.writeBtn}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
