import React from 'react';

export const Panel: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    style={{ boxShadow: 'var(--pe-card-shadow)' }}
    className={`bg-[var(--pe-surface)] border border-[var(--pe-border)] backdrop-blur-xs rounded-2xl transition-colors duration-200 ${className}`}
  >
    {children}
  </div>
);

export const SectionTitle: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 mb-4">
    <div className="min-w-0">
      <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--pe-text)]">{title}</h2>
      {subtitle && <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-0.5">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const StatCell: React.FC<{
  label: string;
  value: string;
  detail?: string;
  accentClass?: string;
}> = ({ label, value, detail, accentClass = 'text-[var(--pe-text)]' }) => (
  <div
    style={{ boxShadow: 'var(--pe-card-shadow)' }}
    className="p-4 sm:p-5 bg-[var(--pe-surface)] border border-[var(--pe-border)] backdrop-blur-xs rounded-2xl min-w-0 transition-colors duration-200"
  >
    <div className="text-xs font-medium text-[var(--pe-text-muted)] truncate">{label}</div>
    <div className={`mt-1 font-display text-xl sm:text-2xl font-semibold tabular-nums tracking-tight truncate ${accentClass}`}>
      {value}
    </div>
    {detail && <div className="mt-1 text-xs text-[var(--pe-text-muted)] tabular-nums line-clamp-1">{detail}</div>}
  </div>
);

export const EmptyBlock: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="border border-dashed border-[var(--pe-border-strong)] rounded-xl p-6 sm:p-8 text-center bg-[var(--pe-inset)]/70">
    <p className="font-display text-sm font-semibold text-[var(--pe-text)]">{title}</p>
    <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-1 max-w-md mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2E2E2B] dark:bg-[#F4F4F5] dark:text-[#111113] dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors whitespace-nowrap"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ProgressBar: React.FC<{
  percent: number;
  colorHex?: string;
}> = ({ percent, colorHex = 'var(--pe-accent-teal)' }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="w-full h-1.5 bg-[var(--pe-track)] rounded-full overflow-hidden">
      <div
        className="w-full h-full rounded-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
        style={{
          transform: `scaleX(${clamped / 100})`,
          backgroundColor: colorHex,
        }}
      />
    </div>
  );
};

export const MetricRing: React.FC<{
  percent: number;
  size?: number;
  strokeWidth?: number;
  colorVar?: string;
}> = ({
  percent,
  size = 28,
  strokeWidth = 3,
  colorVar = 'var(--pe-accent-teal)',
}) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90 shrink-0"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--pe-track)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={colorVar}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      />
    </svg>
  );
};

export const EducationalNote: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => (
  <p className="text-xs text-[var(--pe-text-muted)] leading-relaxed">
    {children}
  </p>
);
