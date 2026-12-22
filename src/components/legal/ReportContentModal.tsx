import React, { useEffect, useState } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { apiRequest } from '../../lib/api.ts';

export type ReportCategory = 'ugc_abuse' | 'dmca' | 'contact';

export interface OpenReportModalOptions {
  defaultCategory?: ReportCategory;
  targetContext?: string;
}

const OPEN_REPORT_MODAL_EVENT = 'kairos:open-report-modal';

export function openReportModal(options: OpenReportModalOptions = {}): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_REPORT_MODAL_EVENT, { detail: options }));
}

export const ReportContentModal: React.FC = () => {
  const { t } = useAppPreferences();
  const { firebaseUser } = useAuth();
  const legalT = t.monetizationLegal.legal;

  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<ReportCategory>('ugc_abuse');
  const [targetRef, setTargetRef] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [details, setDetails] = useState('');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<OpenReportModalOptions>;
      const detail = customEvent.detail || {};
      setCategory(detail.defaultCategory ?? 'ugc_abuse');
      setTargetRef(detail.targetContext ?? '');
      setReporterEmail(firebaseUser?.email ?? '');
      setDetails('');
      setSubmitError(null);
      setSubmittedId(null);
      setOpen(true);
    };
    window.addEventListener(OPEN_REPORT_MODAL_EVENT, handler);
    return () => window.removeEventListener(OPEN_REPORT_MODAL_EVENT, handler);
  }, [firebaseUser?.email]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (details.trim().length < 10) {
      setSubmitError(legalT.reportMinDetailsError);
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiRequest<{ ok: boolean; reportId: number }>('/api/moderation/report', {
        method: 'POST',
        body: JSON.stringify({
          category,
          targetRef: targetRef.trim() || undefined,
          reporterEmail: reporterEmail.trim() || undefined,
          details: details.trim(),
          acceptedTerms: true,
        }),
      });
      setSubmittedId(response.reportId);
    } catch (err: any) {
      setSubmitError(err?.message || legalT.reportSubmitError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 pt-[max(1rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={legalT.reportModalAria}
        className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#18181B] shadow-2xl overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E4E2DC] dark:border-[#27272A]">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-teal-deep dark:text-teal-muted" />
            <h2 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
              {legalT.reportModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={legalT.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#6B6A64] hover:text-[#161615] hover:bg-[#F2F0EB] dark:text-gray-soft dark:hover:text-ivory dark:hover:bg-[#27272A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedId !== null ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-[#161615] dark:text-ivory">
                  {legalT.reportRecordedTitle}
                </h3>
                <p className="text-xs text-[#5C5B56] dark:text-[#A1A1AA] mt-1 leading-relaxed">
                  {legalT.reportRecordedDesc.replace('{id}', String(submittedId))}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-teal-deep text-white dark:bg-teal-muted dark:text-navy text-xs font-semibold"
            >
              {legalT.close}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80dvh] overflow-y-auto">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#161615] dark:text-ivory">
                {legalT.reportTypeLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportCategory)}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] text-xs text-[#161615] dark:text-ivory"
              >
                <option value="ugc_abuse">{legalT.reportTypeUgc}</option>
                <option value="dmca">{legalT.reportTypeDmca}</option>
                <option value="contact">{legalT.reportTypeContact}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#161615] dark:text-ivory">
                {legalT.reportRefLabel}
              </label>
              <input
                type="text"
                value={targetRef}
                onChange={(e) => setTargetRef(e.target.value)}
                maxLength={180}
                placeholder={legalT.reportRefPlaceholder}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] text-xs text-[#161615] dark:text-ivory"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#161615] dark:text-ivory">
                {legalT.reportEmailLabel}
              </label>
              <input
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                required={category === 'dmca' || category === 'contact'}
                placeholder="tu@correo.com"
                className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] text-xs text-[#161615] dark:text-ivory"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#161615] dark:text-ivory">
                {legalT.reportDetailsLabel}
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                required
                rows={4}
                maxLength={2000}
                placeholder={legalT.reportDetailsPlaceholder}
                className="w-full px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] text-xs text-[#161615] dark:text-ivory"
              />
            </div>

            {submitError && (
              <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">{submitError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA]"
              >
                {legalT.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-teal-deep text-white dark:bg-teal-muted dark:text-navy text-xs font-semibold disabled:opacity-60"
              >
                {submitting ? legalT.submitting : legalT.submitReport}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
