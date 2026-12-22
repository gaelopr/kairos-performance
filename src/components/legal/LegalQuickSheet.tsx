import React, { useEffect, useState } from 'react';
import { Mail, ShieldCheck, X } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { LAUNCH_COPY, type LegalTab, SUPPORT_CONTACT_EMAIL } from '../../lib/launch/launchCopy.ts';

const OPEN_LEGAL_SHEET_EVENT = 'kairos:open-legal-sheet';

export function openLegalSheet(tab: LegalTab = 'privacy'): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_LEGAL_SHEET_EVENT, { detail: { tab } }));
}

export const LegalQuickSheet: React.FC = () => {
  const { language } = useAppPreferences();
  const copy = LAUNCH_COPY[language]?.legal ?? LAUNCH_COPY.en.legal;

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<LegalTab>('privacy');

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: LegalTab }>).detail;
      setActiveTab(detail?.tab ?? 'privacy');
      setOpen(true);
    };
    window.addEventListener(OPEN_LEGAL_SHEET_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_LEGAL_SHEET_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  if (!open) return null;

  const section = copy.sections[activeTab];
  const tabs: LegalTab[] = ['privacy', 'terms', 'refunds'];

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-quick-sheet-title"
    >
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#18181B] p-5 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 space-y-5 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#E6F4EF] dark:bg-[#0D7A5F]/20 text-[#0D7A5F] dark:text-[#2CC295] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4.5 h-4.5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="legal-quick-sheet-title"
                className="font-display text-base sm:text-lg font-semibold text-[#161615] dark:text-[#F4F4F5]"
              >
                {copy.title}
              </h2>
              <p className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{copy.updated}</p>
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

        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F2F0EB] dark:bg-[#111113] border border-[#E4E2DC] dark:border-[#27272A]">
          {tabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`min-h-[38px] px-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white dark:bg-[#202024] text-[#161615] dark:text-[#F4F4F5] border border-[#E4E2DC] dark:border-[#2E2E34]'
                    : 'text-[#6B6A64] dark:text-[#8E8E98] hover:text-[#161615] dark:hover:text-[#F4F4F5]'
                }`}
              >
                {copy.tabs[tab]}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 text-sm text-[#3F3E3A] dark:text-[#D4D4D8]">
          <p className="leading-relaxed">{section.intro}</p>
          <ul className="space-y-2.5">
            {section.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed text-[#5C5B56] dark:text-[#B4B4BC]">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#0D7A5F] dark:bg-[#2CC295] shrink-0" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-[#E4E2DC] dark:border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#5C5B56] dark:text-[#A1A1AA] min-w-0">
            <Mail className="w-3.5 h-3.5 shrink-0 text-[#0D7A5F] dark:text-[#2CC295]" aria-hidden="true" />
            <span className="truncate">{copy.contactLabel}:</span>
            <a
              href={`mailto:${SUPPORT_CONTACT_EMAIL}`}
              className="font-medium text-[#161615] dark:text-[#F4F4F5] underline underline-offset-2 hover:text-[#0D7A5F] dark:hover:text-[#2CC295] truncate"
            >
              {SUPPORT_CONTACT_EMAIL}
            </a>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-[40px] px-4 rounded-lg bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-[#F4F4F5] dark:text-[#111113] dark:hover:bg-[#E4E4E7] text-xs font-semibold shrink-0 transition-colors"
          >
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
};
