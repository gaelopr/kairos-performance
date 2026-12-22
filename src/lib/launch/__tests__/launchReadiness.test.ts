import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildRobotsTxt,
  buildSitemapXml,
  createDailyAiQuotaTracker,
  detectPaddleMode,
  detectPayPalMode,
  feedbackSubmissionSchema,
  resolveCanonicalOrigin,
  sanitizeTelemetryText,
  telemetryEventSchema,
} from '../seoAndQuota.ts';

test('resolveCanonicalOrigin prefers valid APP_URL and upgrades non-local host to https', () => {
  assert.equal(
    resolveCanonicalOrigin('https://kairosperformance.app/', 'http', 'localhost:3000'),
    'https://kairosperformance.app'
  );
  assert.equal(
    resolveCanonicalOrigin('', 'http', 'kairos.example.com'),
    'https://kairos.example.com'
  );
  assert.equal(
    resolveCanonicalOrigin('', 'http', 'localhost:3000'),
    'http://localhost:3000'
  );
});

test('buildSitemapXml and buildRobotsTxt emit canonical absolute URLs', () => {
  const xml = buildSitemapXml('https://kairosperformance.app', '2026-12-21');
  assert.match(xml, /<loc>https:\/\/kairosperformance\.app\/<\/loc>/);
  assert.match(xml, /<lastmod>2026-12-21<\/lastmod>/);

  const robots = buildRobotsTxt('https://kairosperformance.app');
  assert.match(robots, /Disallow: \/api\//);
  assert.match(robots, /Sitemap: https:\/\/kairosperformance\.app\/sitemap\.xml/);
});

test('createDailyAiQuotaTracker enforces Free vs Pro limits and resets on UTC day rollover', () => {
  let now = new Date('2026-12-21T23:55:00.000Z');
  const tracker = createDailyAiQuotaTracker({
    freeLimit: 2,
    proLimit: 4,
    nowFn: () => now,
  });

  assert.equal(tracker.consume(10, false).allowed, true);
  assert.equal(tracker.consume(10, false).allowed, true);
  const blockedFree = tracker.consume(10, false);
  assert.equal(blockedFree.allowed, false);
  assert.equal(blockedFree.remaining, 0);
  assert.equal(blockedFree.limit, 2);

  // Same user upgraded to Pro gets higher daily cap
  assert.equal(tracker.consume(10, true).allowed, true);

  // Next UTC day resets bucket
  now = new Date('2026-12-22T00:05:00.000Z');
  const afterReset = tracker.consume(10, false);
  assert.equal(afterReset.allowed, true);
  assert.equal(afterReset.used, 1);
});

test('billing mode detectors classify missing, sandbox, and live environments', () => {
  assert.equal(detectPaddleMode({}), 'missing');
  assert.equal(
    detectPaddleMode({ PADDLE_API_KEY: 'k', PADDLE_CLIENT_TOKEN: 't' }),
    'sandbox'
  );
  assert.equal(
    detectPaddleMode({ PADDLE_API_KEY: 'k', PADDLE_CLIENT_TOKEN: 't', PADDLE_ENVIRONMENT: 'production' }),
    'live'
  );

  assert.equal(detectPayPalMode({}), 'missing');
  assert.equal(
    detectPayPalMode({ PAYPAL_CLIENT_ID: 'id', PAYPAL_CLIENT_SECRET: 'sec' }),
    'sandbox'
  );
  assert.equal(
    detectPayPalMode({ PAYPAL_CLIENT_ID: 'id', PAYPAL_CLIENT_SECRET: 'sec', PAYPAL_MODE: 'live' }),
    'live'
  );
});

test('feedback and telemetry schemas validate input and redact secrets/emails', () => {
  const validFeedback = feedbackSubmissionSchema.safeParse({
    category: 'bug',
    message: 'Button clipped on narrow viewport',
    rating: 4,
    pagePath: '/settings',
    contactEmail: 'user@example.com',
  });
  assert.equal(validFeedback.success, true);

  const shortFeedback = feedbackSubmissionSchema.safeParse({
    category: 'bug',
    message: 'hi',
  });
  assert.equal(shortFeedback.success, false);

  const validEvent = telemetryEventSchema.safeParse({
    kind: 'error',
    name: 'boundary_view:Dashboard',
    message: 'TypeError with Bearer abc.def.ghi from alice@example.com',
    path: '/',
  });
  assert.equal(validEvent.success, true);

  const cleaned = sanitizeTelemetryText('Bearer secret.token.123 alice@example.com');
  assert.doesNotMatch(cleaned, /secret\.token\.123/);
  assert.doesNotMatch(cleaned, /alice@example\.com/);
  assert.match(cleaned, /\[redacted\]/);
  assert.match(cleaned, /\[email\]/);
});
