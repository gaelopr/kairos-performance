import React, { useId } from 'react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';

interface CalorieRingProps {
  consumed: number;
  target: number;
  size?: number;
  strokeWidth?: number;
}

export const CalorieRing: React.FC<CalorieRingProps> = ({
  consumed,
  target,
  size = 148,
  strokeWidth = 11,
}) => {
  const { t } = useAppPreferences();
  const cr = t.physicalSuite.calorieRing;
  const uid = useId().replace(/:/g, '');
  const tealGradId = `cr-teal-${uid}`;
  const amberGradId = `cr-amber-${uid}`;
  const safeTarget = Math.max(1, target);
  const ratio = Math.min(1, Math.max(0, consumed / safeTarget));
  const remaining = target - consumed;
  const isOver = remaining < 0;

  const radius = (size - strokeWidth) / 2;
  const innerGuideRadius = Math.max(8, radius - strokeWidth / 2 - 3);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${cr.consumedOfPrefix ? `${cr.consumedOfPrefix} ` : ''}${consumed} ${cr.ofWord} ${target} ${cr.kcalConsumedSuffix}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={tealGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0D7A5F" />
            <stop offset="55%" stopColor="#149B76" />
            <stop offset="100%" stopColor="#2CC295" />
          </linearGradient>
          <linearGradient id={amberGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={innerGuideRadius}
          fill="none"
          stroke="var(--pe-border)"
          strokeOpacity="0.45"
          strokeWidth={1}
        />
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
          stroke={`url(#${isOver ? amberGradId : tealGradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 480ms var(--pe-ease-out)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span
          className={`font-display text-2xl font-bold tabular-nums leading-none ${
            isOver ? 'text-[#B45309] dark:text-[#FBBF24]' : 'text-[var(--pe-text)]'
          }`}
        >
          {Math.abs(Math.round(remaining))}
        </span>
        <span className="mt-1 text-[11px] font-medium text-[var(--pe-text-muted)]">
          {isOver ? cr.kcalOver : cr.kcalLeft}
        </span>
      </div>
    </div>
  );
};
