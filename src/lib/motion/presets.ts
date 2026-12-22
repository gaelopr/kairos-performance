import type { Transition, Variants } from 'motion/react';

/**
 * Custom cubic-bezier curves (never generic `linear` or `ease`).
 * Prioritizes crisp entrances, fast exits, and organic breathing loops.
 */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_FAST = [0.4, 0, 1, 1] as const;
export const EASE_IN_OUT_WEIGHTED = [0.45, 0, 0.15, 1] as const;
export const EASE_ORGANIC_BREATHE = [0.37, 0, 0.63, 1] as const;
export const EASE_ORBITAL_DRIFT = [0.42, 0.04, 0.58, 0.96] as const;

export const DURATION = {
  micro: 0.16,
  fast: 0.22,
  panel: 0.36,
  scene: 0.54,
} as const;

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 34,
  mass: 0.78,
};

export const SPRING_LAYOUT: Transition = {
  type: 'spring',
  stiffness: 360,
  damping: 30,
  mass: 0.85,
};

export const SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 24,
  mass: 0.7,
};

/**
 * Computes deterministic stagger delay (30-80ms cadence), capped so long lists remain crisp.
 */
export function staggerDelay(index: number, stepSeconds = 0.045, maxItems = 7): number {
  const safeIndex = Math.max(0, Math.min(index, maxItems));
  return Math.round(safeIndex * stepSeconds * 1000) / 1000;
}

export function createFadeSlideVariants(options?: {
  yOffset?: number;
  reducedMotion?: boolean;
  enterDuration?: number;
  exitDuration?: number;
}): Variants {
  const yOffset = options?.yOffset ?? 10;
  const reducedMotion = Boolean(options?.reducedMotion);
  const enterDuration = options?.enterDuration ?? DURATION.panel;
  const exitDuration = options?.exitDuration ?? DURATION.micro;

  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.08 } },
      exit: { opacity: 0, transition: { duration: 0.06 } },
    };
  }

  return {
    initial: { opacity: 0, y: yOffset },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: enterDuration, ease: EASE_OUT_EXPO },
    },
    exit: {
      opacity: 0,
      y: Math.round(-yOffset * 0.5),
      transition: { duration: exitDuration, ease: EASE_IN_FAST },
    },
  };
}

export function createPopoverVariants(reducedMotion = false): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.08 } },
      exit: { opacity: 0, transition: { duration: 0.06 } },
    };
  }

  return {
    initial: { opacity: 0, y: -6, scale: 0.965 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: DURATION.fast, ease: EASE_OUT_EXPO },
    },
    exit: {
      opacity: 0,
      y: -4,
      scale: 0.975,
      transition: { duration: 0.13, ease: EASE_IN_FAST },
    },
  };
}

export function createSheetVariants(reducedMotion = false): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: { duration: 0.08 } },
      exit: { opacity: 0, transition: { duration: 0.06 } },
    };
  }

  return {
    initial: { opacity: 0, y: 24, scale: 0.98 },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: SPRING_SHEET,
    },
    exit: {
      opacity: 0,
      y: 16,
      scale: 0.985,
      transition: { duration: DURATION.micro, ease: EASE_IN_FAST },
    },
  };
}
