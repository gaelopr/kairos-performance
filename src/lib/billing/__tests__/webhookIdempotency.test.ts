import assert from 'node:assert/strict';
import test from 'node:test';
import { billingEvents } from '../../../db/schema.ts';
import {
  runIdempotentWebhook,
  type WebhookEventStore,
} from '../webhookIdempotency.ts';
import { withUserKeyLock } from '../../security/http.ts';

interface StoredBillingRow {
  id: number;
  eventId: string;
  provider: string;
  eventType: string;
  userId: number | null;
  payloadSummary: Record<string, unknown>;
}

function createInMemoryWebhookStore(): {
  store: WebhookEventStore;
  rows: Map<string, StoredBillingRow>;
} {
  const rows = new Map<string, StoredBillingRow>();
  let nextId = 1;

  const store: WebhookEventStore = {
    async tryClaim(input) {
      if (rows.has(input.eventId)) {
        return { claimed: false };
      }
      const id = nextId++;
      rows.set(input.eventId, {
        id,
        eventId: input.eventId,
        provider: input.provider,
        eventType: input.eventType,
        userId: null,
        payloadSummary: input.payloadSummary ?? {},
      });
      return { claimed: true, claimRecordId: id };
    },
    async finalizeClaim(input) {
      const existing = rows.get(input.eventId);
      if (!existing) return;
      if (input.claimRecordId && existing.id !== input.claimRecordId) return;
      existing.userId = input.userId;
      existing.payloadSummary = input.payloadSummary ?? {};
    },
    async releaseClaim(input) {
      const existing = rows.get(input.eventId);
      if (!existing) return;
      if (input.claimRecordId && existing.id !== input.claimRecordId) return;
      rows.delete(input.eventId);
    },
  };

  return { store, rows };
}

test('billingEvents schema enforces non-null unique eventId for webhook deduplication', () => {
  assert.equal(billingEvents.eventId.notNull, true);
  assert.equal(billingEvents.eventId.isUnique, true);
  assert.equal(billingEvents.provider.notNull, true);
  assert.equal(billingEvents.eventType.notNull, true);
});

test('webhook idempotency claim serialized by key lock processes an event exactly once', async () => {
  const claimedEventIds = new Set<string>();
  let sideEffectsCount = 0;

  async function processWebhookOnce(eventId: string): Promise<{ duplicate: boolean }> {
    return withUserKeyLock(`webhook:${eventId}`, async () => {
      if (claimedEventIds.has(eventId)) {
        return { duplicate: true };
      }
      claimedEventIds.add(eventId);
      await new Promise((resolve) => setTimeout(resolve, 10));
      sideEffectsCount += 1;
      return { duplicate: false };
    });
  }

  const [first, second, third] = await Promise.all([
    processWebhookOnce('evt_stripe_idempotency_001'),
    processWebhookOnce('evt_stripe_idempotency_001'),
    processWebhookOnce('evt_stripe_idempotency_002'),
  ]);

  assert.equal(first.duplicate, false);
  assert.equal(second.duplicate, true);
  assert.equal(third.duplicate, false);
  assert.equal(sideEffectsCount, 2);
});

test('runIdempotentWebhook processes concurrent and sequential duplicate deliveries exactly once', async () => {
  const { store, rows } = createInMemoryWebhookStore();
  let subscriptionsUpdated = 0;

  const deliver = (eventId: string, userId: number) =>
    runIdempotentWebhook({
      eventId,
      provider: 'stripe',
      eventType: 'invoice.paid',
      initialSummary: { livemode: false },
      store,
      process: async () => {
        await new Promise((resolve) => setTimeout(resolve, 15));
        subscriptionsUpdated += 1;
        return {
          userId,
          payloadSummary: { invoiceId: 'in_123' },
        };
      },
    });

  // 3 parallel deliveries of evt_concurrent_1 + 1 distinct evt_concurrent_2
  const [a, b, c, d] = await Promise.all([
    deliver('evt_concurrent_1', 42),
    deliver('evt_concurrent_1', 42),
    deliver('evt_concurrent_1', 42),
    deliver('evt_concurrent_2', 99),
  ]);

  // Sequential replay afterwards
  const replay = await deliver('evt_concurrent_1', 42);

  const dupFlags = [a.duplicate, b.duplicate, c.duplicate];
  assert.equal(dupFlags.filter((v) => !v).length, 1);
  assert.equal(dupFlags.filter((v) => v).length, 2);
  assert.equal(d.duplicate, false);
  assert.equal(replay.duplicate, true);
  assert.equal(subscriptionsUpdated, 2);

  const stored = rows.get('evt_concurrent_1');
  assert.ok(stored);
  assert.equal(stored.userId, 42);
  assert.equal(stored.payloadSummary.status, 'processed');
  assert.equal(stored.payloadSummary.invoiceId, 'in_123');
});

test('runIdempotentWebhook releases claim on transient failure so provider retry succeeds', async () => {
  const { store, rows } = createInMemoryWebhookStore();
  let attempt = 0;
  let completedEffects = 0;

  await assert.rejects(
    () =>
      runIdempotentWebhook({
        eventId: 'pp_WH_TRANSIENT_01',
        provider: 'paypal',
        eventType: 'PAYMENT.SALE.COMPLETED',
        store,
        process: async () => {
          attempt += 1;
          throw new Error('Upstream PayPal API 503');
        },
      }),
    /Upstream PayPal API 503/
  );

  // Claim must be released after failure
  assert.equal(rows.has('pp_WH_TRANSIENT_01'), false);

  const retryResult = await runIdempotentWebhook({
    eventId: 'pp_WH_TRANSIENT_01',
    provider: 'paypal',
    eventType: 'PAYMENT.SALE.COMPLETED',
    store,
    process: async () => {
      attempt += 1;
      completedEffects += 1;
      return {
        userId: 7,
        result: { userMatched: true },
      };
    },
  });

  assert.equal(retryResult.duplicate, false);
  assert.equal(attempt, 2);
  assert.equal(completedEffects, 1);
  assert.equal(rows.get('pp_WH_TRANSIENT_01')?.userId, 7);
  assert.equal(rows.get('pp_WH_TRANSIENT_01')?.payloadSummary.status, 'processed');
});
