import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSlidingWindowRateLimiter,
  parsePositiveIntId,
  resolveSafeAppOrigin,
  safeExternalHttpUrl,
  withUserKeyLock,
} from '../http.ts';
import {
  accountImportSchema,
  claimQuestSchema,
  goalUpdateSchema,
  holdingUpdateSchema,
  mealPlanCreateSchema,
  readingSessionCreateSchema,
  savingsGoalUpdateSchema,
  workoutProgramCreateSchema,
} from '../../validation/schemas.ts';

test('parsePositiveIntId accepts positive 32-bit integers and rejects invalid/negative/zero IDs', () => {
  assert.equal(parsePositiveIntId('1'), 1);
  assert.equal(parsePositiveIntId(42), 42);
  assert.equal(parsePositiveIntId('2147483647'), 2147483647);

  assert.equal(parsePositiveIntId('0'), null);
  assert.equal(parsePositiveIntId('-5'), null);
  assert.equal(parsePositiveIntId('1.5'), null);
  assert.equal(parsePositiveIntId('abc'), null);
  assert.equal(parsePositiveIntId('2147483648'), null);
  assert.equal(parsePositiveIntId(null), null);
});

test('safeExternalHttpUrl blocks dangerous URI schemes while preserving safe HTTP(S) and relative paths', () => {
  assert.equal(safeExternalHttpUrl('https://checkout.stripe.com/pay/cs_test_123'), 'https://checkout.stripe.com/pay/cs_test_123');
  assert.equal(safeExternalHttpUrl('http://localhost:3000/settings'), 'http://localhost:3000/settings');
  assert.equal(safeExternalHttpUrl('/settings?billing=success'), '/settings?billing=success');

  assert.equal(safeExternalHttpUrl('javascript:alert(1)'), '');
  assert.equal(safeExternalHttpUrl('  JAVASCRIPT:alert(1) '), '');
  assert.equal(safeExternalHttpUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(safeExternalHttpUrl('vbscript:msgbox(1)'), '');
  assert.equal(safeExternalHttpUrl('//evil.example/redirect'), '');
  assert.equal(safeExternalHttpUrl(''), '');
  assert.equal(safeExternalHttpUrl(null), '');
});

test('resolveSafeAppOrigin ignores spoofed host headers and MY_APP_URL placeholder', () => {
  const prevAppUrl = process.env.APP_URL;
  const prevAllowed = process.env.ALLOWED_APP_HOSTS;
  try {
    process.env.APP_URL = 'MY_APP_URL';
    delete process.env.ALLOWED_APP_HOSTS;

    const spoofedReq = {
      headers: {
        'x-forwarded-host': 'evil-attacker.com',
        'x-forwarded-proto': 'https',
      },
      protocol: 'https',
      get: () => 'evil-attacker.com',
    };
    assert.equal(resolveSafeAppOrigin(spoofedReq, 3000), 'http://localhost:3000');

    const runAppReq = {
      headers: {
        'x-forwarded-host': 'kairos-preview-xyz.us-west1.run.app',
        'x-forwarded-proto': 'http',
      },
      protocol: 'http',
      get: () => 'kairos-preview-xyz.us-west1.run.app',
    };
    assert.equal(
      resolveSafeAppOrigin(runAppReq, 3000),
      'https://kairos-preview-xyz.us-west1.run.app'
    );

    process.env.ALLOWED_APP_HOSTS = 'app.kairosfit.example';
    const customHostReq = {
      headers: { 'x-forwarded-host': 'app.kairosfit.example' },
      protocol: 'https',
      get: () => 'app.kairosfit.example',
    };
    assert.equal(resolveSafeAppOrigin(customHostReq, 3000), 'https://app.kairosfit.example');

    process.env.APP_URL = 'https://prod.kairosfit.example/app';
    assert.equal(resolveSafeAppOrigin(spoofedReq, 3000), 'https://prod.kairosfit.example');
  } finally {
    if (prevAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = prevAppUrl;
    if (prevAllowed === undefined) delete process.env.ALLOWED_APP_HOSTS;
    else process.env.ALLOWED_APP_HOSTS = prevAllowed;
  }
});

test('createSlidingWindowRateLimiter enforces per-identity limits and sets Retry-After on 429', () => {
  const limiter = createSlidingWindowRateLimiter({
    windowMs: 60_000,
    maxRequests: 2,
    keyPrefix: 'test',
    message: 'Rate limit exceeded',
  });

  const makeRes = () => {
    const headers: Record<string, string> = {};
    let statusCode = 200;
    let body: unknown = null;
    return {
      setHeader(k: string, v: string) {
        headers[k] = v;
      },
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(payload: unknown) {
        body = payload;
        return this;
      },
      get statusCode() {
        return statusCode;
      },
      get headers() {
        return headers;
      },
      get body() {
        return body;
      },
    };
  };

  let nextCalls = 0;
  const reqUser1 = { dbUser: { id: 101 }, ip: '127.0.0.1' } as any;
  const reqUser2 = { dbUser: { id: 202 }, ip: '127.0.0.1' } as any;

  limiter(reqUser1, makeRes() as any, () => {
    nextCalls++;
  });
  limiter(reqUser1, makeRes() as any, () => {
    nextCalls++;
  });

  const blockedRes = makeRes();
  limiter(reqUser1, blockedRes as any, () => {
    nextCalls++;
  });
  assert.equal(nextCalls, 2);
  assert.equal(blockedRes.statusCode, 429);
  assert.ok(Number(blockedRes.headers['Retry-After']) >= 1);

  // Separate user is unaffected
  limiter(reqUser2, makeRes() as any, () => {
    nextCalls++;
  });
  assert.equal(nextCalls, 3);
});

test('withUserKeyLock serializes concurrent critical-section calls for the same key', async () => {
  let active = 0;
  let maxConcurrent = 0;
  const order: number[] = [];

  await Promise.all(
    [1, 2, 3].map((n) =>
      withUserKeyLock('user:99:quest', async () => {
        active += 1;
        maxConcurrent = Math.max(maxConcurrent, active);
        await new Promise((r) => setTimeout(r, 10));
        order.push(n);
        active -= 1;
      })
    )
  );

  assert.equal(maxConcurrent, 1);
  assert.deepEqual(order, [1, 2, 3]);
});

test('strict Zod schemas reject non-finite numbers, invalid dates, extra keys, and oversized payloads', () => {
  assert.equal(goalUpdateSchema.safeParse({ currentValue: Number.POSITIVE_INFINITY }).success, false);
  assert.equal(goalUpdateSchema.safeParse({ currentValue: 10, userId: 999 }).success, false);
  assert.equal(goalUpdateSchema.safeParse({ currentValue: 10, status: 'active' }).success, true);

  assert.equal(savingsGoalUpdateSchema.safeParse({}).success, false);
  assert.equal(savingsGoalUpdateSchema.safeParse({ currentAmountCents: -1 }).success, false);
  assert.equal(savingsGoalUpdateSchema.safeParse({ currentAmountCents: 50000 }).success, true);
  assert.equal(savingsGoalUpdateSchema.safeParse({ currentAmountCents: 50.5 }).success, false);

  assert.equal(holdingUpdateSchema.safeParse({ quantity: 0 }).success, false);
  assert.equal(holdingUpdateSchema.safeParse({ currentPriceCents: 12050 }).success, true);
  assert.equal(holdingUpdateSchema.safeParse({ currentPriceCents: 120.5 }).success, false);

  assert.equal(
    workoutProgramCreateSchema.safeParse({
      name: 'Push Pull',
      scheduleJson: new Array(20).fill({ day: 'Mon', exercises: [] }),
    }).success,
    false
  );
  assert.equal(
    mealPlanCreateSchema.safeParse({
      mealName: 'Chicken Rice',
      calories: 650,
      proteinG: Number.NaN,
    }).success,
    false
  );

  assert.equal(readingSessionCreateSchema.safeParse({ pagesRead: 0 }).success, false);
  assert.equal(readingSessionCreateSchema.safeParse({ pagesRead: 25 }).success, true);

  assert.equal(claimQuestSchema.safeParse({ date: '12-02-2026' }).success, false);
  assert.equal(claimQuestSchema.safeParse({ date: '2026-12-02' }).success, true);

  assert.equal(
    accountImportSchema.safeParse({ customFoods: new Array(101).fill({}) }).success,
    false
  );
});
