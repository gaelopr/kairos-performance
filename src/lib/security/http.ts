import type { NextFunction, Request, Response } from 'express';

export function parsePositiveIntId(raw: unknown): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0 || num > 2_147_483_647) {
    return null;
  }
  return num;
}

export function safeExternalHttpUrl(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

const DEFAULT_ALLOWED_HOST_PATTERNS: RegExp[] = [
  /^localhost(?::\d{1,5})?$/i,
  /^127\.0\.0\.1(?::\d{1,5})?$/,
  /^\[::1\](?::\d{1,5})?$/,
  /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.run\.app(?::\d{1,5})?$/i,
  /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.aistudio\.google\.com(?::\d{1,5})?$/i,
  /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.web\.app(?::\d{1,5})?$/i,
  /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.firebaseapp\.com(?::\d{1,5})?$/i,
];

function isValidConfiguredAppUrl(raw: string | undefined): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed === 'MY_APP_URL') return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

function isAllowedHostHeader(hostCandidate: string): boolean {
  const host = hostCandidate.trim();
  if (!host || host.length > 253) return false;
  if (/[\s/@\\?#\r\n]/.test(host)) return false;

  const extraHosts = (process.env.ALLOWED_APP_HOSTS || '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (extraHosts.includes(host.toLowerCase())) {
    return true;
  }

  return DEFAULT_ALLOWED_HOST_PATTERNS.some((pattern) => pattern.test(host));
}

export function resolveSafeAppOrigin(
  req: {
    headers: Record<string, string | string[] | undefined>;
    protocol?: string;
    get: (name: string) => unknown;
  },
  fallbackPort = 3000
): string {
  const configuredOrigin = isValidConfiguredAppUrl(process.env.APP_URL);
  if (configuredOrigin) {
    return configuredOrigin;
  }

  const forwardedProtoRaw = req.headers['x-forwarded-proto'];
  const protoFirst = Array.isArray(forwardedProtoRaw)
    ? forwardedProtoRaw[0]
    : typeof forwardedProtoRaw === 'string'
      ? forwardedProtoRaw.split(',')[0]
      : '';
  const cleanProto = (protoFirst || req.protocol || 'https').trim().toLowerCase();
  const proto = cleanProto === 'http' || cleanProto === 'https' ? cleanProto : 'https';

  const forwardedHostRaw = req.headers['x-forwarded-host'];
  const hostFirst = Array.isArray(forwardedHostRaw)
    ? forwardedHostRaw[0]
    : typeof forwardedHostRaw === 'string'
      ? forwardedHostRaw.split(',')[0]
      : '';
  const rawHostHeader = req.get('host');
  const directHost = typeof rawHostHeader === 'string' ? rawHostHeader : '';
  const candidateHost = (hostFirst || directHost).trim();

  if (candidateHost && isAllowedHostHeader(candidateHost)) {
    const isLoopback =
      candidateHost.startsWith('localhost') ||
      candidateHost.startsWith('127.0.0.1') ||
      candidateHost.startsWith('[::1]');
    const effectiveProto = isLoopback ? proto : 'https';
    try {
      return new URL(`${effectiveProto}://${candidateHost}`).origin;
    } catch {
      return `http://localhost:${fallbackPort}`;
    }
  }

  return `http://localhost:${fallbackPort}`;
}

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
  message?: string;
}

export function createSlidingWindowRateLimiter(options: RateLimitOptions) {
  const hits = new Map<string, number[]>();

  return (req: Request & { dbUser?: { id: number } }, res: Response, next: NextFunction) => {
    const now = Date.now();
    const cutoff = now - options.windowMs;
    const identity = req.dbUser?.id ? `u:${req.dbUser.id}` : `ip:${req.ip || 'unknown'}`;
    const key = `${options.keyPrefix}:${identity}`;

    const prev = hits.get(key) ?? [];
    const recent = prev.filter((ts) => ts > cutoff);

    if (recent.length >= options.maxRequests) {
      const oldestInWindow = recent[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + options.windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: options.message || 'Too many requests. Please wait a moment and try again.',
        retryAfterSeconds: retryAfterSec,
      });
    }

    recent.push(now);
    hits.set(key, recent);

    if (hits.size > 5000) {
      for (const [entryKey, timestamps] of hits.entries()) {
        const lastTs = timestamps[timestamps.length - 1];
        if (lastTs === undefined || lastTs <= cutoff) {
          hits.delete(entryKey);
        }
      }
    }

    next();
  };
}

const activeLocks = new Map<string, Promise<unknown>>();

export async function withUserKeyLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const previous = activeLocks.get(key) ?? Promise.resolve();
  let releaseCurrent!: () => void;
  const currentDone = new Promise<void>((resolve) => {
    releaseCurrent = resolve;
  });
  const chained = previous.then(() => currentDone);
  activeLocks.set(key, chained);

  await previous.catch(() => undefined);
  try {
    return await fn();
  } finally {
    releaseCurrent();
    if (activeLocks.get(key) === chained) {
      activeLocks.delete(key);
    }
  }
}
