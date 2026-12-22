import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageSquarePlus, Star, X } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { LAUNCH_COPY } from '../../lib/launch/launchCopy.ts';
import { trackEvent } from '../../lib/telemetry.ts';

export type FeedbackCategory = 'bug' | 'feature' | 'question';

export interface OpenFeedbackOptions {
  category?: FeedbackCategory;
  prefill?: string;
}

const OPEN_FEEDBACK_EVENT = 'kairos:open-feedback';

export function openFeedbackModal(options: OpenFeedbackOptions = {}): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_FEEDBACK_EVENT, { detail: options }));
}

export const FeedbackModal: React.FC = () => {
  const { language } = useAppPreferences();
  const { firebaseUser } = useAuth();
  const copy = LAUNCH_COPY[language]?.feedback ?? LAUNCH_COPY.en.feedback;

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<FeedbackCategory>('bug');
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const detail = (event as CustomEvent<OpenFeedbackOptions>).detail || {};
      setCategory(detail.category ?? 'bug');
      setMessage(detail.prefill ?? '');
      setRating(null);
      setContactEmail(firebaseUser?.email ?? '');
      setError(null);
      setSubmitted(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_FEEDBACK_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_FEEDBACK_EVENT, handleOpen);
  }, [firebaseUser?.email]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 5) {
      setError(copy.minLengthError);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const pagePath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/';
      if (firebaseUser) {
        await apiRequest('/api/feedback', {
          method: 'POST',
          body: JSON.stringify({
            category,
            message: trimmed,
            rating,
            pagePath: pagePath.slice(0, 160),
            contactEmail: contactEmail.trim(),
          }),
        });
      } else {
        const res = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category,
            message: trimmed,
            rating,
            pagePath: pagePath.slice(0, 160),
            contactEmail: contactEmail.trim(),
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error || copy.errorFallback);
        }
      }
      trackEvent(`feedback_${category}_sent`);
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || copy.errorFallback);
    } finally {
      setSubmitting(false);
    }
  };

  const categories: FeedbackCategory[] = ['bug', 'feature', 'question'];

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 space-y-4 max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EF] dark:bg-[#0D7A5F]/20 text-[#0D7A5F] dark:text-[#2CC295] flex items-center justify-center shrink-0">
              <MessageSquarePlus className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="feedback-modal-title"
                className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-[#F4F4F5]"
              >
                {copy.title}
              </h2>
              <p className="text-xs text-[#6B6A64] dark:text-[#8E8E98]">{copy.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={copy.close}
            className="min-w-[40px] min-h-[40px] rounded-lg inline-flex items-center justify-center text-[#6B6A64] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-[#8E8E98] dark:hover:text-[#F4F4F5] dark:hover:bg-[#27272A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-5 text-center space-y-3">
            <div className="w-11 h-11 rounded-full bg-[#E6F4EF] dark:bg-[#0D7A5F]/20 text-[#0D7A5F] dark:text-[#2CC295] mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-[#161615] dark:text-[#F4F4F5]">
                {copy.successTitle}
              </h3>
              <p className="text-xs text-[#5C5B56] dark:text-[#A1A1AA]">{copy.successBody}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-2 min-h-[42px] px-5 rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-[#F4F4F5] dark:text-[#111113] text-xs font-semibold transition-colors"
            >
              {copy.done}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                {copy.categoryLabel}
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F2F0EB] dark:bg-[#111113] border border-[#E4E2DC] dark:border-[#27272A]">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[36px] px-2 rounded-lg text-xs font-medium transition-colors ${
                      category === cat
                        ? 'bg-white dark:bg-[#202024] text-[#161615] dark:text-[#F4F4F5] border border-[#E4E2DC] dark:border-[#2E2E34]'
                        : 'text-[#6B6A64] dark:text-[#8E8E98] hover:text-[#161615] dark:hover:text-[#F4F4F5]'
                    }`}
                  >
                    {copy.categories[cat]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                {copy.ratingLabel}
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = rating !== null && value <= rating;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(rating === value ? null : value)}
                      aria-label={`${value}/5`}
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
                        active
                          ? 'border-[#D97706]/50 bg-[#FEF3C7] text-[#B45309] dark:border-[#FBBF24]/40 dark:bg-[#78350F]/30 dark:text-[#FBBF24]'
                          : 'border-[#E4E2DC] bg-[#F8F7F4] text-[#9A9890] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#71717A] dark:hover:text-[#F4F4F5]'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${active ? 'fill-current' : ''}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="feedback-message-input"
                className="block text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]"
              >
                {copy.messageLabel}
              </label>
              <textarea
                id="feedback-message-input"
                required
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={copy.messagePlaceholder}
                className="w-full rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113] px-3 py-2.5 text-sm text-[#161615] dark:text-[#F4F4F5] placeholder:text-[#8E8C84] dark:placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/40 dark:focus:ring-[#2CC295]/40 resize-none"
              />
            </div>

            {!firebaseUser && (
              <div className="space-y-1.5">
                <label
                  htmlFor="feedback-email-input"
                  className="block text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]"
                >
                  {copy.emailLabel}
                </label>
                <input
                  id="feedback-email-input"
                  type="email"
                  maxLength={180}
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder={copy.emailPlaceholder}
                  className="w-full min-h-[42px] rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113] px-3 py-2 text-sm text-[#161615] dark:text-[#F4F4F5] placeholder:text-[#8E8C84] dark:placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]/40 dark:focus:ring-[#2CC295]/40"
                />
              </div>
            )}

            {error && (
              <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{error}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[42px] px-4 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] hover:bg-[#F2F0EB] dark:hover:bg-[#202024]"
              >
                {copy.close}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-lg bg-[#0D7A5F] hover:bg-[#0A624C] text-white dark:bg-[#2CC295] dark:hover:bg-[#24A982] dark:text-[#111113] text-xs font-semibold transition-colors disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{submitting ? copy.submitting : copy.submit}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
