import assert from 'node:assert/strict';
import test from 'node:test';
import {
  adRewardClaimSchema,
  customFoodCreateSchema,
  nutritionCreateSchema,
  updateCreatorPayoutSchema,
} from '../schemas.ts';

test('adRewardClaimSchema enforces watchedSeconds bounds and valid placements', () => {
  const valid = adRewardClaimSchema.safeParse({
    placement: 'nutrition',
    watchedSeconds: 15,
  });
  assert.equal(valid.success, true);

  const tooShort = adRewardClaimSchema.safeParse({
    placement: 'dashboard',
    watchedSeconds: 5,
  });
  assert.equal(tooShort.success, false);

  const invalidPlacement = adRewardClaimSchema.safeParse({
    placement: 'unknown_slot',
    watchedSeconds: 15,
  });
  assert.equal(invalidPlacement.success, false);
});

test('updateCreatorPayoutSchema validates paypal email and manual payout details', () => {
  const validPaypal = updateCreatorPayoutSchema.safeParse({
    payoutMethod: 'paypal',
    payoutDestination: 'creator@example.com',
  });
  assert.equal(validPaypal.success, true);

  const invalidPaypal = updateCreatorPayoutSchema.safeParse({
    payoutMethod: 'paypal',
    payoutDestination: 'not-an-email',
  });
  assert.equal(invalidPaypal.success, false);

  const shortManual = updateCreatorPayoutSchema.safeParse({
    payoutMethod: 'manual',
    payoutDestination: 'ab',
  });
  assert.equal(shortManual.success, false);

  const validManual = updateCreatorPayoutSchema.safeParse({
    payoutMethod: 'manual',
    payoutDestination: 'CLABE 012345678901234567',
  });
  assert.equal(validManual.success, true);
});

test('nutritionCreateSchema and customFoodCreateSchema reject invalid values', () => {
  const okFood = customFoodCreateSchema.safeParse({
    name: 'Bowl de quinoa',
    calories: 340,
    proteinG: 14,
    carbsG: 48,
    fatG: 9,
  });
  assert.equal(okFood.success, true);

  const negativeCal = nutritionCreateSchema.safeParse({
    loggedOn: '2026-12-02',
    mealType: 'lunch',
    foodName: 'Soup',
    calories: -50,
  });
  assert.equal(negativeCal.success, false);
});
