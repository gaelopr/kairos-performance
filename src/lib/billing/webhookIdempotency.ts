import { withUserKeyLock } from '../security/http.ts';

export type WebhookProvider = 'paddle' | 'stripe' | 'paypal' | 'revenuecat';

export interface WebhookClaimInput {
  eventId: string;
  provider: WebhookProvider;
  eventType: string;
  payloadSummary?: Record<string, unknown>;
}

export interface WebhookClaimResult {
  claimed: boolean;
  claimRecordId?: number;
}

export interface WebhookFinalizeInput {
  eventId: string;
  claimRecordId?: number;
  userId: number | null;
  payloadSummary?: Record<string, unknown>;
}

export interface WebhookReleaseInput {
  eventId: string;
  claimRecordId?: number;
}

export interface WebhookEventStore {
  tryClaim: (input: WebhookClaimInput) => Promise<WebhookClaimResult>;
  finalizeClaim: (input: WebhookFinalizeInput) => Promise<void>;
  releaseClaim: (input: WebhookReleaseInput) => Promise<void>;
}

export interface WebhookProcessOutcome<TExtra extends Record<string, unknown> = Record<string, never>> {
  userId: number | null;
  payloadSummary?: Record<string, unknown>;
  result?: TExtra;
}

export type IdempotentWebhookResponse<TExtra extends Record<string, unknown> = Record<string, never>> =
  | { received: true; duplicate: true }
  | ({ received: true; duplicate: false; eventType: string } & TExtra);

/**
 * Atomically claims a webhook event before side effects execute.
 * - Duplicate concurrent or sequential deliveries return `{ received: true, duplicate: true }` without running side effects.
 * - Transient processing failures release the claim so the payment provider can safely retry.
 */
export async function runIdempotentWebhook<TExtra extends Record<string, unknown> = Record<string, never>>(params: {
  eventId: string;
  provider: WebhookProvider;
  eventType: string;
  initialSummary?: Record<string, unknown>;
  store: WebhookEventStore;
  process: () => Promise<WebhookProcessOutcome<TExtra>>;
}): Promise<IdempotentWebhookResponse<TExtra>> {
  return withUserKeyLock(`webhook:${params.eventId}`, async () => {
    const claim = await params.store.tryClaim({
      eventId: params.eventId,
      provider: params.provider,
      eventType: params.eventType,
      payloadSummary: {
        ...(params.initialSummary ?? {}),
        status: 'processing',
      },
    });

    if (!claim.claimed) {
      return { received: true, duplicate: true };
    }

    try {
      const outcome = await params.process();
      await params.store.finalizeClaim({
        eventId: params.eventId,
        claimRecordId: claim.claimRecordId,
        userId: outcome.userId,
        payloadSummary: {
          ...(params.initialSummary ?? {}),
          ...(outcome.payloadSummary ?? {}),
          status: 'processed',
        },
      });
      return {
        received: true,
        duplicate: false,
        eventType: params.eventType,
        ...(outcome.result ?? ({} as TExtra)),
      };
    } catch (error) {
      await params.store
        .releaseClaim({
          eventId: params.eventId,
          claimRecordId: claim.claimRecordId,
        })
        .catch(() => undefined);
      throw error;
    }
  });
}
