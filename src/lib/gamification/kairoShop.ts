import type {
  GamificationState,
  KairoAuraId,
  KairoHatId,
  KairoShopState,
  KairoSkinId,
} from '../../types/domain.ts';

export type KairoShopSlot = 'skin' | 'hat' | 'aura';

export interface KairoShopItem {
  id: string;
  slot: KairoShopSlot;
  cost: number;
  swatchPrimary: string;
  swatchSecondary: string;
}

export const DEFAULT_KAIRO_SKIN: KairoSkinId = 'classic_emerald';
export const DEFAULT_KAIRO_HAT: KairoHatId = 'none';
export const DEFAULT_KAIRO_AURA: KairoAuraId = 'none';

export const VALID_SKIN_IDS: readonly KairoSkinId[] = [
  'classic_emerald',
  'forest_fern',
  'obsidian_gold',
  'arctic_frost',
  'solar_amber',
  'sakura_dawn',
  'tropical_macaw',
  'celestial_indigo',
];

export const VALID_HAT_IDS: readonly KairoHatId[] = [
  'none',
  'sprout',
  'headband',
  'visor',
  'beret',
  'flower_crown',
  'wizard',
  'laurel',
  'royal_crown',
];

export const VALID_AURA_IDS: readonly KairoAuraId[] = [
  'none',
  'pulse_emerald',
  'firefly_glade',
  'orbit_sparks',
  'aurora_veil',
  'petal_breeze',
  'flame_halo',
  'cosmic_rings',
];

export const KAIRO_SHOP_ITEMS: readonly KairoShopItem[] = [
  // Appearance / Plumage Skins
  {
    id: 'classic_emerald',
    slot: 'skin',
    cost: 0,
    swatchPrimary: '#0E765A',
    swatchSecondary: '#6EE7B7',
  },
  {
    id: 'obsidian_gold',
    slot: 'skin',
    cost: 80,
    swatchPrimary: '#1F2430',
    swatchSecondary: '#FBBF24',
  },
  {
    id: 'forest_fern',
    slot: 'skin',
    cost: 100,
    swatchPrimary: '#15803D',
    swatchSecondary: '#A3E635',
  },
  {
    id: 'arctic_frost',
    slot: 'skin',
    cost: 120,
    swatchPrimary: '#0A67A0',
    swatchSecondary: '#7DD3FC',
  },
  {
    id: 'solar_amber',
    slot: 'skin',
    cost: 180,
    swatchPrimary: '#C24A0E',
    swatchSecondary: '#FCD34D',
  },
  {
    id: 'sakura_dawn',
    slot: 'skin',
    cost: 220,
    swatchPrimary: '#BE4B72',
    swatchSecondary: '#FBCFE8',
  },
  {
    id: 'tropical_macaw',
    slot: 'skin',
    cost: 260,
    swatchPrimary: '#0D9488',
    swatchSecondary: '#FACC15',
  },
  {
    id: 'celestial_indigo',
    slot: 'skin',
    cost: 320,
    swatchPrimary: '#4338CA',
    swatchSecondary: '#C4B5FD',
  },

  // Hats & Headwear
  {
    id: 'none',
    slot: 'hat',
    cost: 0,
    swatchPrimary: '#9CA3AF',
    swatchSecondary: '#E5E7EB',
  },
  {
    id: 'sprout',
    slot: 'hat',
    cost: 45,
    swatchPrimary: '#16A34A',
    swatchSecondary: '#BEF264',
  },
  {
    id: 'headband',
    slot: 'hat',
    cost: 60,
    swatchPrimary: '#0D7A5F',
    swatchSecondary: '#FDE68A',
  },
  {
    id: 'visor',
    slot: 'hat',
    cost: 110,
    swatchPrimary: '#2563EB',
    swatchSecondary: '#7DD3FC',
  },
  {
    id: 'beret',
    slot: 'hat',
    cost: 150,
    swatchPrimary: '#334155',
    swatchSecondary: '#FBBF24',
  },
  {
    id: 'flower_crown',
    slot: 'hat',
    cost: 190,
    swatchPrimary: '#EC4899',
    swatchSecondary: '#86EFAC',
  },
  {
    id: 'wizard',
    slot: 'hat',
    cost: 240,
    swatchPrimary: '#312E81',
    swatchSecondary: '#FDE047',
  },
  {
    id: 'laurel',
    slot: 'hat',
    cost: 300,
    swatchPrimary: '#B45309',
    swatchSecondary: '#FDE68A',
  },
  {
    id: 'royal_crown',
    slot: 'hat',
    cost: 450,
    swatchPrimary: '#D97706',
    swatchSecondary: '#0D7A5F',
  },

  // Aura Effects
  {
    id: 'none',
    slot: 'aura',
    cost: 0,
    swatchPrimary: '#9CA3AF',
    swatchSecondary: '#E5E7EB',
  },
  {
    id: 'pulse_emerald',
    slot: 'aura',
    cost: 75,
    swatchPrimary: '#149B76',
    swatchSecondary: '#6EE7B7',
  },
  {
    id: 'firefly_glade',
    slot: 'aura',
    cost: 120,
    swatchPrimary: '#65A30D',
    swatchSecondary: '#FEF08A',
  },
  {
    id: 'orbit_sparks',
    slot: 'aura',
    cost: 140,
    swatchPrimary: '#D97706',
    swatchSecondary: '#FDE047',
  },
  {
    id: 'aurora_veil',
    slot: 'aura',
    cost: 210,
    swatchPrimary: '#0284C7',
    swatchSecondary: '#2CC295',
  },
  {
    id: 'petal_breeze',
    slot: 'aura',
    cost: 250,
    swatchPrimary: '#F472B6',
    swatchSecondary: '#4ADE80',
  },
  {
    id: 'flame_halo',
    slot: 'aura',
    cost: 280,
    swatchPrimary: '#EA580C',
    swatchSecondary: '#FBBF24',
  },
  {
    id: 'cosmic_rings',
    slot: 'aura',
    cost: 400,
    swatchPrimary: '#6366F1',
    swatchSecondary: '#FDE68A',
  },
];

export const DEFAULT_KAIRO_SHOP_STATE: KairoShopState = {
  spentPoints: 0,
  unlockedIds: [],
  equippedSkin: DEFAULT_KAIRO_SKIN,
  equippedHat: DEFAULT_KAIRO_HAT,
  equippedAura: DEFAULT_KAIRO_AURA,
};

function isSkinId(val: unknown): val is KairoSkinId {
  return typeof val === 'string' && (VALID_SKIN_IDS as readonly string[]).includes(val);
}

function isHatId(val: unknown): val is KairoHatId {
  return typeof val === 'string' && (VALID_HAT_IDS as readonly string[]).includes(val);
}

function isAuraId(val: unknown): val is KairoAuraId {
  return typeof val === 'string' && (VALID_AURA_IDS as readonly string[]).includes(val);
}

const VALID_UNLOCKABLE_KEY_SET = new Set(
  KAIRO_SHOP_ITEMS.filter((item) => item.cost > 0).map((item) => item.id)
);

export function normalizeKairoShopState(
  raw?: Partial<KairoShopState> | null
): KairoShopState {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_KAIRO_SHOP_STATE, unlockedIds: [] };
  }

  const spentPoints = Math.max(0, Math.floor(Number(raw.spentPoints ?? 0) || 0));
  const unlockedSet = new Set<string>();
  if (Array.isArray(raw.unlockedIds)) {
    for (const id of raw.unlockedIds) {
      if (typeof id === 'string' && VALID_UNLOCKABLE_KEY_SET.has(id)) {
        unlockedSet.add(id);
      }
    }
  }

  const equippedSkin = isSkinId(raw.equippedSkin) ? raw.equippedSkin : DEFAULT_KAIRO_SKIN;
  const equippedHat = isHatId(raw.equippedHat) ? raw.equippedHat : DEFAULT_KAIRO_HAT;
  const equippedAura = isAuraId(raw.equippedAura) ? raw.equippedAura : DEFAULT_KAIRO_AURA;

  return {
    spentPoints,
    unlockedIds: Array.from(unlockedSet),
    equippedSkin:
      equippedSkin === DEFAULT_KAIRO_SKIN || unlockedSet.has(equippedSkin)
        ? equippedSkin
        : DEFAULT_KAIRO_SKIN,
    equippedHat:
      equippedHat === DEFAULT_KAIRO_HAT || unlockedSet.has(equippedHat)
        ? equippedHat
        : DEFAULT_KAIRO_HAT,
    equippedAura:
      equippedAura === DEFAULT_KAIRO_AURA || unlockedSet.has(equippedAura)
        ? equippedAura
        : DEFAULT_KAIRO_AURA,
  };
}

export function findShopItem(slot: KairoShopSlot, itemId: string): KairoShopItem | null {
  return KAIRO_SHOP_ITEMS.find((item) => item.slot === slot && item.id === itemId) ?? null;
}

export function isShopItemUnlocked(item: KairoShopItem, shopState: KairoShopState): boolean {
  if (item.cost <= 0) return true;
  return shopState.unlockedIds.includes(item.id);
}

export function getAvailableShopPoints(
  totalEarnedXp: number,
  gamification?: Partial<GamificationState> | null
): number {
  const shop = normalizeKairoShopState(gamification?.kairoShop);
  return Math.max(0, Math.floor(totalEarnedXp) - shop.spentPoints);
}

function equipSlotOnState(
  shop: KairoShopState,
  slot: KairoShopSlot,
  itemId: string
): KairoShopState {
  if (slot === 'skin' && isSkinId(itemId)) {
    return { ...shop, equippedSkin: itemId };
  }
  if (slot === 'hat' && isHatId(itemId)) {
    return { ...shop, equippedHat: itemId };
  }
  if (slot === 'aura' && isAuraId(itemId)) {
    return { ...shop, equippedAura: itemId };
  }
  return shop;
}

export function applyShopPurchase(
  totalEarnedXp: number,
  currentGamification: Partial<GamificationState> | null | undefined,
  slot: KairoShopSlot,
  itemId: string
):
  | {
      ok: true;
      alreadyOwned: boolean;
      costCharged: number;
      availablePoints: number;
      item: KairoShopItem;
      nextShopState: KairoShopState;
    }
  | {
      ok: false;
      code: 'ITEM_NOT_FOUND' | 'INSUFFICIENT_POINTS';
      requiredPoints?: number;
      availablePoints: number;
    } {
  const item = findShopItem(slot, itemId);
  const shop = normalizeKairoShopState(currentGamification?.kairoShop);
  const availablePoints = Math.max(0, Math.floor(totalEarnedXp) - shop.spentPoints);

  if (!item) {
    return { ok: false, code: 'ITEM_NOT_FOUND', availablePoints };
  }

  if (isShopItemUnlocked(item, shop)) {
    const equipped = equipSlotOnState(shop, slot, item.id);
    return {
      ok: true,
      alreadyOwned: true,
      costCharged: 0,
      availablePoints,
      item,
      nextShopState: equipped,
    };
  }

  if (availablePoints < item.cost) {
    return {
      ok: false,
      code: 'INSUFFICIENT_POINTS',
      requiredPoints: item.cost,
      availablePoints,
    };
  }

  const nextShop = equipSlotOnState(
    {
      ...shop,
      spentPoints: shop.spentPoints + item.cost,
      unlockedIds: [...shop.unlockedIds, item.id],
    },
    slot,
    item.id
  );

  return {
    ok: true,
    alreadyOwned: false,
    costCharged: item.cost,
    availablePoints: Math.max(0, Math.floor(totalEarnedXp) - nextShop.spentPoints),
    item,
    nextShopState: nextShop,
  };
}

export function applyShopEquip(
  currentGamification: Partial<GamificationState> | null | undefined,
  slot: KairoShopSlot,
  itemId: string
):
  | { ok: true; nextShopState: KairoShopState }
  | { ok: false; code: 'ITEM_NOT_FOUND' | 'NOT_UNLOCKED' } {
  const item = findShopItem(slot, itemId);
  if (!item) {
    return { ok: false, code: 'ITEM_NOT_FOUND' };
  }
  const shop = normalizeKairoShopState(currentGamification?.kairoShop);
  if (!isShopItemUnlocked(item, shop)) {
    return { ok: false, code: 'NOT_UNLOCKED' };
  }
  return {
    ok: true,
    nextShopState: equipSlotOnState(shop, slot, item.id),
  };
}
