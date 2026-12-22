import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyShopEquip,
  applyShopPurchase,
  DEFAULT_KAIRO_SHOP_STATE,
  getAvailableShopPoints,
  normalizeKairoShopState,
} from '../kairoShop.ts';
import { normalizeGamificationState } from '../xpAndQuests.ts';

describe('Kairo Companion Shop Economy', () => {
  it('returns default shop state when undefined and calculates available points without lowering total XP', () => {
    const normalized = normalizeKairoShopState(undefined);
    assert.deepEqual(normalized, DEFAULT_KAIRO_SHOP_STATE);
    assert.equal(getAvailableShopPoints(250, { kairoShop: normalized }), 250);
  });

  it('keeps normalizeGamificationState backward-compatible when kairoShop is omitted', () => {
    const gs = normalizeGamificationState(undefined);
    assert.equal('kairoShop' in gs, false);
  });

  it('rejects purchases when available points are lower than item cost', () => {
    const res = applyShopPurchase(60, undefined, 'skin', 'obsidian_gold');
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, 'INSUFFICIENT_POINTS');
      assert.equal(res.requiredPoints, 80);
      assert.equal(res.availablePoints, 60);
    }
  });

  it('debits spent points, unlocks, and auto-equips purchased item while preserving lifetime XP', () => {
    const totalXp = 300;
    const first = applyShopPurchase(totalXp, undefined, 'skin', 'obsidian_gold');
    assert.equal(first.ok, true);
    if (first.ok) {
      assert.equal(first.alreadyOwned, false);
      assert.equal(first.costCharged, 80);
      assert.equal(first.availablePoints, 220);
      assert.equal(first.nextShopState.spentPoints, 80);
      assert.equal(first.nextShopState.equippedSkin, 'obsidian_gold');
      assert.deepEqual(first.nextShopState.unlockedIds, ['obsidian_gold']);

      // Re-purchasing an already owned item is idempotent and charges 0 points
      const repeat = applyShopPurchase(totalXp, { kairoShop: first.nextShopState }, 'skin', 'obsidian_gold');
      assert.equal(repeat.ok, true);
      if (repeat.ok) {
        assert.equal(repeat.alreadyOwned, true);
        assert.equal(repeat.costCharged, 0);
        assert.equal(repeat.availablePoints, 220);
        assert.equal(repeat.nextShopState.spentPoints, 80);
      }

      // Purchasing a hat and an aura works cleanly on top
      const hatRes = applyShopPurchase(totalXp, { kairoShop: first.nextShopState }, 'hat', 'headband');
      assert.equal(hatRes.ok, true);
      if (hatRes.ok) {
        assert.equal(hatRes.availablePoints, 160);
        assert.equal(hatRes.nextShopState.equippedSkin, 'obsidian_gold');
        assert.equal(hatRes.nextShopState.equippedHat, 'headband');
      }
    }
  });

  it('blocks equipping unowned items and permits equipping unlocked or free items', () => {
    const blocked = applyShopEquip(undefined, 'aura', 'cosmic_rings');
    assert.equal(blocked.ok, false);
    if (!blocked.ok) {
      assert.equal(blocked.code, 'NOT_UNLOCKED');
    }

    const freeReset = applyShopEquip(
      {
        kairoShop: {
          spentPoints: 80,
          unlockedIds: ['obsidian_gold'],
          equippedSkin: 'obsidian_gold',
          equippedHat: 'none',
          equippedAura: 'none',
        },
      },
      'skin',
      'classic_emerald'
    );
    assert.equal(freeReset.ok, true);
    if (freeReset.ok) {
      assert.equal(freeReset.nextShopState.equippedSkin, 'classic_emerald');
      assert.deepEqual(freeReset.nextShopState.unlockedIds, ['obsidian_gold']);
    }
  });

  it('sanitizes tampered equipped items not present in unlockedIds', () => {
    const sanitized = normalizeKairoShopState({
      spentPoints: 0,
      unlockedIds: [],
      equippedSkin: 'celestial_indigo',
      equippedHat: 'royal_crown',
      equippedAura: 'cosmic_rings',
    });
    assert.equal(sanitized.equippedSkin, 'classic_emerald');
    assert.equal(sanitized.equippedHat, 'none');
    assert.equal(sanitized.equippedAura, 'none');
  });

  it('unlocks and equips nature-inspired skins, hats, and auras accurately', () => {
    const step1 = applyShopPurchase(600, undefined, 'skin', 'forest_fern');
    assert.equal(step1.ok, true);
    if (!step1.ok) return;

    const step2 = applyShopPurchase(600, { kairoShop: step1.nextShopState }, 'hat', 'flower_crown');
    assert.equal(step2.ok, true);
    if (!step2.ok) return;

    const step3 = applyShopPurchase(600, { kairoShop: step2.nextShopState }, 'aura', 'firefly_glade');
    assert.equal(step3.ok, true);
    if (!step3.ok) return;

    assert.equal(step3.nextShopState.equippedSkin, 'forest_fern');
    assert.equal(step3.nextShopState.equippedHat, 'flower_crown');
    assert.equal(step3.nextShopState.equippedAura, 'firefly_glade');
    assert.equal(step3.availablePoints, 600 - (100 + 190 + 120));
  });
});
