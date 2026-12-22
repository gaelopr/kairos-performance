import { z } from 'zod';

export const AI_DAILY_QUOTA_FREE = 15;
export const AI_DAILY_QUOTA_PRO = 150;

export const feedbackSubmissionSchema = z.object({
  category: z.enum(['bug', 'feature', 'question']).default('bug'),
  message: z.string().trim().min(5, 'Message must be at least 5 characters.').max(2000),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  pagePath: z.string().trim().max(160).optional().default('/'),
  contactEmail: z
    .union([z.string().trim().email('Please provide a valid email address.').max(180), z.literal('')])
    .optional()
    .default(''),
});

export const feedbackStatusUpdateSchema = z.object({
  status: z.enum(['open', 'resolved']),
});

export const telemetryEventSchema = z.object({
  kind: z.enum(['error', 'event']),
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z0-9_.:-]+$/),
  message: z.string().trim().max(400).optional().default(''),
  path: z.string().trim().max(160).optional().default('/'),
});

export function resolveCanonicalOrigin(
  appUrl: string | undefined,
  reqProto: string | undefined,
  reqHost: string | undefined
): string {
  const cleanedEnv = (appUrl || '').trim().replace(/\/+$/, '');
  if (cleanedEnv) {
    try {
      const parsed = new URL(cleanedEnv);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // Fall through to request-derived origin
    }
  }
  const safeHost = (reqHost || '').trim().replace(/[^a-zA-Z0-9.:[\]-]/g, '');
  if (!safeHost) {
    return 'http://localhost:3000';
  }
  const protoHeader = ((reqProto || 'https').split(',')[0] ?? 'https').trim().toLowerCase();
  const isLocal =
    safeHost.startsWith('localhost') ||
    safeHost.startsWith('127.0.0.1') ||
    safeHost.startsWith('0.0.0.0');
  const proto = protoHeader === 'http' && isLocal ? 'http' : 'https';
  return `${proto}://${safeHost}`;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(origin: string, lastModIsoDate?: string): string {
  const safeOrigin = origin.replace(/\/+$/, '');
  const lastMod = (lastModIsoDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const loc = escapeXml(`${safeOrigin}/`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${loc}</loc>`,
    `    <lastmod>${escapeXml(lastMod)}</lastmod>`,
    '    <changefreq>weekly</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>',
    '</urlset>',
    '',
  ].join('\n');
}

export function buildRobotsTxt(origin: string): string {
  const safeOrigin = origin.replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    `Sitemap: ${safeOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export interface DailyAiQuotaResult {
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
  resetAtIso: string;
}

export interface DailyAiQuotaOptions {
  freeLimit?: number;
  proLimit?: number;
  nowFn?: () => Date;
}

export function createDailyAiQuotaTracker(options: DailyAiQuotaOptions = {}) {
  const freeLimit = Math.max(1, options.freeLimit ?? AI_DAILY_QUOTA_FREE);
  const proLimit = Math.max(freeLimit, options.proLimit ?? AI_DAILY_QUOTA_PRO);
  const nowFn = options.nowFn ?? (() => new Date());
  const counts = new Map<string, number>();

  function getUtcDayContext() {
    const now = nowFn();
    const dayKey = now.toISOString().slice(0, 10);
    const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
    return { dayKey, resetAtIso: tomorrow.toISOString() };
  }

  function pruneOldDays(currentDayKey: string) {
    if (counts.size < 250) return;
    for (const key of counts.keys()) {
      if (!key.startsWith(`${currentDayKey}:`)) {
        counts.delete(key);
      }
    }
  }

  function consume(userId: number | string, isPro: boolean): DailyAiQuotaResult {
    const { dayKey, resetAtIso } = getUtcDayContext();
    pruneOldDays(dayKey);
    const limit = isPro ? proLimit : freeLimit;
    const bucketKey = `${dayKey}:${userId}`;
    const current = counts.get(bucketKey) ?? 0;
    if (current >= limit) {
      return {
        allowed: false,
        used: current,
        limit,
        remaining: 0,
        resetAtIso,
      };
    }
    const next = current + 1;
    counts.set(bucketKey, next);
    return {
      allowed: true,
      used: next,
      limit,
      remaining: Math.max(0, limit - next),
      resetAtIso,
    };
  }

  function getLimits() {
    return { freeLimit, proLimit };
  }

  return { consume, getLimits };
}

export type BillingMode = 'live' | 'sandbox' | 'missing';

export function detectPaddleMode(env: NodeJS.ProcessEnv): BillingMode {
  const hasKey = Boolean((env.PADDLE_API_KEY || '').trim() && (env.PADDLE_CLIENT_TOKEN || env.VITE_PADDLE_CLIENT_TOKEN || '').trim());
  if (!hasKey) return 'missing';
  const rawEnv = (env.PADDLE_ENVIRONMENT || env.VITE_PADDLE_ENVIRONMENT || 'sandbox').trim().toLowerCase();
  return rawEnv === 'production' || rawEnv === 'live' ? 'live' : 'sandbox';
}

export function detectPayPalMode(env: NodeJS.ProcessEnv): BillingMode {
  const hasCreds = Boolean((env.PAYPAL_CLIENT_ID || '').trim() && (env.PAYPAL_CLIENT_SECRET || '').trim());
  if (!hasCreds) return 'missing';
  const rawEnv = (env.PAYPAL_ENVIRONMENT || env.PAYPAL_MODE || 'sandbox').trim().toLowerCase();
  return rawEnv === 'live' || rawEnv === 'production' ? 'live' : 'sandbox';
}

export function sanitizeTelemetryText(input: string): string {
  // Redact obvious token/email patterns before persisting diagnostics
  return input
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .slice(0, 400);
}
