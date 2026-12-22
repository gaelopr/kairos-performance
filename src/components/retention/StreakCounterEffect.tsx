import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion } from 'motion/react';
import { Flame } from 'lucide-react';
import { EASE_ORGANIC_BREATHE, EASE_OUT_EXPO } from '../../lib/motion/presets.ts';

interface EmberParticleSpec {
  id: number;
  startX: number;
  startY: number;
  driftX: number;
  riseY: number;
  size: number;
  duration: number;
  delay: number;
  coreColor: string;
  glowColor: string;
}

interface BurstSparkSpec {
  id: number;
  dx: number;
  dy: number;
  size: number;
  delay: number;
  color: string;
}

const AMBIENT_EMBERS: EmberParticleSpec[] = [
  {
    id: 0,
    startX: 4,
    startY: 10,
    driftX: -5,
    riseY: -18,
    size: 3,
    duration: 2.1,
    delay: 0,
    coreColor: '#FEF3C7',
    glowColor: 'rgba(245, 158, 11, 0.85)',
  },
  {
    id: 1,
    startX: 12,
    startY: 6,
    driftX: 6,
    riseY: -22,
    size: 2.5,
    duration: 2.4,
    delay: 0.35,
    coreColor: '#FDE68A',
    glowColor: 'rgba(251, 146, 60, 0.8)',
  },
  {
    id: 2,
    startX: 24,
    startY: 12,
    driftX: -4,
    riseY: -19,
    size: 2.5,
    duration: 2.25,
    delay: 0.7,
    coreColor: '#FFFBEB',
    glowColor: 'rgba(251, 191, 36, 0.82)',
  },
  {
    id: 3,
    startX: 34,
    startY: 8,
    driftX: 5,
    riseY: -20,
    size: 3,
    duration: 2.55,
    delay: 1.05,
    coreColor: '#FEF08A',
    glowColor: 'rgba(245, 158, 11, 0.78)',
  },
  {
    id: 4,
    startX: 8,
    startY: 14,
    driftX: 4,
    riseY: -17,
    size: 2,
    duration: 1.95,
    delay: 1.4,
    coreColor: '#FDBA74',
    glowColor: 'rgba(249, 115, 22, 0.75)',
  },
  {
    id: 5,
    startX: 20,
    startY: 4,
    driftX: -6,
    riseY: -21,
    size: 2.5,
    duration: 2.35,
    delay: 1.75,
    coreColor: '#FEF9C3',
    glowColor: 'rgba(250, 204, 21, 0.82)',
  },
  {
    id: 6,
    startX: 42,
    startY: 11,
    driftX: 6,
    riseY: -18,
    size: 2.5,
    duration: 2.15,
    delay: 0.55,
    coreColor: '#FDE68A',
    glowColor: 'rgba(245, 158, 11, 0.8)',
  },
  {
    id: 7,
    startX: 2,
    startY: 13,
    driftX: -7,
    riseY: -16,
    size: 2,
    duration: 2.05,
    delay: 1.2,
    coreColor: '#FFFBEB',
    glowColor: 'rgba(251, 146, 60, 0.75)',
  },
  {
    id: 8,
    startX: 30,
    startY: 13,
    driftX: 4,
    riseY: -23,
    size: 3,
    duration: 2.5,
    delay: 0.2,
    coreColor: '#FEF08A',
    glowColor: 'rgba(251, 191, 36, 0.86)',
  },
  {
    id: 9,
    startX: 16,
    startY: 13,
    driftX: 3,
    riseY: -20,
    size: 2,
    duration: 2.2,
    delay: 0.9,
    coreColor: '#FED7AA',
    glowColor: 'rgba(249, 115, 22, 0.78)',
  },
];

const BURST_SPARKS: BurstSparkSpec[] = [
  { id: 0, dx: -16, dy: -15, size: 3.5, delay: 0, color: '#FEF08A' },
  { id: 1, dx: -6, dy: -21, size: 3, delay: 0.03, color: '#FDE68A' },
  { id: 2, dx: 9, dy: -22, size: 3.5, delay: 0.05, color: '#FFFBEB' },
  { id: 3, dx: 22, dy: -16, size: 3, delay: 0.02, color: '#FBBF24' },
  { id: 4, dx: 26, dy: -4, size: 2.5, delay: 0.06, color: '#FB923C' },
  { id: 5, dx: -14, dy: 7, size: 2.5, delay: 0.04, color: '#FDBA74' },
  { id: 6, dx: 18, dy: 9, size: 2.5, delay: 0.07, color: '#FEF3C7' },
];

export function useCountUpNumber(target: number, reducedMotion: boolean): {
  displayValue: number;
  isCounting: boolean;
  settleKey: number;
} {
  const safeTarget = Math.max(0, Math.round(target));
  const [displayValue, setDisplayValue] = useState<number>(() => (reducedMotion ? safeTarget : 0));
  const [isCounting, setIsCounting] = useState(false);
  const [settleKey, setSettleKey] = useState(0);
  const latestRenderedRef = useRef<number>(reducedMotion ? safeTarget : 0);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      latestRenderedRef.current = safeTarget;
      setDisplayValue(safeTarget);
      setIsCounting(false);
      return;
    }

    const fromValue = hasMountedRef.current ? latestRenderedRef.current : 0;
    hasMountedRef.current = true;

    if (fromValue === safeTarget) {
      setDisplayValue(safeTarget);
      setIsCounting(false);
      return;
    }

    const delta = Math.abs(safeTarget - fromValue);
    const duration = Math.min(1.05, Math.max(0.42, 0.34 + delta * 0.026));
    setIsCounting(true);

    const controls = animate(fromValue, safeTarget, {
      duration,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => {
        const rounded = Math.round(latest);
        if (rounded !== latestRenderedRef.current) {
          latestRenderedRef.current = rounded;
          setDisplayValue(rounded);
        }
      },
      onComplete: () => {
        latestRenderedRef.current = safeTarget;
        setDisplayValue(safeTarget);
        setIsCounting(false);
        if (safeTarget > 0) {
          setSettleKey((prev) => prev + 1);
        }
      },
    });

    return () => {
      controls.stop();
    };
  }, [safeTarget, reducedMotion]);

  return { displayValue, isCounting, settleKey };
}

interface StreakCounterEffectProps {
  value: number;
  lockedToday?: boolean;
  reducedMotion: boolean;
  pulseKey?: number;
}

export const StreakCounterEffect: React.FC<StreakCounterEffectProps> = ({
  value,
  lockedToday = false,
  reducedMotion,
  pulseKey = 0,
}) => {
  const { displayValue, settleKey } = useCountUpNumber(value, reducedMotion);
  const [burstId, setBurstId] = useState(0);
  const prevValueRef = useRef(value);
  const prevPulseKeyRef = useRef(pulseKey);

  const isActive = lockedToday || value > 0;

  useEffect(() => {
    if (reducedMotion || !isActive) {
      prevValueRef.current = value;
      prevPulseKeyRef.current = pulseKey;
      return;
    }

    if (settleKey > 0) {
      setBurstId((prev) => prev + 1);
    } else if (value > prevValueRef.current || pulseKey > prevPulseKeyRef.current) {
      setBurstId((prev) => prev + 1);
    }

    prevValueRef.current = value;
    prevPulseKeyRef.current = pulseKey;
  }, [settleKey, value, pulseKey, reducedMotion, isActive]);

  const activeParticles = useMemo(() => {
    if (!isActive || reducedMotion) return [];
    const count = value >= 30 ? 10 : value >= 7 ? 8 : 6;
    return AMBIENT_EMBERS.slice(0, count);
  }, [isActive, reducedMotion, value]);

  return (
    <span className="relative inline-flex items-center gap-1.5 font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums isolate">
      {/* Soft warm radial ember aura */}
      {isActive && !reducedMotion && (
        <motion.span
          aria-hidden="true"
          animate={{
            opacity: [0.38, 0.72, 0.38],
            scale: [0.94, 1.12, 0.94],
          }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            ease: EASE_ORGANIC_BREATHE,
          }}
          className="pointer-events-none absolute -inset-x-2.5 -inset-y-1.5 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at 36% 52%, rgba(251, 191, 36, 0.34) 0%, rgba(249, 115, 22, 0.16) 46%, rgba(249, 115, 22, 0) 76%)',
          }}
        />
      )}

      {/* Continuous glowing rising ember particles */}
      {activeParticles.length > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-2 -inset-y-3 -z-10 overflow-visible"
        >
          {activeParticles.map((particle) => (
            <motion.span
              key={particle.id}
              initial={{ opacity: 0, x: particle.startX, y: particle.startY, scale: 0.3 }}
              animate={{
                opacity: [0, 0.95, 0.75, 0],
                x: [particle.startX, particle.startX + particle.driftX * 0.55, particle.startX + particle.driftX],
                y: [particle.startY, particle.startY + particle.riseY * 0.55, particle.startY + particle.riseY],
                scale: [0.35, 1.15, 0.75, 0.2],
              }}
              transition={{
                duration: particle.duration,
                delay: particle.delay,
                repeat: Infinity,
                ease: EASE_OUT_EXPO,
              }}
              className="absolute top-2 left-0 rounded-full will-change-transform"
              style={{
                width: particle.size,
                height: particle.size,
                backgroundColor: particle.coreColor,
                boxShadow: `0 0 7px 1.5px ${particle.glowColor}`,
              }}
            />
          ))}
        </span>
      )}

      {/* One-shot milestone / count-up completion burst sparks */}
      {isActive && !reducedMotion && burstId > 0 && (
        <span
          key={burstId}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-visible"
        >
          <motion.span
            initial={{ opacity: 0.75, scale: 0.6 }}
            animate={{ opacity: 0, scale: 1.75 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className="absolute -inset-2 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 35% 50%, rgba(253, 224, 71, 0.52) 0%, rgba(245, 158, 11, 0.2) 45%, rgba(245, 158, 11, 0) 75%)',
            }}
          />
          {BURST_SPARKS.map((spark) => (
            <motion.span
              key={spark.id}
              initial={{ opacity: 0.95, x: 8, y: 8, scale: 0.5 }}
              animate={{
                opacity: [0.95, 0.85, 0],
                x: 8 + spark.dx,
                y: 8 + spark.dy,
                scale: [0.5, 1.25, 0.15],
              }}
              transition={{
                duration: 0.72,
                delay: spark.delay,
                ease: EASE_OUT_EXPO,
              }}
              className="absolute top-0 left-0 rounded-full will-change-transform"
              style={{
                width: spark.size,
                height: spark.size,
                backgroundColor: spark.color,
                boxShadow: '0 0 8px 2px rgba(251, 191, 36, 0.85)',
              }}
            />
          ))}
        </span>
      )}

      {/* Luminous Flame Icon */}
      <motion.span
        aria-hidden="true"
        animate={
          isActive && !reducedMotion
            ? {
                scale: [1, 1.09, 0.98, 1.06, 1],
                rotate: [-2, 2.5, -1.5, 2, -2],
              }
            : undefined
        }
        transition={{
          duration: 2.4,
          repeat: Infinity,
          ease: EASE_ORGANIC_BREATHE,
        }}
        className="inline-flex items-center justify-center shrink-0 will-change-transform"
        style={
          isActive
            ? { filter: 'drop-shadow(0 0 6px rgba(245, 158, 11, 0.55))' }
            : undefined
        }
      >
        <Flame
          className={`w-4 h-4 ${
            isActive
              ? 'text-amber-500 dark:text-amber-400 fill-amber-400/25'
              : 'text-gray-soft'
          }`}
        />
      </motion.span>

      {/* Smoothly Counted Streak Digits */}
      <motion.span
        key={settleKey}
        initial={settleKey > 0 && !reducedMotion ? { scale: 1.14 } : false}
        animate={{ scale: 1 }}
        transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
        className="inline-block will-change-transform"
      >
        {displayValue}
      </motion.span>
    </span>
  );
};
