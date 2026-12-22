import React from 'react';
import { Info } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';

interface HealthFinanceDisclaimerBannerProps {
  compact?: boolean;
  className?: string;
}

export const HealthFinanceDisclaimerBanner: React.FC<HealthFinanceDisclaimerBannerProps> = ({
  compact = false,
  className = '',
}) => {
  const { t } = useAppPreferences();
  const legalT = t.monetizationLegal.legal;

  return (
    <div
      role="note"
      aria-label={legalT.disclaimerAria}
      className={`border-b border-[var(--pe-border)] bg-[var(--pe-inset)] text-[var(--pe-text-muted)] ${
        compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-xs'
      } ${className}`}
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-center gap-2 text-center">
        <Info className="w-3.5 h-3.5 shrink-0 text-[var(--pe-accent-teal)]" />
        <span>{legalT.disclaimerText}</span>
      </div>
    </div>
  );
};
