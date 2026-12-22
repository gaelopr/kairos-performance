import React, { useId } from 'react';
import { motion } from 'motion/react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useOptionalAuth } from '../../contexts/AuthContext.tsx';
import { normalizeKairoShopState } from '../../lib/gamification/kairoShop.ts';
import {
  EASE_ORBITAL_DRIFT,
  EASE_ORGANIC_BREATHE,
  EASE_OUT_EXPO,
} from '../../lib/motion/presets.ts';
import type { KairoAuraId, KairoHatId, KairoSkinId } from '../../types/domain.ts';

export type KairoMood =
  | 'happy'
  | 'fire'
  | 'shield'
  | 'crown'
  | 'chest'
  | 'focus'
  | 'sleepy'
  | 'excited';

export type KairoReactionKind = 'celebrate' | 'tap' | 'streak' | 'focus' | 'xp';

interface KairoMascotProps {
  mood?: KairoMood;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animate?: boolean;
  reaction?: KairoReactionKind | null;
  reactionKey?: number;
  skinId?: KairoSkinId;
  hatId?: KairoHatId;
  auraId?: KairoAuraId;
}

interface MoodPalette {
  rim: string;
  backdropTop: string;
  backdropBottom: string;
  darkBackdropTop: string;
  darkBackdropBottom: string;
  halo: string;
  plumageTop: string;
  plumageMid: string;
  plumageBottom: string;
  wingTop: string;
  wingBottom: string;
  wingEdge: string;
  bellyTop: string;
  bellyBottom: string;
  chevron: string;
  cheek: string;
  beakTop: string;
  beakBottom: string;
  eye: string;
}

const MOOD_PALETTES: Record<KairoMood, MoodPalette> = {
  happy: {
    rim: 'rgba(13, 122, 95, 0.34)',
    backdropTop: '#EBF8F3',
    backdropBottom: '#D2EFE4',
    darkBackdropTop: '#122620',
    darkBackdropBottom: '#0B1814',
    halo: 'rgba(44, 194, 149, 0.22)',
    plumageTop: '#169674',
    plumageMid: '#0E765A',
    plumageBottom: '#084D3B',
    wingTop: '#0F7A5E',
    wingBottom: '#074434',
    wingEdge: '#6EE7B7',
    bellyTop: '#FDFCF9',
    bellyBottom: '#ECE9E0',
    chevron: '#0D7A5F',
    cheek: '#F48B94',
    beakTop: '#FBBF24',
    beakBottom: '#D97706',
    eye: '#151921',
  },
  fire: {
    rim: 'rgba(217, 119, 6, 0.38)',
    backdropTop: '#FFF6E8',
    backdropBottom: '#FDE4C4',
    darkBackdropTop: '#2B1B12',
    darkBackdropBottom: '#1A110C',
    halo: 'rgba(245, 158, 11, 0.26)',
    plumageTop: '#EA6B1D',
    plumageMid: '#C24A0E',
    plumageBottom: '#7C2D12',
    wingTop: '#C84E10',
    wingBottom: '#75290F',
    wingEdge: '#FCD34D',
    bellyTop: '#FFFDF9',
    bellyBottom: '#F4EAE0',
    chevron: '#C24A0E',
    cheek: '#FB7185',
    beakTop: '#FDE047',
    beakBottom: '#CA8A04',
    eye: '#151921',
  },
  shield: {
    rim: 'rgba(2, 132, 199, 0.36)',
    backdropTop: '#ECF7FF',
    backdropBottom: '#D1ECFE',
    darkBackdropTop: '#102232',
    darkBackdropBottom: '#0B1722',
    halo: 'rgba(56, 189, 248, 0.24)',
    plumageTop: '#148CCF',
    plumageMid: '#0A67A0',
    plumageBottom: '#083F66',
    wingTop: '#0D6FA8',
    wingBottom: '#07385C',
    wingEdge: '#7DD3FC',
    bellyTop: '#FCFEFF',
    bellyBottom: '#E6EFF6',
    chevron: '#0284C7',
    cheek: '#F48B94',
    beakTop: '#FBBF24',
    beakBottom: '#D97706',
    eye: '#111827',
  },
  crown: {
    rim: 'rgba(180, 83, 9, 0.4)',
    backdropTop: '#FFF9E6',
    backdropBottom: '#FBE8B6',
    darkBackdropTop: '#261F10',
    darkBackdropBottom: '#1A150B',
    halo: 'rgba(251, 191, 36, 0.28)',
    plumageTop: '#1D8468',
    plumageMid: '#105E4A',
    plumageBottom: '#093D30',
    wingTop: '#146A53',
    wingBottom: '#08382C',
    wingEdge: '#FDE68A',
    bellyTop: '#FFFEFA',
    bellyBottom: '#F2EDE1',
    chevron: '#B45309',
    cheek: '#F48B94',
    beakTop: '#FCD34D',
    beakBottom: '#B45309',
    eye: '#151921',
  },
  chest: {
    rim: 'rgba(13, 122, 95, 0.38)',
    backdropTop: '#F2FBF6',
    backdropBottom: '#FCECC8',
    darkBackdropTop: '#162821',
    darkBackdropBottom: '#121D18',
    halo: 'rgba(245, 158, 11, 0.26)',
    plumageTop: '#159371',
    plumageMid: '#0C6A51',
    plumageBottom: '#084736',
    wingTop: '#0F7459',
    wingBottom: '#073E30',
    wingEdge: '#FDE047',
    bellyTop: '#FFFEFA',
    bellyBottom: '#EFECE2',
    chevron: '#0D7A5F',
    cheek: '#F48B94',
    beakTop: '#FBBF24',
    beakBottom: '#D97706',
    eye: '#151921',
  },
  focus: {
    rim: 'rgba(37, 99, 235, 0.36)',
    backdropTop: '#EFF4FF',
    backdropBottom: '#D8E5FE',
    darkBackdropTop: '#131E36',
    darkBackdropBottom: '#0C1425',
    halo: 'rgba(96, 165, 250, 0.26)',
    plumageTop: '#2563EB',
    plumageMid: '#1D4ED8',
    plumageBottom: '#1E3A8A',
    wingTop: '#1E54CB',
    wingBottom: '#172E6E',
    wingEdge: '#93C5FD',
    bellyTop: '#F8FAFF',
    bellyBottom: '#E6ECF8',
    chevron: '#2563EB',
    cheek: '#93C5FD',
    beakTop: '#FBBF24',
    beakBottom: '#D97706',
    eye: '#0F172A',
  },
  sleepy: {
    rim: 'rgba(100, 116, 139, 0.34)',
    backdropTop: '#F1F3F8',
    backdropBottom: '#DFE4EE',
    darkBackdropTop: '#181B26',
    darkBackdropBottom: '#11131C',
    halo: 'rgba(148, 163, 184, 0.2)',
    plumageTop: '#475569',
    plumageMid: '#334155',
    plumageBottom: '#1E293B',
    wingTop: '#3E4C63',
    wingBottom: '#1A2436',
    wingEdge: '#CBD5E1',
    bellyTop: '#FAFBFD',
    bellyBottom: '#E6EAF2',
    chevron: '#475569',
    cheek: '#F29CA8',
    beakTop: '#FCD34D',
    beakBottom: '#D97706',
    eye: '#1E293B',
  },
  excited: {
    rim: 'rgba(20, 155, 118, 0.4)',
    backdropTop: '#ECFDF6',
    backdropBottom: '#FEF3C7',
    darkBackdropTop: '#152A22',
    darkBackdropBottom: '#1C1B12',
    halo: 'rgba(44, 194, 149, 0.28)',
    plumageTop: '#1AA67F',
    plumageMid: '#0E765A',
    plumageBottom: '#084D3B',
    wingTop: '#148A6A',
    wingBottom: '#074434',
    wingEdge: '#FDE047',
    bellyTop: '#FFFEFA',
    bellyBottom: '#EFECE2',
    chevron: '#0D7A5F',
    cheek: '#FB7185',
    beakTop: '#FDE047',
    beakBottom: '#D97706',
    eye: '#151921',
  },
};

const SKIN_OVERRIDES: Record<Exclude<KairoSkinId, 'classic_emerald'>, MoodPalette> = {
  forest_fern: {
    rim: 'rgba(21, 128, 61, 0.42)',
    backdropTop: '#ECFCCB',
    backdropBottom: '#BBF7D0',
    darkBackdropTop: '#132A18',
    darkBackdropBottom: '#0B1A0F',
    halo: 'rgba(132, 204, 22, 0.28)',
    plumageTop: '#22C55E',
    plumageMid: '#15803D',
    plumageBottom: '#14532D',
    wingTop: '#16A34A',
    wingBottom: '#0F3D22',
    wingEdge: '#BEF264',
    bellyTop: '#FCFDF7',
    bellyBottom: '#E7F5DC',
    chevron: '#15803D',
    cheek: '#FB923C',
    beakTop: '#FDE047',
    beakBottom: '#CA8A04',
    eye: '#0F1F14',
  },
  obsidian_gold: {
    rim: 'rgba(217, 119, 6, 0.45)',
    backdropTop: '#FAF6ED',
    backdropBottom: '#EFE4CE',
    darkBackdropTop: '#24221D',
    darkBackdropBottom: '#141310',
    halo: 'rgba(251, 191, 36, 0.26)',
    plumageTop: '#2C313E',
    plumageMid: '#1C2029',
    plumageBottom: '#0F1117',
    wingTop: '#242834',
    wingBottom: '#0B0D12',
    wingEdge: '#FBBF24',
    bellyTop: '#FFFDF7',
    bellyBottom: '#F1E8D6',
    chevron: '#B45309',
    cheek: '#F59E0B',
    beakTop: '#FDE047',
    beakBottom: '#B45309',
    eye: '#0B0E14',
  },
  arctic_frost: {
    rim: 'rgba(14, 165, 233, 0.42)',
    backdropTop: '#F0F9FF',
    backdropBottom: '#D6EFFD',
    darkBackdropTop: '#112233',
    darkBackdropBottom: '#0A1624',
    halo: 'rgba(125, 211, 252, 0.28)',
    plumageTop: '#38BDF8',
    plumageMid: '#0284C7',
    plumageBottom: '#075985',
    wingTop: '#0EA5E9',
    wingBottom: '#0C4A6E',
    wingEdge: '#E0F2FE',
    bellyTop: '#FFFFFF',
    bellyBottom: '#E6F2FA',
    chevron: '#0284C7',
    cheek: '#FDA4AF',
    beakTop: '#FCD34D',
    beakBottom: '#D97706',
    eye: '#0F172A',
  },
  solar_amber: {
    rim: 'rgba(234, 88, 12, 0.42)',
    backdropTop: '#FFF7ED',
    backdropBottom: '#FED7AA',
    darkBackdropTop: '#2E1A10',
    darkBackdropBottom: '#1B0E09',
    halo: 'rgba(251, 146, 60, 0.28)',
    plumageTop: '#F97316',
    plumageMid: '#C2410C',
    plumageBottom: '#7C2D12',
    wingTop: '#EA580C',
    wingBottom: '#6C2510',
    wingEdge: '#FDE047',
    bellyTop: '#FFFDF8',
    bellyBottom: '#FBE8D3',
    chevron: '#C2410C',
    cheek: '#FB7185',
    beakTop: '#FEF08A',
    beakBottom: '#D97706',
    eye: '#18181B',
  },
  sakura_dawn: {
    rim: 'rgba(219, 39, 119, 0.36)',
    backdropTop: '#FDF2F8',
    backdropBottom: '#FCE7F3',
    darkBackdropTop: '#2D1623',
    darkBackdropBottom: '#1C0E16',
    halo: 'rgba(244, 114, 182, 0.26)',
    plumageTop: '#EC4899',
    plumageMid: '#BE185D',
    plumageBottom: '#831843',
    wingTop: '#DB2777',
    wingBottom: '#70153A',
    wingEdge: '#FBCFE8',
    bellyTop: '#FFFDFD',
    bellyBottom: '#FCECF3',
    chevron: '#BE185D',
    cheek: '#FB7185',
    beakTop: '#FCD34D',
    beakBottom: '#D97706',
    eye: '#1F1720',
  },
  tropical_macaw: {
    rim: 'rgba(13, 148, 136, 0.44)',
    backdropTop: '#E6FFFA',
    backdropBottom: '#FEF3C7',
    darkBackdropTop: '#0F2929',
    darkBackdropBottom: '#1B1D12',
    halo: 'rgba(45, 212, 191, 0.3)',
    plumageTop: '#14B8A6',
    plumageMid: '#0D9488',
    plumageBottom: '#115E59',
    wingTop: '#0284C7',
    wingBottom: '#0F4C81',
    wingEdge: '#FACC15',
    bellyTop: '#FFFDF5',
    bellyBottom: '#FEF0C7',
    chevron: '#0D9488',
    cheek: '#FB7185',
    beakTop: '#FDE047',
    beakBottom: '#EA580C',
    eye: '#111827',
  },
  celestial_indigo: {
    rim: 'rgba(99, 102, 241, 0.44)',
    backdropTop: '#EEF2FF',
    backdropBottom: '#E0E7FF',
    darkBackdropTop: '#191836',
    darkBackdropBottom: '#100F24',
    halo: 'rgba(129, 140, 248, 0.3)',
    plumageTop: '#6366F1',
    plumageMid: '#4338CA',
    plumageBottom: '#312E81',
    wingTop: '#4F46E5',
    wingBottom: '#262369',
    wingEdge: '#DDD6FE',
    bellyTop: '#FAF9FF',
    bellyBottom: '#E6E4F8',
    chevron: '#4338CA',
    cheek: '#F472B6',
    beakTop: '#FDE047',
    beakBottom: '#CA8A04',
    eye: '#0F1024',
  },
};

function getAmbientMotion(mood: KairoMood) {
  if (mood === 'fire' || mood === 'excited') {
    return {
      animate: {
        scaleX: [1, 1.022, 0.99, 1],
        scaleY: [1, 0.985, 1.02, 1],
        opacity: 1,
        y: [0, -2.0, 0],
        rotate: [-0.8, 0.8, -0.8],
      },
      transition: {
        opacity: { duration: 0.25 },
        scaleX: { duration: 2.6, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
        scaleY: { duration: 2.6, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
        y: { duration: 2.6, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
        rotate: { duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
      },
    };
  }
  if (mood === 'focus') {
    return {
      animate: { scaleX: [1, 1.012, 1], scaleY: [1, 0.992, 1], opacity: 1, y: [0, -1.0, 0] },
      transition: {
        opacity: { duration: 0.25 },
        scaleX: { duration: 3.8, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
        scaleY: { duration: 3.8, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
        y: { duration: 3.8, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
      },
    };
  }
  if (mood === 'sleepy') {
    return {
      animate: {
        scaleX: [1, 1.024, 1],
        scaleY: [1, 0.98, 1],
        opacity: 1,
        y: [0, -0.9, 0],
      },
      transition: {
        opacity: { duration: 0.25 },
        scaleX: { duration: 4.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
        scaleY: { duration: 4.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
        y: { duration: 4.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
      },
    };
  }
  return {
    animate: {
      scaleX: [1, 1.016, 1],
      scaleY: [1, 0.988, 1],
      opacity: 1,
      y: [0, -1.5, 0],
    },
    transition: {
      opacity: { duration: 0.25 },
      scaleX: { duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
      scaleY: { duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
      y: { duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE },
    },
  };
}

function getReactionMotion(reaction: KairoReactionKind | null | undefined) {
  if (reaction === 'celebrate' || reaction === 'streak') {
    return {
      animate: {
        y: [0, 3, -15, 2.5, -7.5, 0],
        scaleX: [1, 1.15, 0.85, 1.14, 0.94, 1],
        scaleY: [1, 0.84, 1.18, 0.88, 1.08, 1],
        rotate: [0, -7, 13, -10, 5, 0],
      },
      transition: { duration: 0.84, times: [0, 0.12, 0.38, 0.62, 0.82, 1], ease: [0.16, 1, 0.3, 1] as const },
    };
  }
  if (reaction === 'tap') {
    return {
      animate: {
        y: [0, 2.5, -11, 2, -4, 0],
        scaleX: [1, 1.13, 0.89, 1.11, 0.96, 1],
        scaleY: [1, 0.87, 1.15, 0.9, 1.05, 1],
        rotate: [0, -11, 10, -5, 2, 0],
      },
      transition: { duration: 0.68, times: [0, 0.14, 0.42, 0.68, 0.85, 1], ease: [0.16, 1, 0.3, 1] as const },
    };
  }
  if (reaction === 'xp') {
    return {
      animate: {
        y: [0, 1.5, -7.5, 1, -2.5, 0],
        scaleX: [1, 1.08, 0.92, 1.07, 1],
        scaleY: [1, 0.92, 1.11, 0.94, 1],
        rotate: [0, -5, 6, -2, 0],
      },
      transition: { duration: 0.54, ease: [0.16, 1, 0.3, 1] as const },
    };
  }
  if (reaction === 'focus') {
    return {
      animate: {
        y: [0, 2, -3.5, 0],
        scaleX: [1, 1.08, 0.95, 1.03, 1],
        scaleY: [1, 0.92, 1.07, 0.98, 1],
      },
      transition: { duration: 0.48, ease: [0.16, 1, 0.3, 1] as const },
    };
  }
  return null;
}

export const KairoMascot: React.FC<KairoMascotProps> = ({
  mood = 'happy',
  size = 'md',
  animate = true,
  reaction = null,
  reactionKey = 0,
  skinId,
  hatId,
  auraId,
}) => {
  const { accessibility, resolvedTheme } = useAppPreferences();
  const auth = useOptionalAuth();
  const equippedShop = normalizeKairoShopState(
    auth?.data?.preferences?.gamificationState?.kairoShop
  );

  const activeSkin: KairoSkinId = skinId ?? equippedShop.equippedSkin;
  const activeHat: KairoHatId = hatId ?? equippedShop.equippedHat;
  const activeAura: KairoAuraId = auraId ?? equippedShop.equippedAura;

  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldAnimate = animate && !accessibility.reducedMotion && !osReduced;

  const px = size === 'sm' ? 36 : size === 'lg' ? 64 : size === 'xl' ? 96 : 48;
  const p =
    activeSkin !== 'classic_emerald' ? SKIN_OVERRIDES[activeSkin] : MOOD_PALETTES[mood];
  const isDark = resolvedTheme === 'dark';

  const medTop = isDark ? p.darkBackdropTop : p.backdropTop;
  const medBottom = isDark ? p.darkBackdropBottom : p.backdropBottom;
  const ringStroke = isDark ? 'rgba(255, 255, 255, 0.16)' : p.rim;

  const ambient = getAmbientMotion(mood);
  const reactionMotion = shouldAnimate && reactionKey > 0 ? getReactionMotion(reaction) : null;
  const hasOpenEyes = mood !== 'chest' && mood !== 'excited' && mood !== 'sleepy';
  const showDefaultAuraPulse =
    shouldAnimate &&
    activeAura === 'none' &&
    (mood === 'focus' || mood === 'fire' || mood === 'excited' || reactionKey > 0);
  const hasCustomHat = activeHat !== 'none';

  return (
    <motion.div
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      initial={shouldAnimate ? { scale: 0.88, opacity: 0.8 } : false}
      animate={shouldAnimate ? ambient.animate : { scale: 1, opacity: 1 }}
      transition={shouldAnimate ? ambient.transition : undefined}
      style={{ width: px, height: px }}
      aria-hidden="true"
    >
      <motion.div
        key={reactionKey}
        className="w-full h-full flex items-center justify-center"
        animate={reactionMotion ? reactionMotion.animate : undefined}
        transition={reactionMotion ? reactionMotion.transition : undefined}
      >
        <svg viewBox="0 0 80 80" width={px} height={px} fill="none">
          <defs>
            <radialGradient id={`halo_${uid}`} cx="50%" cy="48%" r="50%">
              <stop offset="45%" stopColor={p.halo} />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>

            <linearGradient
              id={`medallion_${uid}`}
              x1="18"
              y1="10"
              x2="62"
              y2="70"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={medTop} />
              <stop offset="100%" stopColor={medBottom} />
            </linearGradient>

            <linearGradient
              id={`bodyGrad_${uid}`}
              x1="40"
              y1="14"
              x2="40"
              y2="68"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={p.plumageTop} />
              <stop offset="52%" stopColor={p.plumageMid} />
              <stop offset="100%" stopColor={p.plumageBottom} />
            </linearGradient>

            <linearGradient
              id={`wingGrad_${uid}`}
              x1="20"
              y1="36"
              x2="26"
              y2="64"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={p.wingTop} />
              <stop offset="100%" stopColor={p.wingBottom} />
            </linearGradient>

            <linearGradient
              id={`bellyGrad_${uid}`}
              x1="40"
              y1="24"
              x2="40"
              y2="65"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={p.bellyTop} />
              <stop offset="100%" stopColor={p.bellyBottom} />
            </linearGradient>

            <linearGradient
              id={`beakGrad_${uid}`}
              x1="40"
              y1="40"
              x2="40"
              y2="48"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={p.beakTop} />
              <stop offset="100%" stopColor={p.beakBottom} />
            </linearGradient>

            <linearGradient
              id={`glossArc_${uid}`}
              x1="40"
              y1="10"
              x2="40"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? '0.16' : '0.68'} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <linearGradient id={`auroraGrad_${uid}`} x1="8" y1="8" x2="72" y2="72" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2CC295" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#A78BFA" />
            </linearGradient>

            <clipPath id={`medClip_${uid}`}>
              <circle cx="40" cy="41" r="31.2" />
            </clipPath>
          </defs>

          {/* Soft Ambient Aura */}
          <circle cx="40" cy="40" r="39" fill={`url(#halo_${uid})`} />

          {/* Equipped Animated Aura Effects (Behind Medallion) */}
          {activeAura === 'pulse_emerald' && (
            <g>
              <motion.circle
                cx="40"
                cy="41"
                r="33.5"
                stroke="#2CC295"
                strokeWidth="1.65"
                animate={shouldAnimate ? { scale: [0.96, 1.15], opacity: [0.78, 0] } : { opacity: 0.45 }}
                transition={shouldAnimate ? { duration: 2.0, repeat: Infinity, ease: EASE_OUT_EXPO } : undefined}
                style={{ transformOrigin: '40px 41px' }}
              />
              <motion.circle
                cx="40"
                cy="41"
                r="33.5"
                stroke="#6EE7B7"
                strokeWidth="1.15"
                animate={shouldAnimate ? { scale: [0.96, 1.15], opacity: [0.65, 0] } : { opacity: 0.25 }}
                transition={
                  shouldAnimate ? { duration: 2.0, delay: 1.0, repeat: Infinity, ease: EASE_OUT_EXPO } : undefined
                }
                style={{ transformOrigin: '40px 41px' }}
              />
            </g>
          )}

          {activeAura === 'firefly_glade' && (
            <g>
              <motion.circle
                cx="40"
                cy="41"
                r="34"
                stroke="#84CC16"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="2 7"
                animate={shouldAnimate ? { rotate: [0, 360] } : undefined}
                transition={shouldAnimate ? { duration: 24, repeat: Infinity, ease: EASE_ORBITAL_DRIFT } : undefined}
                style={{ transformOrigin: '40px 41px' }}
              />
              <motion.g
                animate={shouldAnimate ? { y: [-2.5, 2.5, -2.5], x: [-1.5, 1.5, -1.5], opacity: [0.35, 1, 0.35] } : undefined}
                transition={shouldAnimate ? { duration: 2.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              >
                <circle cx="10" cy="28" r="2.2" fill="#FEF08A" fillOpacity="0.45" />
                <circle cx="10" cy="28" r="1.2" fill="#FDE047" />
              </motion.g>
              <motion.g
                animate={shouldAnimate ? { y: [2.5, -2.5, 2.5], x: [1.5, -1.5, 1.5], opacity: [0.95, 0.3, 0.95] } : undefined}
                transition={shouldAnimate ? { duration: 2.9, delay: 0.6, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              >
                <circle cx="70" cy="29" r="2.4" fill="#BEF264" fillOpacity="0.42" />
                <circle cx="70" cy="29" r="1.3" fill="#A3E635" />
              </motion.g>
              <motion.g
                animate={shouldAnimate ? { y: [-2, 3, -2], opacity: [0.4, 1, 0.4] } : undefined}
                transition={shouldAnimate ? { duration: 2.1, delay: 1.1, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              >
                <circle cx="14" cy="60" r="2.1" fill="#FEF08A" fillOpacity="0.4" />
                <circle cx="14" cy="60" r="1.1" fill="#FACC15" />
              </motion.g>
              <motion.g
                animate={shouldAnimate ? { y: [2, -3, 2], opacity: [0.9, 0.25, 0.9] } : undefined}
                transition={shouldAnimate ? { duration: 2.7, delay: 0.3, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              >
                <circle cx="66" cy="58" r="2.2" fill="#86EFAC" fillOpacity="0.4" />
                <circle cx="66" cy="58" r="1.2" fill="#4ADE80" />
              </motion.g>
            </g>
          )}

          {activeAura === 'aurora_veil' && (
            <g>
              <motion.g
                animate={shouldAnimate ? { rotate: [0, 360] } : undefined}
                transition={shouldAnimate ? { duration: 9, repeat: Infinity, ease: EASE_ORBITAL_DRIFT } : undefined}
                style={{ transformOrigin: '40px 41px' }}
              >
                <circle
                  cx="40"
                  cy="41"
                  r="35"
                  stroke={`url(#auroraGrad_${uid})`}
                  strokeWidth="2.3"
                  strokeDasharray="34 12 18 12"
                  strokeLinecap="round"
                  opacity="0.88"
                />
              </motion.g>
              <motion.g
                animate={shouldAnimate ? { rotate: [360, 0] } : undefined}
                transition={shouldAnimate ? { duration: 14, repeat: Infinity, ease: EASE_ORBITAL_DRIFT } : undefined}
                style={{ transformOrigin: '40px 41px' }}
              >
                <circle
                  cx="40"
                  cy="41"
                  r="37"
                  stroke="#38BDF8"
                  strokeWidth="1"
                  strokeDasharray="12 18"
                  strokeLinecap="round"
                  opacity="0.52"
                />
              </motion.g>
            </g>
          )}

          {activeAura === 'petal_breeze' && (
            <motion.g
              animate={shouldAnimate ? { rotate: [0, 360] } : undefined}
              transition={shouldAnimate ? { duration: 13, repeat: Infinity, ease: EASE_ORBITAL_DRIFT } : undefined}
              style={{ transformOrigin: '40px 41px' }}
            >
              <ellipse cx="40" cy="5.5" rx="2.6" ry="1.4" transform="rotate(-24 40 5.5)" fill="#F9A8D4" />
              <ellipse cx="74.5" cy="41" rx="2.6" ry="1.4" transform="rotate(64 74.5 41)" fill="#4ADE80" />
              <ellipse cx="40" cy="76.5" rx="2.6" ry="1.4" transform="rotate(18 40 76.5)" fill="#F472B6" />
              <ellipse cx="5.5" cy="41" rx="2.6" ry="1.4" transform="rotate(-68 5.5 41)" fill="#86EFAC" />
              <ellipse cx="64" cy="17" rx="2" ry="1.1" transform="rotate(35 64 17)" fill="#FDE047" />
              <ellipse cx="16" cy="65" rx="2" ry="1.1" transform="rotate(-35 16 65)" fill="#FBCFE8" />
            </motion.g>
          )}

          {activeAura === 'flame_halo' && (
            <g>
              <motion.circle
                cx="40"
                cy="41"
                r="34.5"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeOpacity="0.72"
                animate={shouldAnimate ? { scale: [0.97, 1.07, 0.97], opacity: [0.5, 0.88, 0.5] } : undefined}
                transition={shouldAnimate ? { duration: 1.5, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
                style={{ transformOrigin: '40px 41px' }}
              />
              <motion.g
                animate={shouldAnimate ? { y: [2, -4.5, 2], opacity: [0.5, 1, 0.5] } : undefined}
                transition={shouldAnimate ? { duration: 1.8, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              >
                <circle cx="10.5" cy="29" r="1.8" fill="#FBBF24" />
                <circle cx="69.5" cy="31" r="1.7" fill="#F97316" />
                <circle cx="15.5" cy="57" r="1.35" fill="#FDE047" />
                <circle cx="64.5" cy="56" r="1.45" fill="#FB923C" />
              </motion.g>
            </g>
          )}

          {activeAura === 'cosmic_rings' && (
            <g>
              <motion.circle
                cx="40"
                cy="41"
                r="35.8"
                stroke="#818CF8"
                strokeWidth="1.35"
                strokeDasharray="4 5"
                animate={shouldAnimate ? { rotate: [0, 360] } : undefined}
                transition={shouldAnimate ? { duration: 14, repeat: Infinity, ease: EASE_ORBITAL_DRIFT } : undefined}
                style={{ transformOrigin: '40px 41px' }}
              />
              <motion.ellipse
                cx="40"
                cy="41"
                rx="37.2"
                ry="17"
                stroke="#FDE68A"
                strokeOpacity="0.68"
                strokeWidth="1.1"
                transform="rotate(-24 40 41)"
                animate={shouldAnimate ? { opacity: [0.4, 0.92, 0.4] } : undefined}
                transition={shouldAnimate ? { duration: 2.6, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              />
              <motion.ellipse
                cx="40"
                cy="41"
                rx="37.2"
                ry="14"
                stroke="#C4B5FD"
                strokeOpacity="0.5"
                strokeWidth="0.9"
                transform="rotate(24 40 41)"
                animate={shouldAnimate ? { opacity: [0.8, 0.3, 0.8] } : undefined}
                transition={shouldAnimate ? { duration: 2.6, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              />
            </g>
          )}

          {showDefaultAuraPulse && (
            <motion.circle
              cx="40"
              cy="41"
              r="33"
              stroke={p.wingEdge}
              strokeWidth="1.35"
              initial={reactionKey > 0 ? { scale: 0.94, opacity: 0.78 } : { scale: 0.98, opacity: 0.25 }}
              animate={
                reactionKey > 0 && reaction !== null
                  ? { scale: [0.95, 1.15], opacity: [0.78, 0] }
                  : { scale: [0.98, 1.07, 0.98], opacity: [0.25, 0.54, 0.25] }
              }
              transition={
                reactionKey > 0 && reaction !== null
                  ? { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
                  : { duration: 2.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }
              }
              style={{ transformOrigin: '40px 41px' }}
            />
          )}

          {/* Medallion Frame */}
          <circle
            cx="40"
            cy="41"
            r="31.5"
            fill={`url(#medallion_${uid})`}
            stroke={ringStroke}
            strokeWidth="1.25"
          />

          {/* Living Botanical Glade Scenery Clipped Inside Medallion */}
          <g clipPath={`url(#medClip_${uid})`}>
            {/* Distant Soft Mossy Hills */}
            <path
              d="M8 58C18 52 29 53 40 56C51 53 62 52 72 58V75H8Z"
              fill={p.plumageMid}
              fillOpacity={isDark ? '0.28' : '0.13'}
            />
            <path
              d="M8 62C20 57 31 59 42 61C53 58 63 57 72 62V75H8Z"
              fill={p.plumageBottom}
              fillOpacity={isDark ? '0.32' : '0.16'}
            />

            {/* Gentle Swaying Meadow Grass & Fern Blades */}
            <motion.g
              animate={shouldAnimate ? { rotate: [-3.2, 3.2, -3.2] } : undefined}
              transition={shouldAnimate ? { duration: 3.8, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              style={{ transformOrigin: '19px 69px' }}
            >
              <path
                d="M15.5 70C15 62 17 57 20 54.5C19 59 18.2 64.5 18.8 70Z"
                fill={p.plumageTop}
                fillOpacity={isDark ? '0.45' : '0.26'}
              />
              <path
                d="M20.5 70.5C20.5 64 22.5 59.5 25 57.5C23.5 61.5 22.8 66 23.2 70.5Z"
                fill={p.wingEdge}
                fillOpacity={isDark ? '0.35' : '0.28'}
              />
            </motion.g>

            <motion.g
              animate={shouldAnimate ? { rotate: [3.2, -3.2, 3.2] } : undefined}
              transition={shouldAnimate ? { duration: 4.2, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              style={{ transformOrigin: '61px 69px' }}
            >
              <path
                d="M64.5 70C65 62 63 57 60 54.5C61 59 61.8 64.5 61.2 70Z"
                fill={p.plumageTop}
                fillOpacity={isDark ? '0.45' : '0.26'}
              />
              <path
                d="M59.5 70.5C59.5 64 57.5 59.5 55 57.5C56.5 61.5 57.2 66 56.8 70.5Z"
                fill={p.wingEdge}
                fillOpacity={isDark ? '0.35' : '0.28'}
              />
            </motion.g>

            {/* Drifting Canopy Sunlit Pollen / Fireflies Inside Medallion */}
            {shouldAnimate && (
              <motion.g
                animate={{ y: [1.5, -2.5, 1.5], opacity: [0.35, 0.8, 0.35] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }}
              >
                <circle cx="17" cy="29" r="1.05" fill={p.wingEdge} />
                <circle cx="63" cy="27" r="1.15" fill="#FDE047" fillOpacity="0.8" />
                <circle cx="21" cy="48" r="0.85" fill="#FFFFFF" fillOpacity="0.7" />
              </motion.g>
            )}
          </g>

          <path
            d="M14.5 34C17.5 19.5 28 11.5 40 11.5C52 11.5 62.5 19.5 65.5 34C58 24.5 49.5 21 40 21C30.5 21 22 24.5 14.5 34Z"
            fill={`url(#glossArc_${uid})`}
          />

          {/* Soft Ground Contact Shadow (shrinks dynamically on leap) */}
          <motion.ellipse
            cx="40"
            cy="66.5"
            rx="15"
            ry="2.6"
            fill="#000000"
            fillOpacity={isDark ? '0.35' : '0.09'}
            animate={
              shouldAnimate && reactionKey > 0
                ? { scaleX: [1, 1.12, 0.62, 1.08, 0.8, 1], opacity: [0.85, 1, 0.42, 0.9, 0.62, 0.85] }
                : shouldAnimate
                  ? { scaleX: [1, 0.94, 1], opacity: [0.85, 0.68, 0.85] }
                  : undefined
            }
            transition={
              reactionKey > 0
                ? { duration: 0.72, ease: [0.16, 1, 0.3, 1] }
                : { duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }
            }
            style={{ transformOrigin: '40px 66.5px' }}
          />

          {/* Articulated Tail Plume Fan */}
          <motion.g
            animate={
              shouldAnimate && reactionKey > 0
                ? { rotate: [-16, 18, -14, 10, 0], scale: [1, 1.18, 0.94, 1.08, 1] }
                : shouldAnimate
                  ? { rotate: [-3, 3, -3] }
                  : undefined
            }
            transition={
              reactionKey > 0
                ? { duration: 0.72, ease: [0.16, 1, 0.3, 1] }
                : { duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }
            }
            style={{ transformOrigin: '40px 59px' }}
          >
            <path d="M34 61L30 69.5Q35 67 38 62.5Z" fill={p.wingBottom} />
            <path d="M40 61.5L40 70.5Q42.5 67 43 62Z" fill={p.plumageBottom} />
            <path d="M46 61L50 69.5Q45 67 42 62.5Z" fill={p.wingBottom} />
          </motion.g>

          {/* Soft Rounded Ear-Plume Silhouette + Organic Owl Body */}
          <path
            d="M21.5 28.5C20.2 21.8 23.2 15.8 26.8 14.8C29.4 14.1 32.8 17.8 35 20.8C38.2 19.9 41.8 19.9 45 20.8C47.2 17.8 50.6 14.1 53.2 14.8C56.8 15.8 59.8 21.8 58.5 28.5C61.2 35.5 60.8 49.5 56.2 57.2C52.6 63.2 46.8 65.5 40 65.5C33.2 65.5 27.4 63.2 23.8 57.2C19.2 49.5 18.8 35.5 21.5 28.5Z"
            fill={`url(#bodyGrad_${uid})`}
          />

          {/* Inner Ear Tufts Highlight */}
          <path
            d="M25 22.8C24.4 19.8 25.8 17.4 27.3 17.1C28.8 16.9 31 19 32.3 21.3"
            stroke={p.wingEdge}
            strokeOpacity="0.45"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M55 22.8C55.6 19.8 54.2 17.4 52.7 17.1C51.2 16.9 49 19 47.7 21.3"
            stroke={p.wingEdge}
            strokeOpacity="0.45"
            strokeWidth="1.35"
            strokeLinecap="round"
          />

          {/* Little Golden Talons / Feet (Tuck & kick on reaction jumps) */}
          <motion.g
            animate={
              shouldAnimate && reactionKey > 0
                ? { y: [0, 1.5, -3.5, 1.2, -1.5, 0], rotate: [0, -10, 10, -5, 0] }
                : undefined
            }
            transition={reactionKey > 0 ? { duration: 0.68, ease: [0.16, 1, 0.3, 1] } : undefined}
            style={{ transformOrigin: '33px 64px' }}
          >
            <path d="M31.5 63.6L30 66.8M33.3 63.8L33 67.1M35.1 63.6L36 66.6" stroke={p.beakBottom} strokeWidth="1.55" strokeLinecap="round" />
          </motion.g>
          <motion.g
            animate={
              shouldAnimate && reactionKey > 0
                ? { y: [0, 1.5, -3.5, 1.2, -1.5, 0], rotate: [0, 10, -10, 5, 0] }
                : undefined
            }
            transition={reactionKey > 0 ? { duration: 0.68, ease: [0.16, 1, 0.3, 1] } : undefined}
            style={{ transformOrigin: '47px 64px' }}
          >
            <path d="M44.9 63.6L44 66.6M46.7 63.8L47 67.1M48.5 63.6L50 66.8" stroke={p.beakBottom} strokeWidth="1.55" strokeLinecap="round" />
          </motion.g>

          {/* Articulated Flapping Sculpted Wings (calm idle rest, wide double wingbeat on reaction) */}
          <motion.g
            animate={
              shouldAnimate && reactionKey > 0
                ? { rotate: [0, 52, -12, 42, -6, 0], scaleX: [1, 1.2, 0.94, 1.15, 1] }
                : shouldAnimate && (mood === 'excited' || mood === 'fire')
                  ? { rotate: [0, 11, 0], scaleX: [1, 1.04, 1] }
                  : shouldAnimate
                    ? { rotate: [0, 3.5, 0], scaleX: [1, 1.015, 1] }
                    : { rotate: 0, scaleX: 1 }
            }
            transition={
              reactionKey > 0
                ? { duration: 0.72, ease: [0.16, 1, 0.3, 1] }
                : { duration: mood === 'excited' || mood === 'fire' ? 1.8 : 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }
            }
            style={{ transformOrigin: '22px 39px' }}
          >
            <path
              d="M20.2 36.2C16.8 42.5 17.4 52.5 23.5 58.2C25.2 59.8 27.2 58.5 26.6 55.2C25.5 49.2 24.4 42.2 20.2 36.2Z"
              fill={`url(#wingGrad_${uid})`}
            />
            <path
              d="M19.8 39.2C18.2 44.5 19.2 51.8 23.6 56.4"
              stroke={p.wingEdge}
              strokeOpacity="0.6"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </motion.g>

          <motion.g
            animate={
              shouldAnimate && reactionKey > 0
                ? { rotate: [0, -52, 12, -42, 6, 0], scaleX: [1, 1.2, 0.94, 1.15, 1] }
                : shouldAnimate && (mood === 'excited' || mood === 'fire')
                  ? { rotate: [0, -11, 0], scaleX: [1, 1.04, 1] }
                  : shouldAnimate
                    ? { rotate: [0, -3.5, 0], scaleX: [1, 1.015, 1] }
                    : { rotate: 0, scaleX: 1 }
            }
            transition={
              reactionKey > 0
                ? { duration: 0.72, ease: [0.16, 1, 0.3, 1] }
                : { duration: mood === 'excited' || mood === 'fire' ? 1.8 : 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }
            }
            style={{ transformOrigin: '58px 39px' }}
          >
            <path
              d="M59.8 36.2C63.2 42.5 62.6 52.5 56.5 58.2C54.8 59.8 52.8 58.5 53.4 55.2C54.5 49.2 55.6 42.2 59.8 36.2Z"
              fill={`url(#wingGrad_${uid})`}
            />
            <path
              d="M60.2 39.2C61.8 44.5 60.8 51.8 56.4 56.4"
              stroke={p.wingEdge}
              strokeOpacity="0.6"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </motion.g>

          {/* Soft Ivory-Cream Facial & Belly Mask */}
          <path
            d="M23.5 33.5C23.5 26.4 29.8 24.4 36.4 27.6C38.7 28.7 41.3 28.7 43.6 27.6C50.2 24.4 56.5 26.4 56.5 33.5C56.5 40.2 54.4 44.8 52.8 48.2C53.6 56.5 48.2 63.2 40 63.2C31.8 63.2 26.4 56.5 27.2 48.2C25.6 44.8 23.5 40.2 23.5 33.5Z"
            fill={`url(#bellyGrad_${uid})`}
          />

          {/* Subtle Cheek Blush */}
          <ellipse
            cx="27.2"
            cy="43.5"
            rx="3.2"
            ry="1.8"
            fill={p.cheek}
            fillOpacity={mood === 'excited' || mood === 'chest' ? '0.6' : '0.42'}
          />
          <ellipse
            cx="52.8"
            cy="43.5"
            rx="3.2"
            ry="1.8"
            fill={p.cheek}
            fillOpacity={mood === 'excited' || mood === 'chest' ? '0.6' : '0.42'}
          />

          {/* Delicate Belly Feather Chevrons */}
          <path
            d="M32.4 53.5Q36 56.2 40 53.5Q44 56.2 47.6 53.5"
            stroke={p.chevron}
            strokeOpacity="0.32"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <path
            d="M35.8 57.6Q40 59.8 44.2 57.6"
            stroke={p.chevron}
            strokeOpacity="0.42"
            strokeWidth="1.65"
            strokeLinecap="round"
          />

          {/* Articulated Head Expression Group (Brows, Eyes, Chirping Beak) */}
          <motion.g
            animate={
              shouldAnimate && reactionKey > 0
                ? { y: [0, 1.2, -2.8, 0.6, -1.2, 0], rotate: [0, -5, 6, -3, 0] }
                : undefined
            }
            transition={reactionKey > 0 ? { duration: 0.68, ease: [0.16, 1, 0.3, 1] } : undefined}
            style={{ transformOrigin: '40px 41px' }}
          >
            {/* Expressive Mood Brows */}
            {mood === 'focus' && (
              <g stroke={p.plumageBottom} strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round">
                <path d="M27.6 31.8L35.2 33" />
                <path d="M52.4 31.8L44.8 33" />
              </g>
            )}
            {mood === 'fire' && (
              <g stroke={p.plumageBottom} strokeOpacity="0.58" strokeWidth="1.45" strokeLinecap="round">
                <path d="M27.6 32.1Q31.6 29.8 35.2 31.7" />
                <path d="M44.8 31.7Q48.4 29.8 52.4 32.1" />
              </g>
            )}

            {/* Expressive Studio Eyes (Happy squint wink on reaction, natural periodic blink in idle) */}
            {mood === 'chest' || mood === 'excited' ? (
              <motion.g
                animate={shouldAnimate && reactionKey > 0 ? { scaleY: [1, 1.25, 0.9, 1.1, 1] } : undefined}
                transition={reactionKey > 0 ? { duration: 0.52, ease: [0.16, 1, 0.3, 1] } : undefined}
                style={{ transformOrigin: '40px 36.5px' }}
              >
                <path d="M27.6 38.4Q31.6 33.2 35.6 38.4" stroke={p.eye} strokeWidth="2.65" strokeLinecap="round" />
                <path d="M44.4 38.4Q48.4 33.2 52.4 38.4" stroke={p.eye} strokeWidth="2.65" strokeLinecap="round" />
              </motion.g>
            ) : mood === 'sleepy' ? (
              <>
                <path d="M27.6 37.6Q31.6 40.6 35.6 37.6" stroke={p.eye} strokeWidth="2.35" strokeLinecap="round" />
                <path d="M44.4 37.6Q48.4 40.6 52.4 37.6" stroke={p.eye} strokeWidth="2.35" strokeLinecap="round" />
              </>
            ) : (
              <motion.g
                animate={
                  shouldAnimate && reactionKey > 0
                    ? { scaleY: [1, 0.14, 1.12, 0.16, 1] }
                    : shouldAnimate && hasOpenEyes
                      ? { scaleY: [1, 1, 1, 0.08, 1] }
                      : { scaleY: 1 }
                }
                transition={
                  reactionKey > 0
                    ? { duration: 0.62, times: [0, 0.2, 0.48, 0.72, 1], ease: [0.16, 1, 0.3, 1] }
                    : shouldAnimate && hasOpenEyes
                      ? {
                          duration: 5.0,
                          times: [0, 0.92, 0.95, 0.975, 1],
                          repeat: Infinity,
                          ease: EASE_ORGANIC_BREATHE,
                        }
                      : undefined
                }
                style={{ transformOrigin: '40px 37.4px' }}
              >
                <circle cx="31.6" cy="37.4" r="4.35" fill={p.eye} />
                <circle cx="33.1" cy="35.6" r="1.55" fill="#FFFFFF" />
                <circle
                  cx="30.2"
                  cy="39.0"
                  r={mood === 'crown' ? '0.9' : '0.7'}
                  fill={mood === 'crown' ? '#FEF08A' : '#FFFFFF'}
                  fillOpacity="0.88"
                />
                <circle cx="48.4" cy="37.4" r="4.35" fill={p.eye} />
                <circle cx="49.9" cy="35.6" r="1.55" fill="#FFFFFF" />
                <circle
                  cx="47.0"
                  cy="39.0"
                  r={mood === 'crown' ? '0.9' : '0.7'}
                  fill={mood === 'crown' ? '#FEF08A' : '#FFFFFF'}
                  fillOpacity="0.88"
                />
              </motion.g>
            )}

            {/* Sculpted Beak with Chirping Mouth Opening on Reaction */}
            <g>
              {shouldAnimate && reactionKey > 0 && reaction !== 'focus' && (
                <motion.ellipse
                  cx="40"
                  cy="44.2"
                  rx="2.3"
                  ry="2.1"
                  fill="#7C2D12"
                  initial={{ scaleY: 0, opacity: 0 }}
                  animate={{ scaleY: [0, 1.15, 0.25, 0.95, 0], opacity: [0, 1, 0.7, 1, 0] }}
                  transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: '40px 43.2px' }}
                />
              )}
              <motion.path
                d="M36.8 40.8C38.8 39.8 41.2 39.8 43.2 40.8C43.7 41.1 43.8 41.8 43.4 42.5L40.8 46.8C40.4 47.5 39.6 47.5 39.2 46.8L36.6 42.5C36.2 41.8 36.3 41.1 36.8 40.8Z"
                fill={`url(#beakGrad_${uid})`}
                animate={
                  shouldAnimate && reactionKey > 0 && reaction !== 'focus'
                    ? { scaleY: [1, 0.74, 1.06, 0.82, 1], y: [0, -0.8, 0.3, -0.5, 0] }
                    : undefined
                }
                transition={reactionKey > 0 ? { duration: 0.58, ease: [0.16, 1, 0.3, 1] } : undefined}
                style={{ transformOrigin: '40px 41px' }}
              />
              <ellipse cx="39.2" cy="41.4" rx="1.2" ry="0.45" fill="#FFFBEB" fillOpacity="0.7" />
            </g>
          </motion.g>

          {/* Equipped Custom Hat / Headwear (Rendered on Head) */}
          {activeHat === 'sprout' && (
            <motion.g
              animate={shouldAnimate ? { rotate: [-4.5, 4.5, -4.5] } : undefined}
              transition={shouldAnimate ? { duration: 3.1, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              style={{ transformOrigin: '40px 23px' }}
            >
              <path
                d="M40 23.2C40 18.8 40 15.6 40 13.5"
                stroke="#15803D"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M40 15.2C35.2 10.5 29.8 11.4 30.2 14.8C30.6 17.8 35.8 17.8 40 15.2Z"
                fill="#4ADE80"
                stroke="#15803D"
                strokeWidth="0.95"
              />
              <path
                d="M40 14.5C44.8 9.2 50.8 10.4 50.2 14.2C49.6 17.4 44.4 17.4 40 14.5Z"
                fill="#86EFAC"
                stroke="#15803D"
                strokeWidth="0.95"
              />
              <circle cx="35.2" cy="14" r="0.65" fill="#ECFCCB" />
            </motion.g>
          )}

          {activeHat === 'headband' && (
            <g>
              <path
                d="M21.2 26.2C27.5 22.8 52.5 22.8 58.8 26.2L57.8 29.8C51.5 26.6 28.5 26.6 22.2 29.8Z"
                fill="#0D7A5F"
                stroke="#064E3B"
                strokeWidth="0.9"
              />
              <path
                d="M22.2 27.6C28.5 24.4 51.5 24.4 57.8 27.6"
                stroke="#FDE68A"
                strokeWidth="1.15"
                strokeLinecap="round"
              />
              <circle cx="40" cy="25.6" r="1.6" fill="#FDE68A" />
            </g>
          )}

          {activeHat === 'visor' && (
            <g>
              <path
                d="M22.5 31.2C26.5 28.6 53.5 28.6 57.5 31.2L55.2 38.6C51.5 40.2 44.5 40.2 41.8 38.2L40 36.8L38.2 38.2C35.5 40.2 28.5 40.2 24.8 38.6Z"
                fill="#38BDF8"
                fillOpacity="0.34"
                stroke="#0284C7"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <path d="M26 32.4L34.5 31.6" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="1.1" strokeLinecap="round" />
            </g>
          )}

          {activeHat === 'beret' && (
            <g>
              <path
                d="M23.5 22.5C22.2 14.5 32.5 10.5 44.5 12.2C52.5 13.3 57.8 18.2 55.2 23.2C46.5 21.8 32.5 21.4 23.5 22.5Z"
                fill="#334155"
                stroke="#0F172A"
                strokeWidth="1.1"
              />
              <path d="M39.5 11.8L41.2 8.8" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
              <circle cx="48.5" cy="17.8" r="1.6" fill="#FBBF24" />
            </g>
          )}

          {activeHat === 'flower_crown' && (
            <g>
              <path
                d="M23.5 22.8C30.5 18.4 49.5 18.4 56.5 22.8"
                stroke="#15803D"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <ellipse cx="26.8" cy="21" rx="2.6" ry="1.3" transform="rotate(-28 26.8 21)" fill="#4ADE80" />
              <ellipse cx="53.2" cy="21" rx="2.6" ry="1.3" transform="rotate(28 53.2 21)" fill="#4ADE80" />
              {/* Left Blossom */}
              <g transform="translate(31 19.2)">
                <circle cx="-1.5" cy="-1" r="1.4" fill="#F9A8D4" />
                <circle cx="1.5" cy="-1" r="1.4" fill="#F9A8D4" />
                <circle cx="0" cy="1.4" r="1.4" fill="#F472B6" />
                <circle cx="0" cy="0" r="1.15" fill="#FDE047" />
              </g>
              {/* Center Blossom */}
              <g transform="translate(40 17.4)">
                <circle cx="0" cy="-1.9" r="1.6" fill="#FFFFFF" />
                <circle cx="1.8" cy="0" r="1.6" fill="#FDE047" />
                <circle cx="-1.8" cy="0" r="1.6" fill="#FDE047" />
                <circle cx="0" cy="1.7" r="1.6" fill="#FBBF24" />
                <circle cx="0" cy="0" r="1.25" fill="#F97316" />
              </g>
              {/* Right Blossom */}
              <g transform="translate(49 19.2)">
                <circle cx="-1.5" cy="-1" r="1.4" fill="#A5B4FC" />
                <circle cx="1.5" cy="-1" r="1.4" fill="#A5B4FC" />
                <circle cx="0" cy="1.4" r="1.4" fill="#818CF8" />
                <circle cx="0" cy="0" r="1.15" fill="#FEF08A" />
              </g>
            </g>
          )}

          {activeHat === 'wizard' && (
            <g>
              <path
                d="M27.8 22.5L38.8 5.2C39.4 4.3 40.8 4.4 41.2 5.4L50.8 22.5Z"
                fill="#312E81"
                stroke="#1E1B4B"
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
              <ellipse cx="39.5" cy="22.8" rx="18" ry="3.2" fill="#3730A3" stroke="#1E1B4B" strokeWidth="1.1" />
              <path
                d="M30.4 18.8C35.5 20.1 43.2 20.1 48.2 18.8"
                stroke="#FDE047"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
              <circle cx="39.6" cy="13.2" r="1.4" fill="#FDE047" />
            </g>
          )}

          {activeHat === 'laurel' && (
            <g stroke="#B45309" strokeWidth="0.7" fill="#FBBF24">
              <ellipse cx="26.5" cy="20.5" rx="3.4" ry="1.8" transform="rotate(-38 26.5 20.5)" />
              <ellipse cx="30.5" cy="17.2" rx="3.4" ry="1.8" transform="rotate(-22 30.5 17.2)" />
              <ellipse cx="35.4" cy="15.2" rx="3.2" ry="1.7" transform="rotate(-8 35.4 15.2)" />
              <ellipse cx="53.5" cy="20.5" rx="3.4" ry="1.8" transform="rotate(38 53.5 20.5)" />
              <ellipse cx="49.5" cy="17.2" rx="3.4" ry="1.8" transform="rotate(22 49.5 17.2)" />
              <ellipse cx="44.6" cy="15.2" rx="3.2" ry="1.7" transform="rotate(8 44.6 15.2)" />
              <circle cx="40" cy="14.5" r="2" fill="#0D7A5F" stroke="#FDE68A" strokeWidth="0.9" />
            </g>
          )}

          {activeHat === 'royal_crown' && (
            <g>
              <path
                d="M27.8 21.2L30.8 9.8L40 15.8L49.2 9.8L52.2 21.2C47.8 22.8 32.2 22.8 27.8 21.2Z"
                fill="#FCD34D"
                stroke="#B45309"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <circle cx="40" cy="17.8" r="1.9" fill="#0D7A5F" />
              <circle cx="30.8" cy="9.8" r="1.4" fill="#FEF08A" />
              <circle cx="49.2" cy="9.8" r="1.4" fill="#FEF08A" />
              <circle cx="40" cy="11.2" r="1.2" fill="#FDE047" />
            </g>
          )}

          {/* Mood Headpiece (shown when no custom hat is blocking the crown) */}
          {!hasCustomHat && mood === 'happy' && (
            <path
              d="M40 13.5L41.5 17.3L45.3 18.8L41.5 20.3L40 24.1L38.5 20.3L34.7 18.8L38.5 17.3Z"
              fill={p.wingEdge}
              stroke={p.plumageBottom}
              strokeOpacity="0.25"
              strokeWidth="0.75"
              strokeLinejoin="round"
            />
          )}

          {!hasCustomHat && mood === 'crown' && (
            <g>
              <path
                d="M28.5 20.5L31.4 10.8L40 16.4L48.6 10.8L51.5 20.5C47.8 21.8 32.2 21.8 28.5 20.5Z"
                fill="#FCD34D"
                stroke="#B45309"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              <circle cx="40" cy="17.6" r="1.75" fill="#0D7A5F" />
              <circle cx="31.4" cy="10.8" r="1.25" fill="#FEF08A" />
              <circle cx="48.6" cy="10.8" r="1.25" fill="#FEF08A" />
            </g>
          )}

          {!hasCustomHat && mood === 'fire' && (
            <motion.g
              animate={shouldAnimate ? { scale: [1, 1.08, 0.97, 1.05, 1] } : undefined}
              transition={shouldAnimate ? { duration: 1.9, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
              style={{ transformOrigin: '40px 20px' }}
            >
              <path
                d="M40 7.2C44.8 13.2 46.6 17.4 43.4 21.8C41.8 23.8 38.2 23.8 36.6 21.8C33.4 17.4 35.2 13.2 40 7.2Z"
                fill="#F97316"
              />
              <path
                d="M40 12.2C42.2 15.2 42.8 17.8 41.4 20.2C40.7 21.3 39.3 21.3 38.6 20.2C37.2 17.8 37.8 15.2 40 12.2Z"
                fill="#FEF08A"
              />
            </motion.g>
          )}

          {!hasCustomHat && mood === 'shield' && (
            <g>
              <path
                d="M40 9.4L47.2 12.5V18.2C47.2 22.4 40 25.6 40 25.6C40 25.6 32.8 22.4 32.8 18.2V12.5Z"
                fill="#E0F2FE"
                stroke="#0284C7"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              <path d="M40 12.6V22.2M35.8 17H44.2" stroke="#0284C7" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          )}

          {!hasCustomHat && mood === 'focus' && (
            <g>
              <motion.circle
                cx="40"
                cy="16.5"
                r="4.2"
                fill="#93C5FD"
                fillOpacity="0.35"
                animate={shouldAnimate ? { scale: [1, 1.35, 1], opacity: [0.35, 0.65, 0.35] } : undefined}
                transition={shouldAnimate ? { duration: 2.2, repeat: Infinity, ease: EASE_ORGANIC_BREATHE } : undefined}
                style={{ transformOrigin: '40px 16.5px' }}
              />
              <circle cx="40" cy="16.5" r="2.7" fill="#60A5FA" stroke="#EFF6FF" strokeWidth="1.1" />
            </g>
          )}

          {!hasCustomHat && mood === 'sleepy' && (
            <path
              d="M42.8 11.4C40.1 11.9 38.1 14.3 38.3 17.1C38.5 19.7 40.6 21.8 43.2 22.1C40.1 22.9 36.8 21.1 35.8 18C34.8 14.7 36.8 11.3 40.2 10.6C41.1 10.4 42 10.7 42.8 11.4Z"
              fill="#E2E8F0"
              stroke="#64748B"
              strokeWidth="0.7"
            />
          )}

          {!hasCustomHat && (mood === 'chest' || mood === 'excited') && (
            <g>
              <path
                d="M40 8.5L42.2 14.3L48 16.5L42.2 18.7L40 24.5L37.8 18.7L32 16.5L37.8 14.3Z"
                fill="#FDE047"
                stroke="#B45309"
                strokeOpacity="0.45"
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
              <circle cx="53.5" cy="14.5" r="1.5" fill="#FDE047" />
              <circle cx="26.5" cy="14.5" r="1.2" fill="#6EE7B7" />
            </g>
          )}

          {/* Orbiting Sparks Aura (Foreground Layer) */}
          {activeAura === 'orbit_sparks' && (
            <motion.g
              animate={shouldAnimate ? { rotate: [0, 360] } : undefined}
              transition={shouldAnimate ? { duration: 6.2, repeat: Infinity, ease: EASE_ORBITAL_DRIFT } : undefined}
              style={{ transformOrigin: '40px 41px' }}
            >
              <circle cx="40" cy="5.5" r="2.2" fill="#FDE047" stroke="#D97706" strokeWidth="0.6" />
              <circle cx="75.5" cy="41" r="1.6" fill="#FBBF24" />
              <circle cx="40" cy="76.5" r="1.9" fill="#6EE7B7" />
              <circle cx="4.5" cy="41" r="1.5" fill="#FEF08A" />
            </motion.g>
          )}

          {/* Reaction Botanical Leaf & Sparkle Burst */}
          {shouldAnimate && reactionKey > 0 && (
            <motion.g key={`leaf_burst_${reactionKey}`}>
              <motion.ellipse
                cx="22"
                cy="20"
                rx="2.2"
                ry="1.15"
                fill="#4ADE80"
                initial={{ opacity: 0.95, x: 10, y: 12, scale: 0.4, rotate: 0 }}
                animate={{ opacity: 0, x: -9, y: -12, scale: 1.15, rotate: -65 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.ellipse
                cx="58"
                cy="20"
                rx="2.2"
                ry="1.15"
                fill="#FDE047"
                initial={{ opacity: 0.95, x: -10, y: 12, scale: 0.4, rotate: 0 }}
                animate={{ opacity: 0, x: 9, y: -12, scale: 1.15, rotate: 65 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.circle
                cx="14"
                cy="42"
                r="1.4"
                fill="#86EFAC"
                initial={{ opacity: 0.9, x: 12, scale: 0.4 }}
                animate={{ opacity: 0, x: -9, y: -6, scale: 1.1 }}
                transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.circle
                cx="66"
                cy="42"
                r="1.4"
                fill="#FBBF24"
                initial={{ opacity: 0.9, x: -12, scale: 0.4 }}
                animate={{ opacity: 0, x: 9, y: -6, scale: 1.1 }}
                transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              />
            </motion.g>
          )}
        </svg>
      </motion.div>
    </motion.div>
  );
};
