import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Crown,
  Flame,
  Loader2,
  Lock,
  Moon,
  Palette,
  Sparkles,
  Target,
  Wand2,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  getAvailableShopPoints,
  isShopItemUnlocked,
  KAIRO_SHOP_ITEMS,
  normalizeKairoShopState,
  type KairoShopItem,
  type KairoShopSlot,
} from '../../lib/gamification/kairoShop.ts';
import { playCelebrationSound, triggerHapticFeedback } from '../../lib/gamification/soundAndHaptics.ts';
import {
  KairoMascot,
  type KairoMood,
  type KairoReactionKind,
} from './KairoMascot.tsx';
import { LivingNatureCanvas, type LivingNatureTheme } from './LivingNatureCanvas.tsx';
import {
  DURATION,
  EASE_IN_FAST,
  EASE_ORGANIC_BREATHE,
  EASE_OUT_EXPO,
} from '../../lib/motion/presets.ts';
import type {
  KairoAuraId,
  KairoHatId,
  KairoShopState,
  KairoSkinId,
  WorkspacePatch,
} from '../../types/domain.ts';

interface KairoShopModalProps {
  open: boolean;
  onClose: () => void;
}

type ShopItemCopyKey =
  | 'classic_emerald'
  | 'forest_fern'
  | 'obsidian_gold'
  | 'arctic_frost'
  | 'solar_amber'
  | 'sakura_dawn'
  | 'tropical_macaw'
  | 'celestial_indigo'
  | 'hat_none'
  | 'sprout'
  | 'headband'
  | 'visor'
  | 'beret'
  | 'flower_crown'
  | 'wizard'
  | 'laurel'
  | 'royal_crown'
  | 'aura_none'
  | 'pulse_emerald'
  | 'firefly_glade'
  | 'orbit_sparks'
  | 'aurora_veil'
  | 'petal_breeze'
  | 'flame_halo'
  | 'cosmic_rings';

function getItemCopyKey(slot: KairoShopSlot, id: string): ShopItemCopyKey {
  if (id === 'none') {
    return (slot === 'hat' ? 'hat_none' : 'aura_none') as ShopItemCopyKey;
  }
  return id as ShopItemCopyKey;
}

const STAGE_MOTES = [
  { x: '16%', y: '22%', size: 4, dur: 4.4, delay: 0 },
  { x: '82%', y: '18%', size: 5, dur: 5.1, delay: 0.7 },
  { x: '24%', y: '68%', size: 3.5, dur: 4.8, delay: 1.2 },
  { x: '78%', y: '62%', size: 4.5, dur: 3.9, delay: 0.4 },
  { x: '50%', y: '14%', size: 3.5, dur: 5.4, delay: 1.5 },
  { x: '64%', y: '74%', size: 4, dur: 4.2, delay: 0.9 },
];

const STAGE_BURST_LEAVES = [
  { angle: -135, dist: 64, color: '#4ADE80', leaf: true },
  { angle: -95, dist: 72, color: '#FDE047', leaf: false },
  { angle: -50, dist: 66, color: '#2CC295', leaf: true },
  { angle: -15, dist: 62, color: '#F9A8D4', leaf: true },
  { angle: 25, dist: 58, color: '#FBBF24', leaf: false },
  { angle: 155, dist: 60, color: '#86EFAC', leaf: true },
  { angle: -165, dist: 58, color: '#7DD3FC', leaf: false },
];

export const KairoShopModal: React.FC<KairoShopModalProps> = ({ open, onClose }) => {
  const { data, applyWorkspacePatch } = useAuth();
  const { accessibility, resolvedTheme, t } = useAppPreferences();
  const { xpSummary, celebrate, soundEnabled, hapticsEnabled } = useConfetti();

  const shopCopy = t.core.gamification.shop;

  const osReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reducedMotion = accessibility.reducedMotion || osReduced;

  const shopState = useMemo(
    () => normalizeKairoShopState(data?.preferences?.gamificationState?.kairoShop),
    [data?.preferences?.gamificationState?.kairoShop]
  );

  const availablePoints = useMemo(
    () => getAvailableShopPoints(xpSummary.totalXp, data?.preferences?.gamificationState),
    [xpSummary.totalXp, data?.preferences?.gamificationState]
  );

  const [activeSlot, setActiveSlot] = useState<KairoShopSlot>('skin');
  const [previewSkin, setPreviewSkin] = useState<KairoSkinId>(shopState.equippedSkin);
  const [previewHat, setPreviewHat] = useState<KairoHatId>(shopState.equippedHat);
  const [previewAura, setPreviewAura] = useState<KairoAuraId>(shopState.equippedAura);
  const [previewMood, setPreviewMood] = useState<KairoMood>('happy');
  const [reaction, setReaction] = useState<{ key: number; kind: KairoReactionKind }>({
    key: 0,
    kind: 'xp',
  });
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setPreviewSkin(shopState.equippedSkin);
    setPreviewHat(shopState.equippedHat);
    setPreviewAura(shopState.equippedAura);
    setStatusNotice(null);
    setReaction((prev) => ({ key: prev.key + 1, kind: 'focus' }));
  }, [open, shopState.equippedAura, shopState.equippedHat, shopState.equippedSkin]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const slotItems = useMemo(
    () => KAIRO_SHOP_ITEMS.filter((item) => item.slot === activeSlot),
    [activeSlot]
  );

  const slots: Array<{
    id: KairoShopSlot;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'skin', label: shopCopy.tabSkin, icon: Palette },
    { id: 'hat', label: shopCopy.tabHat, icon: Crown },
    { id: 'aura', label: shopCopy.tabAura, icon: Sparkles },
  ];

  const moods: Array<{
    id: KairoMood;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'happy', label: shopCopy.moodHappy, icon: Sparkles },
    { id: 'focus', label: shopCopy.moodFocus, icon: Target },
    { id: 'fire', label: shopCopy.moodFire, icon: Flame },
    { id: 'excited', label: shopCopy.moodExcited, icon: Wand2 },
    { id: 'sleepy', label: shopCopy.moodSleepy, icon: Moon },
  ];

  const triggerPreviewReaction = (kind: KairoReactionKind, mood?: KairoMood) => {
    if (mood) setPreviewMood(mood);
    setReaction((prev) => ({ key: prev.key + 1, kind }));
  };

  const applyPreviewForItem = (item: KairoShopItem) => {
    if (item.slot === 'skin') setPreviewSkin(item.id as KairoSkinId);
    if (item.slot === 'hat') setPreviewHat(item.id as KairoHatId);
    if (item.slot === 'aura') setPreviewAura(item.id as KairoAuraId);
    triggerPreviewReaction('tap');
    playCelebrationSound('xp', soundEnabled);
    triggerHapticFeedback('xp', hapticsEnabled && !reducedMotion);
  };

  const handleEquip = async (item: KairoShopItem) => {
    const key = `${item.slot}:${item.id}`;
    if (busyKey) return;
    setBusyKey(key);
    setStatusNotice(null);

    try {
      const res = await apiRequest<{
        kairoShop: KairoShopState;
        workspacePatch: WorkspacePatch;
      }>('/api/gamification/shop/equip', {
        method: 'POST',
        body: JSON.stringify({ slot: item.slot, itemId: item.id }),
      });

      applyWorkspacePatch(res.workspacePatch);
      applyPreviewForItem(item);
      setStatusNotice({ tone: 'success', text: shopCopy.equipSuccess });
    } catch (err: any) {
      setStatusNotice({
        tone: 'error',
        text: err?.message || shopCopy.errorFallback,
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handlePurchase = async (
    item: KairoShopItem,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const key = `${item.slot}:${item.id}`;
    if (busyKey) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setBusyKey(key);
    setStatusNotice(null);

    try {
      const res = await apiRequest<{
        alreadyOwned: boolean;
        costCharged: number;
        availablePoints: number;
        kairoShop: KairoShopState;
        workspacePatch: WorkspacePatch;
      }>('/api/gamification/shop/purchase', {
        method: 'POST',
        body: JSON.stringify({ slot: item.slot, itemId: item.id }),
      });

      applyWorkspacePatch(res.workspacePatch);
      if (item.slot === 'skin') setPreviewSkin(item.id as KairoSkinId);
      if (item.slot === 'hat') setPreviewHat(item.id as KairoHatId);
      if (item.slot === 'aura') setPreviewAura(item.id as KairoAuraId);

      const copyKey = getItemCopyKey(item.slot, item.id);
      const itemTitle = shopCopy.items[copyKey]?.name ?? item.id;

      triggerPreviewReaction('celebrate', 'excited');
      celebrate({
        xp: 0,
        confetti: !res.alreadyOwned,
        confettiPalette: 'gold',
        sound: res.alreadyOwned ? 'xp' : 'chest',
        mood: 'excited',
        banner: false,
        originX: rect.left + rect.width / 2,
        originY: rect.top,
      });

      setStatusNotice({
        tone: 'success',
        text: res.alreadyOwned
          ? shopCopy.equipSuccess
          : shopCopy.unlockSuccess.replace('{name}', itemTitle),
      });
    } catch (err: any) {
      setStatusNotice({
        tone: 'error',
        text: err?.message || shopCopy.errorFallback,
      });
    } finally {
      setBusyKey(null);
    }
  };

  const isEquippedInSlot = (item: KairoShopItem): boolean => {
    if (item.slot === 'skin') return shopState.equippedSkin === item.id;
    if (item.slot === 'hat') return shopState.equippedHat === item.id;
    return shopState.equippedAura === item.id;
  };

  const isPreviewedInSlot = (item: KairoShopItem): boolean => {
    if (item.slot === 'skin') return previewSkin === item.id;
    if (item.slot === 'hat') return previewHat === item.id;
    return previewAura === item.id;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="kairo-shop-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: reducedMotion ? 0.08 : DURATION.fast,
            ease: EASE_OUT_EXPO,
          }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] bg-[#161615]/55 dark:bg-black/75 backdrop-blur-xs"
        >
          <motion.div
            key="kairo-shop-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="kairo-shop-title"
            onClick={(e) => e.stopPropagation()}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{
              duration: reducedMotion ? 0.08 : DURATION.panel,
              ease: reducedMotion ? EASE_IN_FAST : EASE_OUT_EXPO,
            }}
            className="w-full max-w-4xl max-h-[92dvh] rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-4 bg-white dark:bg-[#18181B] border-b border-[#E4E2DC] dark:border-[#27272A] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
                  <h2
                    id="kairo-shop-title"
                    className="font-display text-lg font-bold text-[#161615] dark:text-ivory truncate"
                  >
                    {shopCopy.title}
                  </h2>
                </div>
                <p className="text-xs text-[#6F6F6A] dark:text-gray-soft mt-0.5">
                  {shopCopy.subtitle}
                </p>
              </div>

              <div className="flex items-center gap-2.5 ml-auto">
                <div className="px-3.5 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-right">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-[#6F6F6A] dark:text-gray-soft">
                    {shopCopy.availablePointsLabel}
                  </div>
                  <div className="font-mono text-base font-bold text-teal-deep dark:text-teal-muted tabular-nums leading-tight">
                    {availablePoints.toLocaleString()} pts
                  </div>
                  <div className="text-[10px] text-[#6F6F6A] dark:text-gray-soft tabular-nums">
                    {shopCopy.totalXpNote
                      .replace('{total}', xpSummary.totalXp.toLocaleString())
                      .replace('{spent}', shopState.spentPoints.toLocaleString())}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={shopCopy.closeAria}
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-[#6F6F6A] dark:text-gray-soft hover:text-[#161615] dark:hover:text-ivory flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body: Stage Preview + Catalog */}
            <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
              {/* Left Animated Companion Stage */}
              <div className="md:w-[320px] shrink-0 p-4 sm:p-5 bg-white dark:bg-[#18181B] border-b md:border-b-0 md:border-r border-[#E4E2DC] dark:border-[#27272A] flex flex-col justify-between gap-3.5 overflow-y-auto">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#6F6F6A] dark:text-gray-soft">
                    <span>{shopCopy.previewTitle}</span>
                    <button
                      type="button"
                      onClick={() => {
                        triggerPreviewReaction('celebrate', 'excited');
                        playCelebrationSound('xp', soundEnabled);
                        triggerHapticFeedback('xp', hapticsEnabled && !reducedMotion);
                      }}
                      className="min-h-[44px] sm:min-h-[36px] px-2.5 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-[#161615] dark:text-ivory hover:border-teal-deep dark:hover:border-teal-muted inline-flex items-center gap-1.5 text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                      <span>{shopCopy.tryReactionBtn}</span>
                    </button>
                  </div>

                  {/* Hero Living Nature Sanctuary Stage */}
                  <div
                    className={`relative rounded-2xl border border-[#E4E2DC] dark:border-[#27272A] py-7 px-4 flex flex-col items-center justify-center overflow-hidden transition-colors duration-300 ${
                      previewMood === 'sleepy'
                        ? 'bg-gradient-to-b from-[#EEF2FF] via-[#E4E9F5] to-[#D8E2DC] dark:from-[#0E1322] dark:via-[#111927] dark:to-[#0C1917]'
                        : previewMood === 'fire'
                          ? 'bg-gradient-to-b from-[#FFF7EB] via-[#FCEBD2] to-[#E6EFE4] dark:from-[#1E1610] dark:via-[#1C1612] dark:to-[#111C17]'
                          : previewMood === 'focus'
                            ? 'bg-gradient-to-b from-[#EFF8FF] via-[#E3F2EC] to-[#D6ECE2] dark:from-[#0E1924] dark:via-[#101E1D] dark:to-[#0C1814]'
                            : 'bg-gradient-to-b from-[#F2FAF5] via-[#E6F4EC] to-[#D5EBDD] dark:from-[#101C18] dark:via-[#0F1B17] dark:to-[#0B1511]'
                    }`}
                  >
                    {/* Layered Botanical Forest & Swaying Ferns SVG Scene */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 320 220"
                      preserveAspectRatio="xMidYMax slice"
                      className="pointer-events-none absolute inset-0 w-full h-full"
                    >
                      {/* Sunbeams / Moonbeams */}
                      {!reducedMotion && (
                        <motion.g
                          animate={{ opacity: [0.22, 0.45, 0.22], x: [-4, 6, -4] }}
                          transition={{ duration: 6.5, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }}
                        >
                          <polygon
                            points="40,0 105,0 165,220 85,220"
                            fill={
                              previewMood === 'sleepy'
                                ? resolvedTheme === 'dark'
                                  ? 'rgba(129, 140, 248, 0.14)'
                                  : 'rgba(99, 102, 241, 0.08)'
                                : previewMood === 'fire'
                                  ? 'rgba(251, 191, 36, 0.16)'
                                  : 'rgba(44, 194, 149, 0.15)'
                            }
                          />
                          <polygon
                            points="190,0 245,0 285,220 215,220"
                            fill={
                              previewMood === 'sleepy'
                                ? 'rgba(148, 163, 184, 0.09)'
                                : 'rgba(253, 224, 71, 0.12)'
                            }
                          />
                        </motion.g>
                      )}

                      {/* Distant Rolling Forest Ridges */}
                      <path
                        d="M0 156C55 128 115 138 175 152C235 135 280 128 320 148V220H0Z"
                        fill={resolvedTheme === 'dark' ? '#132B22' : '#BBE3CE'}
                        fillOpacity="0.65"
                      />
                      <path
                        d="M0 176C68 156 130 166 196 176C255 162 292 158 320 170V220H0Z"
                        fill={resolvedTheme === 'dark' ? '#0D211A' : '#9AD4B7'}
                        fillOpacity="0.72"
                      />

                      {/* Left Botanical Fern Cluster (Swaying) */}
                      <motion.g
                        animate={reducedMotion ? undefined : { rotate: [-3.5, 4, -3.5] }}
                        transition={{ duration: 4.3, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }}
                        style={{ transformOrigin: '26px 218px' }}
                      >
                        <path
                          d="M14 220C14 185 26 155 46 138C36 164 30 192 30 220Z"
                          fill={resolvedTheme === 'dark' ? '#15803D' : '#0D7A5F'}
                          fillOpacity="0.34"
                        />
                        <path
                          d="M28 220C32 192 44 170 62 156C50 178 44 198 42 220Z"
                          fill={resolvedTheme === 'dark' ? '#2CC295' : '#149B76'}
                          fillOpacity="0.3"
                        />
                        <circle cx="48" cy="146" r="3" fill="#F9A8D4" fillOpacity="0.7" />
                      </motion.g>

                      {/* Right Botanical Fern Cluster (Counter-Swaying) */}
                      <motion.g
                        animate={reducedMotion ? undefined : { rotate: [3.8, -3.2, 3.8] }}
                        transition={{ duration: 4.8, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }}
                        style={{ transformOrigin: '294px 218px' }}
                      >
                        <path
                          d="M306 220C306 184 294 156 274 140C284 166 290 192 290 220Z"
                          fill={resolvedTheme === 'dark' ? '#15803D' : '#0D7A5F'}
                          fillOpacity="0.34"
                        />
                        <path
                          d="M292 220C288 192 276 170 258 158C270 180 276 198 278 220Z"
                          fill={resolvedTheme === 'dark' ? '#4ADE80' : '#149B76'}
                          fillOpacity="0.28"
                        />
                        <circle cx="270" cy="149" r="3.2" fill="#FDE047" fillOpacity="0.75" />
                      </motion.g>
                    </svg>

                    {/* Real-time 60fps Canvas Nature Simulation (leaves, petals, fireflies, butterfly) */}
                    <LivingNatureCanvas
                      theme={
                        (previewAura === 'flame_halo' || previewMood === 'fire'
                          ? 'fire'
                          : previewAura === 'petal_breeze' || previewSkin === 'sakura_dawn'
                            ? 'sakura'
                            : previewAura === 'aurora_veil' || previewAura === 'cosmic_rings' || previewMood === 'sleepy'
                              ? 'aurora'
                              : previewSkin === 'arctic_frost' || previewMood === 'focus'
                                ? 'alpine'
                                : 'forest') as LivingNatureTheme
                      }
                      density="rich"
                      showButterfly
                    />

                    {/* Floating Fireflies / Canopy Pollen */}
                    {!reducedMotion &&
                      STAGE_MOTES.map((mote, idx) => (
                        <motion.span
                          key={idx}
                          aria-hidden="true"
                          style={{ left: mote.x, top: mote.y, width: mote.size, height: mote.size }}
                          animate={{
                            y: [4, -10, 4],
                            x: [-4, 5, -4],
                            opacity: [0.25, 0.9, 0.25],
                            scale: [0.8, 1.25, 0.8],
                          }}
                          transition={{
                            duration: mote.dur,
                            delay: mote.delay,
                            repeat: Infinity,
                            ease: EASE_ORGANIC_BREATHE,
                          }}
                          className={`pointer-events-none absolute rounded-full ${
                            previewMood === 'sleepy'
                              ? 'bg-[#FEF08A]'
                              : previewMood === 'fire'
                                ? 'bg-[#FBBF24]'
                                : 'bg-[#34D399]'
                          }`}
                        />
                      ))}

                    {/* Soft Ambient Halo Behind Kairo */}
                    {!reducedMotion && (
                      <motion.div
                        aria-hidden="true"
                        animate={{
                          scale: [0.92, 1.12, 0.92],
                          opacity: [0.28, 0.55, 0.28],
                        }}
                        transition={{ duration: 3.4, repeat: Infinity, ease: EASE_ORGANIC_BREATHE }}
                        className="pointer-events-none absolute w-44 h-44 rounded-full bg-teal-deep/20 dark:bg-teal-muted/25 blur-2xl"
                      />
                    )}

                    {/* Interactive Leaf & Sparkle Burst Ring on Preview / Reaction */}
                    {!reducedMotion && reaction.key > 0 && (
                      <div
                        key={`stage_burst_${reaction.key}`}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
                      >
                        {STAGE_BURST_LEAVES.map((b, i) => {
                          const rad = (b.angle * Math.PI) / 180;
                          const tx = Math.cos(rad) * b.dist;
                          const ty = Math.sin(rad) * b.dist;
                          return (
                            <motion.span
                              key={i}
                              initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                              animate={{
                                opacity: 0,
                                x: tx,
                                y: ty,
                                scale: 1.15,
                                rotate: b.leaf ? 130 : 45,
                              }}
                              transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                              style={{ backgroundColor: b.color }}
                              className={
                                b.leaf
                                  ? 'absolute w-2.5 h-1.5 rounded-full'
                                  : 'absolute w-2 h-2 rounded-full'
                              }
                            />
                          );
                        })}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        triggerPreviewReaction('celebrate');
                        playCelebrationSound('xp', soundEnabled);
                        triggerHapticFeedback('xp', hapticsEnabled && !reducedMotion);
                      }}
                      className="relative z-10 min-h-[112px] min-w-[112px] flex items-center justify-center rounded-2xl transition-transform hover:scale-[1.05] active:scale-[0.94] cursor-pointer"
                    >
                      <KairoMascot
                        mood={previewMood}
                        size="xl"
                        animate={!reducedMotion}
                        reaction={reaction.kind}
                        reactionKey={reaction.key}
                        skinId={previewSkin}
                        hatId={previewHat}
                        auraId={previewAura}
                      />
                    </button>

                    <div className="relative z-10 mt-3 text-center space-y-0.5">
                      <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                        {shopCopy.items[getItemCopyKey('skin', previewSkin)]?.name}
                      </div>
                      <div className="text-[11px] text-[#454542] dark:text-[#D4D4D8]">
                        {shopCopy.items[getItemCopyKey('hat', previewHat)]?.name} ·{' '}
                        {shopCopy.items[getItemCopyKey('aura', previewAura)]?.name}
                      </div>
                    </div>
                  </div>

                  {/* Mood Switcher */}
                  <div className="grid grid-cols-5 gap-1">
                    {moods.map((m) => {
                      const MIcon = m.icon;
                      const active = previewMood === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setPreviewMood(m.id);
                            triggerPreviewReaction('focus', m.id);
                          }}
                          className={`min-h-[44px] px-1 py-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-teal-deep bg-teal-deep/10 text-teal-deep dark:border-teal-muted dark:bg-teal-muted/15 dark:text-teal-muted'
                              : 'border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-[#6F6F6A] dark:text-gray-soft hover:text-[#161615] dark:hover:text-ivory'
                          }`}
                        >
                          <MIcon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate w-full text-center">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Status Notice */}
                <AnimatePresence mode="wait">
                  {statusNotice && (
                    <motion.div
                      key={statusNotice.text}
                      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                        statusNotice.tone === 'success'
                          ? 'border-teal-deep/40 bg-teal-deep/10 text-teal-deep dark:border-teal-muted/40 dark:bg-teal-muted/15 dark:text-teal-muted'
                          : 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {statusNotice.tone === 'success' ? (
                        <Check className="w-4 h-4 shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 shrink-0" />
                      )}
                      <span>{statusNotice.text}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Column: Category Tabs + Items Grid */}
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#E4E2DC] dark:border-[#27272A]">
                  <div
                    role="tablist"
                    aria-label={shopCopy.title}
                    className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#ECEAE4] dark:bg-[#1F1F24]"
                  >
                    {slots.map((slot) => {
                      const SIcon = slot.icon;
                      const active = activeSlot === slot.id;
                      return (
                        <button
                          key={slot.id}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() => setActiveSlot(slot.id)}
                          className={`relative min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            active
                              ? 'text-[#161615] dark:text-ivory'
                              : 'text-[#6F6F6A] dark:text-gray-soft hover:text-[#161615] dark:hover:text-ivory'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="kairo-shop-active-tab"
                              transition={{
                                type: 'spring',
                                stiffness: 420,
                                damping: 32,
                                duration: reducedMotion ? 0 : undefined,
                              }}
                              className="absolute inset-0 rounded-lg bg-white dark:bg-[#27272A] shadow-xs"
                            />
                          )}
                          <SIcon className="relative z-10 w-3.5 h-3.5 shrink-0" />
                          <span className="relative z-10 truncate">{slot.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Items Grid */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-5">
                  <motion.div
                    key={activeSlot}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    {slotItems.map((item, idx) => {
                      const unlocked = isShopItemUnlocked(item, shopState);
                      const equipped = isEquippedInSlot(item);
                      const previewed = isPreviewedInSlot(item);
                      const affordable = availablePoints >= item.cost;
                      const itemKey = `${item.slot}:${item.id}`;
                      const isBusy = busyKey === itemKey;
                      const copyKey = getItemCopyKey(item.slot, item.id);
                      const copy = shopCopy.items[copyKey];

                      const cardSkin: KairoSkinId =
                        item.slot === 'skin' ? (item.id as KairoSkinId) : previewSkin;
                      const cardHat: KairoHatId =
                        item.slot === 'hat' ? (item.id as KairoHatId) : 'none';
                      const cardAura: KairoAuraId =
                        item.slot === 'aura' ? (item.id as KairoAuraId) : 'none';

                      return (
                        <motion.div
                          key={itemKey}
                          initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            duration: reducedMotion ? 0 : 0.24,
                            delay: reducedMotion ? 0 : Math.min(idx * 0.035, 0.22),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          whileHover={reducedMotion ? undefined : { y: -2 }}
                          whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                          onClick={() => applyPreviewForItem(item)}
                          className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-colors cursor-pointer bg-white dark:bg-[#18181B] ${
                            equipped
                              ? 'border-teal-deep dark:border-teal-muted'
                              : previewed
                                ? 'border-[#161615] dark:border-ivory'
                                : 'border-[#E4E2DC] dark:border-[#27272A] hover:border-[#C9C6BE] dark:hover:border-[#3F3F46]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] flex items-center justify-center shrink-0 overflow-hidden">
                              <KairoMascot
                                mood={previewMood}
                                size="sm"
                                animate={false}
                                skinId={cardSkin}
                                hatId={cardHat}
                                auraId={cardAura}
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-2">
                                <h3 className="font-display text-sm font-semibold text-[#161615] dark:text-ivory truncate">
                                  {copy?.name ?? item.id}
                                </h3>
                                <span
                                  className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                                    item.cost === 0
                                      ? 'text-[#6F6F6A] dark:text-gray-soft'
                                      : unlocked
                                        ? 'text-teal-deep dark:text-teal-muted'
                                        : 'text-[#161615] dark:text-ivory'
                                  }`}
                                >
                                  {item.cost === 0
                                    ? shopCopy.freeLabel
                                    : unlocked
                                      ? shopCopy.ownedLabel
                                      : `${item.cost} pts`}
                                </span>
                              </div>
                              <p className="text-xs text-[#6F6F6A] dark:text-gray-soft mt-0.5 line-clamp-2">
                                {copy?.desc ?? ''}
                              </p>
                            </div>
                          </div>

                          <div
                            className="flex items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {equipped ? (
                              <button
                                type="button"
                                disabled
                                className="w-full min-h-[44px] px-3 rounded-xl border border-teal-deep/40 dark:border-teal-muted/40 bg-teal-deep/10 dark:bg-teal-muted/15 text-teal-deep dark:text-teal-muted text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{shopCopy.equippedLabel}</span>
                              </button>
                            ) : unlocked ? (
                              <button
                                type="button"
                                disabled={Boolean(busyKey)}
                                onClick={() => void handleEquip(item)}
                                className="w-full min-h-[44px] px-3 rounded-xl border border-[#161615] dark:border-ivory bg-[#161615] dark:bg-ivory text-white dark:text-[#161615] hover:opacity-90 disabled:opacity-60 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <span>{shopCopy.equipBtn}</span>
                                )}
                              </button>
                            ) : affordable ? (
                              <button
                                type="button"
                                disabled={Boolean(busyKey)}
                                onClick={(e) => void handlePurchase(item, e)}
                                className="w-full min-h-[44px] px-3 rounded-xl bg-teal-deep dark:bg-teal-muted text-white dark:text-navy hover:opacity-90 disabled:opacity-60 text-xs font-semibold tabular-nums inline-flex items-center justify-center gap-1.5 transition-opacity cursor-pointer"
                              >
                                {isBusy ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <>
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>
                                      {shopCopy.unlockBtn.replace('{cost}', String(item.cost))}
                                    </span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => applyPreviewForItem(item)}
                                className="w-full min-h-[44px] px-3 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#121215] text-[#6F6F6A] dark:text-gray-soft text-xs font-medium tabular-nums inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Lock className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {shopCopy.needMorePts.replace(
                                    '{n}',
                                    String(Math.max(1, item.cost - availablePoints))
                                  )}
                                </span>
                              </button>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
