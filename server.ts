import crypto from 'node:crypto';
import dotenv from 'dotenv';
dotenv.config();

import express, { type NextFunction, type Response } from 'express';
import compression from 'compression';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { and, desc, eq, ne, or } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { createPool, db } from './src/db/index.ts';
import {
  affiliateCreators,
  billingEvents,
  bodyMeasurements,
  books,
  budgets,
  contentReports,
  dailyAffirmations,
  debtAccounts,
  exercises,
  foodItems,
  friendNudges,
  friendships,
  goals,
  habitCompletions,
  habits,
  investmentHoldings,
  journalEntries,
  mealPlans,
  milestones,
  netWorthItems,
  nutritionEntries,
  profiles,
  readingSessions,
  recipes,
  recurringTransactions,
  referralAttributions,
  savingsGoals,
  sleepEntries,
  studySessions,
  tasks,
  transactions,
  userPreferences,
  users,
  webauthnCredentials,
  weeklyReviews,
  workSessions,
  workoutPrograms,
  workoutSets,
  workouts,
} from './src/db/schema.ts';
import { type AuthRequest, requireAuth, requireVerifiedEmail } from './src/middleware/auth.ts';
import {
  getAssistantCheckInWorkspacePatch,
  getBillingPatchData,
  getBootstrapData,
  getDefaultPortfolioId,
  getFullAccountExportData,
  getPaginatedBodyMeasurements,
  getPaginatedMentalSessions,
  getPaginatedNutritionEntries,
  getPaginatedTransactions,
  getPaginatedWorkouts,
  getScopedWorkspaceHistory,
  getSettingsPatchData,
  getSocialPatchData,
  getWorkspaceSummaryData,
  recordProgressEvent,
  syncUserAchievements,
  verifyAiCoachAccessForUser,
  verifyCustomFoodLimitForFreePlan,
  verifyCustomRecipeLimitForFreePlan,
  verifyGoalLimitForFreePlan,
  verifyHabitLimitForFreePlan,
} from './src/services/progress-data.ts';
import {
  accountImportSchema,
  addFriendSchema,
  adRewardClaimSchema,
  adminCreateCreatorSchema,
  adminMarkPayoutPaidSchema,
  adminRunPayoutsSchema,
  adminUpdateCreatorSchema,
  bookCreateSchema,
  budgetCreateSchema,
  claimQuestSchema,
  completedFlagSchema,
  customExerciseCreateSchema,
  customFoodCreateSchema,
  dailyAffirmationUpsertSchema,
  debtAccountCreateSchema,
  debtAccountUpdateSchema,
  debtPayoffConfigSchema,
  enrollAffiliatePartnerSchema,
  goalCreateSchema,
  goalUpdateSchema,
  habitCreateSchema,
  habitToggleSchema,
  habitUpdateSchema,
  historyPaginationQuerySchema,
  holdingCreateSchema,
  holdingUpdateSchema,
  journalEntryCreateSchema,
  journalEntryUpdateSchema,
  kairoShopEquipSchema,
  kairoShopPurchaseSchema,
  mealPlanCreateSchema,
  measurementCreateSchema,
  mentalSessionHistoryQuerySchema,
  milestoneCreateSchema,
  moderationReportSchema,
  nativeMobileSyncSchema,
  netWorthItemSchema,
  netWorthItemUpdateSchema,
  nudgeFriendSchema,
  nutritionAnalyzeSchema,
  nutritionBatchCreateSchema,
  nutritionClearSchema,
  nutritionCreateSchema,
  nutritionUpdateSchema,
  onboardingSchema,
  paddleCheckoutCreateSchema,
  paddleTransactionVerifySchema,
  paypalCheckoutCreateSchema,
  paypalSubscriptionVerifySchema,
  readingSessionCreateSchema,
  recipeCreateSchema,
  recurringRuleCreateSchema,
  recurringRuleUpdateSchema,
  redeemCreatorCodeSchema,
  savingsGoalCreateSchema,
  savingsGoalUpdateSchema,
  settingsUpdateSchema,
  sleepEntryCreateSchema,
  smartAssistantInputSchema,
  stripeCheckoutCreateSchema,
  stripeCheckoutVerifySchema,
  stripeExpressSubscriptionCreateSchema,
  stripeSubscriptionVerifySchema,
  studySessionCreateSchema,
  taskCreateSchema,
  transactionCreateSchema,
  updateCreatorPayoutSchema,
  webauthnAuthVerifySchema,
  webauthnRegisterOptionsSchema,
  webauthnRegisterVerifySchema,
  weeklyBriefingRequestSchema,
  weeklyReviewCreateSchema,
  workoutCreateSchema,
  workoutProgramCreateSchema,
  workoutProgramUpdateSchema,
  workSessionCreateSchema,
  workspaceHistoryQuerySchema,
} from './src/lib/validation/schemas.ts';
import {
  inferDebtTermsForLiability,
} from './src/lib/economic/debtPayoff.ts';
import { normalizeDashboardLayout } from './src/lib/dashboard/widgets.ts';
import {
  createSlidingWindowRateLimiter,
  parsePositiveIntId,
  resolveSafeAppOrigin,
  withUserKeyLock,
} from './src/lib/security/http.ts';
import { extractBearerToken } from './src/lib/security/authToken.ts';
import {
  bufferToBase64Url,
  consumeWebAuthnChallenge,
  issueWebAuthnChallenge,
  resolveWebAuthnRpAndOrigins,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from './src/lib/security/webauthn.ts';
import {
  cancelPayPalSubscriptionForUser,
  createPaddleCheckoutTransaction,
  createPaddlePortalSession,
  createPayPalSubscriptionCheckout,
  createStripeCheckoutSession,
  createStripeExpressSubscriptionIntent,
  createStripePortalSession,
  getBillingCapabilities,
  getUserSubscriptionSummary,
  handlePaddleWebhook,
  handlePayPalWebhook,
  handleRevenueCatWebhook,
  handleStripeWebhook,
  startSevenDayPreviewTrial,
  syncNativeMobileEntitlement,
  testSandboxConnections,
  verifyPaddleTransaction,
  verifyPayPalSubscriptionReturn,
  verifyStripeCheckoutSession,
  verifyStripeSubscriptionById,
} from './src/services/billing.ts';
import {
  createAffiliateCreatorRecord,
  createStripeConnectOnboardingUrl,
  enrollExistingUserAffiliate,
  exportAdminAffiliatePayoutsCsv,
  getAffiliatePortalSummary,
  isAdminEmail,
  listAdminAffiliatesWorkspace,
  markAffiliatePayoutBatchPaid,
  redeemCreatorCompCode,
  releaseAffiliateCommissionHold,
  runMonthlyAffiliatePayouts,
  sendAffiliateBatchViaPayPal,
  sendAffiliateBatchViaStripeConnect,
  updateAffiliateCreatorRecord,
  updateCreatorPayoutPreference,
  verifyCreatorStripeConnectStatus,
} from './src/services/affiliates.ts';
import { getPlanEntitlements, KAIROS_PRICING } from './src/lib/billing/plans.ts';
import { analyzeMealWithGemini, formatGeminiErrorMessage } from './src/services/nutrition-ai.ts';
import { analyzeReceiptWithGemini } from './src/services/receipt-ai.ts';
import { isValidBarcode, lookupOpenFoodFactsBarcode } from './src/services/barcode-lookup.ts';
import { runSmartAssistantCheckIn } from './src/services/smart-assistant.ts';
import { generateAiWeeklyBriefing } from './src/services/weekly-briefing.ts';
import {
  extractInviteUsernameFromInput,
  normalizeReferralCode,
  normalizeUsername,
} from './src/lib/retention/referrals.ts';
import {
  calculateTrainingXp,
  getRankProgressFromXp,
  type LeaderboardEntry,
} from './src/lib/workout/ranking.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { resolveInitialNextRunDate } from './src/lib/economic/recurringScheduler.ts';
import {
  listUserRecurringRules,
  processDueRecurringTransactions,
  runRecurringRuleNow,
  serializeRecurringRuleRow,
  sweepAllDueRecurringTransactions,
} from './src/services/recurring-scheduler.ts';
import { getOrCreateUser } from './src/db/users.ts';
import {
  AD_REWARD_XP,
  DAILY_AD_REWARD_LIMIT,
  DAILY_AI_SCAN_UNLOCK_LIMIT,
  evaluateDailyAdRewardQuota,
  getDailyAiScanUnlockProgress,
} from './src/lib/ads/adConfig.ts';
import { computeXpSummary } from './src/lib/gamification/xpAndQuests.ts';
import { applyShopEquip, applyShopPurchase } from './src/lib/gamification/kairoShop.ts';
import type { BootstrapPayload } from './src/types/domain.ts';
import {
  addMonthsIso,
  dayKeyForUser,
  hourForUser,
  monthKeyForUser,
  resolveValidTimeZone,
  shiftIsoDate,
  startOfWeekIso,
} from './src/lib/utils/day.ts';
import { sumCents } from './src/lib/utils/money.ts';
import { formatCents } from './src/lib/utils/format.ts';
import {
  deriveAiStudioSharedUrl,
  isPrivatePreviewOrigin,
  normalizeCustomPublicUrl,
} from './src/lib/pwa/shareUrl.ts';
import {
  buildRobotsTxt,
  buildSitemapXml,
  createDailyAiQuotaTracker,
  detectPaddleMode,
  detectPayPalMode,
  feedbackStatusUpdateSchema,
  feedbackSubmissionSchema,
  resolveCanonicalOrigin,
  sanitizeTelemetryText,
  telemetryEventSchema,
} from './src/lib/launch/seoAndQuota.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function getUserTimeZone(userId: number): Promise<string> {
  const [row] = await db
    .select({ timezone: profiles.timezone })
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1);
  return resolveValidTimeZone(row?.timezone);
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  const isProduction = process.env.NODE_ENV === 'production';
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(compression());
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(self), microphone=(), geolocation=(), publickey-credentials-get=(self), publickey-credentials-create=(self)'
    );
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (isProduction && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    const cspDirectives = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isProduction ? '' : " 'unsafe-eval'"} https://cdn.paddle.com https://sandbox-cdn.paddle.com https://*.paddle.com https://js.stripe.com https://www.paypal.com https://www.sandbox.paypal.com https://apis.google.com https://pagead2.googlesyndication.com`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.paddle.com https://sandbox-cdn.paddle.com https://*.paddle.com",
      "font-src 'self' data: https://fonts.gstatic.com https://cdn.paddle.com https://sandbox-cdn.paddle.com",
      "img-src 'self' data: blob: https:",
      `connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://*.paddle.com https://api.stripe.com https://www.paypal.com https://www.sandbox.paypal.com https://world.openfoodfacts.org${isProduction ? '' : ' ws: wss:'}`,
      "frame-src 'self' https://*.paddle.com https://buy.paddle.com https://sandbox-buy.paddle.com https://checkout-service.paddle.com https://sandbox-checkout-service.paddle.com https://js.stripe.com https://hooks.stripe.com https://www.paypal.com https://www.sandbox.paypal.com https://*.firebaseapp.com https://accounts.google.com https://googleads.g.doubleclick.net",
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ');
    res.setHeader('Content-Security-Policy', cspDirectives);
    next();
  });

  const webauthnRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'webauthn',
    windowMs: 5 * 60 * 1000,
    maxRequests: 30,
    message: 'Too many biometric verification attempts. Please wait a moment before trying again.',
  });
  const aiRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'ai',
    windowMs: 5 * 60 * 1000,
    maxRequests: 25,
    message: 'Too many AI requests in a short time. Please wait a minute before trying again.',
  });
  const redeemRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'affiliate_redeem',
    windowMs: 15 * 60 * 1000,
    maxRequests: 8,
    message: 'Too many creator code attempts. Please wait 15 minutes before trying again.',
  });
  const barcodeRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'barcode',
    windowMs: 60 * 1000,
    maxRequests: 30,
    message: 'Too many barcode lookups. Please wait a few seconds.',
  });
  const billingRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'billing',
    windowMs: 5 * 60 * 1000,
    maxRequests: 20,
    message: 'Too many billing requests. Please wait a moment before trying again.',
  });
  const reportRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'moderation_report',
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
    message: 'Too many reports submitted recently. Please wait before submitting another.',
  });
  const shareUrlRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'app_share_url',
    windowMs: 60 * 1000,
    maxRequests: 30,
    message: 'Too many share URL checks. Please wait a moment.',
  });
  const feedbackRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'user_feedback',
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
    message: 'Too many feedback submissions recently. Please wait a moment before trying again.',
  });
  const telemetryRateLimiter = createSlidingWindowRateLimiter({
    keyPrefix: 'app_telemetry',
    windowMs: 5 * 60 * 1000,
    maxRequests: 60,
    message: 'Too many diagnostic events sent recently.',
  });
  const dailyAiQuota = createDailyAiQuotaTracker();
  const sqlPool = createPool();

  // Ensure launch readiness tables exist idempotently without blocking startup
  const ensureLaunchTables = async () => {
    await sqlPool.query(`
      CREATE TABLE IF NOT EXISTS feedback_entries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        category TEXT NOT NULL DEFAULT 'bug',
        message TEXT NOT NULL,
        rating INTEGER,
        page_path TEXT NOT NULL DEFAULT '/',
        contact_email TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'open',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS feedback_entries_status_idx ON feedback_entries(status, created_at);
      CREATE INDEX IF NOT EXISTS feedback_entries_user_idx ON feedback_entries(user_id);

      CREATE TABLE IF NOT EXISTS app_telemetry_events (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        kind TEXT NOT NULL,
        name TEXT NOT NULL,
        message TEXT NOT NULL DEFAULT '',
        path TEXT NOT NULL DEFAULT '/',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS app_telemetry_events_kind_created_idx ON app_telemetry_events(kind, created_at);
    `);
  };
  void ensureLaunchTables().catch((err) => {
    console.error('Launch table bootstrap warning:', err);
  });

  const aiDailyQuotaMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    try {
      const userId = req.dbUser.id;
      const summary = await getUserSubscriptionSummary(userId);
      let isPro = summary.status === 'active' || summary.status === 'trialing';
      if (!isPro) {
        const [profileRow] = await db
          .select({ planTier: profiles.planTier })
          .from(profiles)
          .where(eq(profiles.userId, userId))
          .limit(1);
        isPro = profileRow?.planTier === 'pro';
      }
      const quota = dailyAiQuota.consume(userId, isPro);
      res.setHeader('X-AI-Quota-Limit', String(quota.limit));
      res.setHeader('X-AI-Quota-Remaining', String(quota.remaining));
      res.setHeader('X-AI-Quota-Reset', quota.resetAtIso);
      if (!quota.allowed) {
        return res.status(429).json({
          error: `Daily AI limit reached (${quota.limit}/day). Your quota resets at midnight UTC.`,
          code: 'AI_DAILY_LIMIT',
          used: quota.used,
          limit: quota.limit,
          remaining: quota.remaining,
          resetAt: quota.resetAtIso,
        });
      }
      next();
    } catch (error) {
      console.error('AI daily quota check error:', error);
      next();
    }
  };

  const resolveOptionalUserId = async (authHeader: string | undefined): Promise<number | null> => {
    const rawToken = extractBearerToken(authHeader);
    if (!rawToken) return null;
    try {
      const decoded = await adminAuth.verifyIdToken(rawToken);
      const dbUser = await getOrCreateUser(
        decoded.uid,
        decoded.email || '',
        decoded.name || null,
        decoded.picture || null
      );
      return dbUser?.id ?? null;
    } catch {
      return null;
    }
  };

  const shareProbeCache = new Map<
    string,
    { expiresAt: number; live: boolean; requiresGoogleAuth: boolean }
  >();

  // Dynamic canonical sitemap.xml & robots.txt (registered before static/Vite handlers)
  app.get('/sitemap.xml', (req, res) => {
    const protoHeader = Array.isArray(req.headers['x-forwarded-proto'])
      ? req.headers['x-forwarded-proto'][0]
      : req.headers['x-forwarded-proto'];
    const hostHeader = Array.isArray(req.headers['x-forwarded-host'])
      ? req.headers['x-forwarded-host'][0]
      : req.headers['x-forwarded-host'];
    const origin = resolveCanonicalOrigin(process.env.APP_URL, protoHeader || req.protocol, hostHeader || req.get('host'));
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('application/xml').send(buildSitemapXml(origin));
  });

  app.get('/robots.txt', (req, res) => {
    const protoHeader = Array.isArray(req.headers['x-forwarded-proto'])
      ? req.headers['x-forwarded-proto'][0]
      : req.headers['x-forwarded-proto'];
    const hostHeader = Array.isArray(req.headers['x-forwarded-host'])
      ? req.headers['x-forwarded-host'][0]
      : req.headers['x-forwarded-host'];
    const origin = resolveCanonicalOrigin(process.env.APP_URL, protoHeader || req.protocol, hostHeader || req.get('host'));
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain').send(buildRobotsTxt(origin));
  });


  // Paddle Billing webhook requires unparsed JSON body string for HMAC signature verification
  app.post('/api/webhooks/paddle', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    try {
      const signatureHeader = req.headers['paddle-signature'];
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : typeof req.body === 'string'
          ? Buffer.from(req.body, 'utf8')
          : Buffer.alloc(0);
      const result = await handlePaddleWebhook(
        rawBody,
        typeof signatureHeader === 'string' ? signatureHeader : undefined
      );
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 400;
      console.error('Paddle webhook error:', error?.message || error);
      res.status(status).json({ error: error?.message || 'Paddle webhook failed' });
    }
  });

  // Stripe webhook requires unparsed raw body bytes for signature verification
  app.post('/api/webhooks/stripe', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    try {
      const signature = req.headers['stripe-signature'];
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : typeof req.body === 'string'
          ? Buffer.from(req.body, 'utf8')
          : Buffer.alloc(0);
      const result = await handleStripeWebhook(
        rawBody,
        typeof signature === 'string' ? signature : undefined
      );
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 400;
      console.error('Stripe webhook error:', error?.message || error);
      res.status(status).json({ error: error?.message || 'Stripe webhook failed' });
    }
  });

  // PayPal webhook captures unparsed JSON body for signature verification
  app.post('/api/webhooks/paypal', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
    try {
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : typeof req.body === 'string'
          ? Buffer.from(req.body, 'utf8')
          : Buffer.alloc(0);
      const result = await handlePayPalWebhook(req.headers, rawBody);
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 400;
      console.error('PayPal webhook error:', error?.message || error);
      res.status(status).json({ error: error?.message || 'PayPal webhook failed' });
    }
  });

  // Allow larger payloads only for base64 food/receipt image analysis; cap all other JSON routes at 1mb
  app.use('/api/physical/nutrition/analyze', express.json({ limit: '10mb' }));
  app.use('/api/economic/import/receipt', express.json({ limit: '10mb' }));
  app.use(express.json({ limit: '1mb' }));
  app.use((err: any, _req: express.Request, res: Response, next: NextFunction) => {
    if (err?.type === 'entity.too.large' || err?.status === 413) {
      return res.status(413).json({ error: 'Uploaded payload is too large. Please try a smaller file.' });
    }
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Malformed JSON request payload.' });
    }
    next(err);
  });

  app.post('/api/webhooks/revenuecat', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const result = await handleRevenueCatWebhook(
        typeof authHeader === 'string' ? authHeader : undefined,
        req.body ?? {}
      );
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 400;
      console.error('RevenueCat webhook error:', error?.message || error);
      res.status(status).json({ error: error?.message || 'RevenueCat webhook failed' });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'kairos-performance' });
  });

  app.get('/api/app-share-url', shareUrlRateLimiter, async (req, res) => {
    const currentOrigin = resolveSafeAppOrigin(req, PORT);
    const configuredPublic = normalizeCustomPublicUrl(
      process.env.PUBLIC_APP_URL || process.env.VITE_PUBLIC_APP_URL || ''
    );
    if (configuredPublic) {
      return res.json({
        publicUrl: configuredPublic,
        candidateSharedUrl: configuredPublic,
        currentOrigin,
        isPrivatePreview: false,
        requiresGoogleAuth: false,
      });
    }

    if (!isPrivatePreviewOrigin(currentOrigin)) {
      return res.json({
        publicUrl: currentOrigin,
        candidateSharedUrl: currentOrigin,
        currentOrigin,
        isPrivatePreview: false,
        requiresGoogleAuth: false,
      });
    }

    const candidateSharedUrl = deriveAiStudioSharedUrl(currentOrigin);
    if (!candidateSharedUrl) {
      return res.json({
        publicUrl: null,
        candidateSharedUrl: null,
        currentOrigin,
        isPrivatePreview: true,
        requiresGoogleAuth: false,
      });
    }

    const now = Date.now();
    const cached = shareProbeCache.get(candidateSharedUrl);
    if (cached && cached.expiresAt > now) {
      return res.json({
        publicUrl: cached.live ? candidateSharedUrl : null,
        candidateSharedUrl,
        currentOrigin,
        isPrivatePreview: !cached.live,
        requiresGoogleAuth: cached.requiresGoogleAuth,
      });
    }

    let live = false;
    let requiresGoogleAuth = false;
    try {
      const probeRes = await fetch(candidateSharedUrl, {
        method: 'HEAD',
        redirect: 'manual',
        signal: AbortSignal.timeout(1200),
      });
      if (probeRes.status >= 200 && probeRes.status < 300) {
        live = true;
      } else if (probeRes.status >= 300 && probeRes.status < 400) {
        const loc = (probeRes.headers.get('location') || '').toLowerCase();
        live = true;
        requiresGoogleAuth =
          loc.includes('cookie_check') || loc.includes('accounts.google');
      }
    } catch {
      live = false;
    }

    shareProbeCache.set(candidateSharedUrl, {
      expiresAt: now + 15_000,
      live,
      requiresGoogleAuth,
    });

    res.json({
      publicUrl: live ? candidateSharedUrl : null,
      candidateSharedUrl,
      currentOrigin,
      isPrivatePreview: !live,
      requiresGoogleAuth,
    });
  });

  // Apple Pay Web domain verification file (optional when registering a live custom domain)
  app.get('/.well-known/apple-developer-merchantid-domain-association', (_req, res) => {
    const content = (process.env.STRIPE_APPLE_PAY_DOMAIN_FILE || '').trim();
    if (!content) {
      return res.status(404).type('text/plain').send('Apple Pay domain association file not configured.');
    }
    res.type('text/plain').send(content);
  });

  const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !isAdminEmail(req.user.email, req.user.email_verified)) {
      return res.status(403).json({ error: 'Forbidden: Admin access required.' });
    }
    next();
  };

  // Bootstrap recent user workspace (windowed to recent 30 days + SQL aggregates)
  app.get('/api/bootstrap', requireAuth, async (req: AuthRequest, res) => {
    try {
      const payload = await getBootstrapData(req.dbUser!.id, {
        emailVerified: req.user?.email_verified,
      });
      res.json(payload);
    } catch (error: any) {
      console.error('Bootstrap error:', error);
      res.status(500).json({ error: 'Failed to load workspace' });
    }
  });

  // Lightweight background summary sync (streak, badges, social, subscription, counts)
  app.get('/api/workspace/summary', requireAuth, async (req: AuthRequest, res) => {
    try {
      const summary = await getWorkspaceSummaryData(req.dbUser!.id);
      res.json(summary);
    } catch (error) {
      console.error('Workspace summary error:', error);
      res.status(500).json({ error: 'Failed to load workspace summary' });
    }
  });

  // Scoped historical domain hydration for deep charts, ledgers, and monthly reports
  app.get('/api/workspace/history', requireAuth, async (req: AuthRequest, res) => {
    const parsed = workspaceHistoryQuerySchema.safeParse(req.query ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid history query parameters' });
    }
    try {
      const chunk = await getScopedWorkspaceHistory(req.dbUser!.id, parsed.data);
      res.json(chunk);
    } catch (error) {
      console.error('Workspace history error:', error);
      res.status(500).json({ error: 'Failed to load domain history' });
    }
  });

  // Paginated domain history endpoints (?from&to&cursor&limit)
  app.get('/api/economic/transactions', requireAuth, async (req: AuthRequest, res) => {
    const parsed = historyPaginationQuerySchema.safeParse(req.query ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid transaction pagination parameters' });
    }
    try {
      const page = await getPaginatedTransactions(req.dbUser!.id, parsed.data);
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: 'Failed to load transactions' });
    }
  });

  app.get('/api/physical/nutrition', requireAuth, async (req: AuthRequest, res) => {
    const parsed = historyPaginationQuerySchema.safeParse(req.query ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid nutrition pagination parameters' });
    }
    try {
      const page = await getPaginatedNutritionEntries(req.dbUser!.id, parsed.data);
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: 'Failed to load nutrition entries' });
    }
  });

  app.get('/api/physical/workouts', requireAuth, async (req: AuthRequest, res) => {
    const parsed = historyPaginationQuerySchema.safeParse(req.query ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid workout pagination parameters' });
    }
    try {
      const page = await getPaginatedWorkouts(req.dbUser!.id, parsed.data);
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: 'Failed to load workouts' });
    }
  });

  app.get('/api/physical/measurements', requireAuth, async (req: AuthRequest, res) => {
    const parsed = historyPaginationQuerySchema.safeParse(req.query ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid measurement pagination parameters' });
    }
    try {
      const page = await getPaginatedBodyMeasurements(req.dbUser!.id, parsed.data);
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: 'Failed to load body measurements' });
    }
  });

  app.get('/api/mental/sessions', requireAuth, async (req: AuthRequest, res) => {
    const parsed = mentalSessionHistoryQuerySchema.safeParse(req.query ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid mental session pagination parameters' });
    }
    try {
      const page = await getPaginatedMentalSessions(req.dbUser!.id, parsed.data);
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: 'Failed to load mental sessions' });
    }
  });

  // Onboarding
  app.post('/api/onboarding', requireAuth, async (req: AuthRequest, res) => {
    const parsed = onboardingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid onboarding data', details: parsed.error.flatten() });
    }
    const userId = req.dbUser!.id;
    const d = parsed.data;
    try {
      const explicitCombined = [d.firstName, d.lastName].filter(Boolean).join(' ').trim();
      const resolvedFullName = explicitCombined || d.fullName || req.dbUser!.displayName || '';
      let resolvedFirst = d.firstName || '';
      let resolvedLast = d.lastName || '';
      if (!resolvedFirst && !resolvedLast && resolvedFullName) {
        const parts = resolvedFullName.split(/\s+/);
        resolvedFirst = parts[0] ?? '';
        resolvedLast = parts.length > 1 ? parts.slice(1).join(' ') : '';
      }

      const normalizedRef = normalizeReferralCode(d.referredBy);
      const normalizedPromo = normalizeReferralCode(d.promoCode);
      const normalizedHandle = d.username ? normalizeUsername(d.username) : undefined;
      if (normalizedHandle && normalizedHandle.length >= 3) {
        const [conflict] = await db
          .select({ userId: profiles.userId })
          .from(profiles)
          .where(and(eq(profiles.username, normalizedHandle), ne(profiles.userId, userId)))
          .limit(1);
        if (conflict) {
          return res.status(409).json({ error: 'Username is already taken.' });
        }
      }

      const [priorProfile] = await db
        .select({
          onboardingCompleted: profiles.onboardingCompleted,
          timezone: profiles.timezone,
        })
        .from(profiles)
        .where(eq(profiles.userId, userId))
        .limit(1);
      const isFirstCompletion = !priorProfile?.onboardingCompleted;
      const resolvedTimezone = d.timezone
        ? resolveValidTimeZone(d.timezone)
        : resolveValidTimeZone(priorProfile?.timezone);

      await db
        .update(profiles)
        .set({
          ...(normalizedHandle && normalizedHandle.length >= 3 ? { username: normalizedHandle } : {}),
          firstName: resolvedFirst,
          lastName: resolvedLast,
          fullName: resolvedFullName,
          ...(d.age !== undefined ? { age: d.age } : {}),
          ...(d.heightCm !== undefined ? { heightCm: d.heightCm } : {}),
          ...(d.weightKg !== undefined ? { weightKg: d.weightKg } : {}),
          ...(d.referralSource !== undefined ? { referralSource: d.referralSource } : {}),
          ...(normalizedRef ? { referredBy: normalizedRef } : {}),
          ...(normalizedPromo ? { promoCode: normalizedPromo } : {}),
          currency: d.currency,
          ...(d.preferredLanguage !== undefined ? { preferredLanguage: d.preferredLanguage } : {}),
          ...(d.timezone !== undefined ? { timezone: resolvedTimezone } : {}),
          activePillars: d.activePillars,
          onboardingCompleted: true,
          updatedAt: new Date(),
        })
        .where(eq(profiles.userId, userId));

      const effectiveCreator = normalizedRef || normalizedPromo;
      if (effectiveCreator) {
        await db
          .insert(referralAttributions)
          .values({
            userId,
            creatorCode: effectiveCreator,
            promoCode: normalizedPromo,
            subscriptionTier: 'free',
          })
          .onConflictDoUpdate({
            target: referralAttributions.userId,
            set: {
              creatorCode: effectiveCreator,
              promoCode: normalizedPromo,
            },
          });
      }

      // Compute tailored baseline nutrition targets when body metrics are provided
      let computedCalories: number | undefined;
      let computedProtein: number | undefined;
      let computedCarbs: number | undefined;
      let computedFat: number | undefined;
      if (d.weightKg && d.heightCm && d.age) {
        const bmr = 10 * d.weightKg + 6.25 * d.heightCm - 5 * d.age - 40;
        const workoutsPerWeek = d.weeklyWorkoutTarget ?? 4;
        const activityFactor = workoutsPerWeek >= 5 ? 1.55 : workoutsPerWeek >= 3 ? 1.42 : 1.28;
        let tdee = Math.round(bmr * activityFactor);
        const goalLower = (d.fitnessGoal || '').toLowerCase();
        if (goalLower.includes('muscle')) {
          tdee += 250;
        } else if (goalLower.includes('fat') || goalLower.includes('lose') || goalLower.includes('manage body weight')) {
          tdee -= 300;
        }
        computedCalories = Math.min(4500, Math.max(1300, Math.round(tdee / 10) * 10));
        computedProtein = Math.min(320, Math.max(60, Math.round(d.weightKg * 1.8)));
        computedFat = Math.min(180, Math.max(40, Math.round((computedCalories * 0.27) / 9)));
        computedCarbs = Math.max(
          50,
          Math.round((computedCalories - computedProtein * 4 - computedFat * 9) / 4)
        );
      }

      let updatedGamificationState: typeof userPreferences.$inferInsert.gamificationState | undefined = undefined;
      if (d.awardWelcomeXp && isFirstCompletion) {
        const [existingPrefs] = await db
          .select({ gamificationState: userPreferences.gamificationState })
          .from(userPreferences)
          .where(eq(userPreferences.userId, userId))
          .limit(1);
        const curGs = existingPrefs?.gamificationState ?? {
          soundEnabled: true,
          hapticsEnabled: true,
          bonusXp: 0,
          claimedQuestDates: [],
          extraFreezeShields: 0,
        };
        updatedGamificationState = {
          soundEnabled: curGs.soundEnabled ?? true,
          hapticsEnabled: curGs.hapticsEnabled ?? true,
          bonusXp: (curGs.bonusXp ?? 0) + 50,
          claimedQuestDates: curGs.claimedQuestDates ?? [],
          extraFreezeShields: curGs.extraFreezeShields ?? 0,
          ...(curGs.adRewards ? { adRewards: curGs.adRewards } : {}),
          ...(curGs.aiScanUnlocks ? { aiScanUnlocks: curGs.aiScanUnlocks } : {}),
          ...(curGs.kairoShop ? { kairoShop: curGs.kairoShop } : {}),
        };
      }

      await db
        .update(userPreferences)
        .set({
          ...(d.weightUnit ? { weightUnit: d.weightUnit } : {}),
          ...(d.heightUnit ? { heightUnit: d.heightUnit } : {}),
          ...(d.fitnessGoal ? { fitnessGoal: d.fitnessGoal } : {}),
          ...(d.trainingExperience ? { trainingExperience: d.trainingExperience } : {}),
          ...(d.availableEquipment ? { availableEquipment: d.availableEquipment } : {}),
          ...(d.weeklyWorkoutTarget !== undefined ? { weeklyWorkoutTarget: d.weeklyWorkoutTarget } : {}),
          ...(d.dietaryPreferences !== undefined ? { dietaryPreferences: d.dietaryPreferences } : {}),
          ...(d.sleepGoalHours !== undefined ? { sleepGoalHours: d.sleepGoalHours } : {}),
          ...(d.weeklyStudyTargetHours !== undefined ? { weeklyStudyTargetHours: d.weeklyStudyTargetHours } : {}),
          ...(d.weeklyWorkTargetHours !== undefined ? { weeklyWorkTargetHours: d.weeklyWorkTargetHours } : {}),
          ...(d.yearlyBooksGoal !== undefined ? { yearlyBooksGoal: d.yearlyBooksGoal } : {}),
          ...(computedCalories !== undefined ? { dailyCalorieTarget: computedCalories } : {}),
          ...(computedProtein !== undefined ? { dailyProteinTarget: computedProtein } : {}),
          ...(computedCarbs !== undefined ? { dailyCarbsTarget: computedCarbs } : {}),
          ...(computedFat !== undefined ? { dailyFatTarget: computedFat } : {}),
          ...(updatedGamificationState !== undefined ? { gamificationState: updatedGamificationState } : {}),
          updatedAt: new Date(),
        })
        .where(eq(userPreferences.userId, userId));

      const onboardingTodayIso = dayKeyForUser(resolvedTimezone);

      if (d.weightKg !== undefined && d.weightKg !== null) {
        const existingMeasurements = await db
          .select({ id: bodyMeasurements.id })
          .from(bodyMeasurements)
          .where(eq(bodyMeasurements.userId, userId))
          .limit(1);
        if (existingMeasurements.length === 0) {
          await db.insert(bodyMeasurements).values({
            userId,
            measuredOn: onboardingTodayIso,
            weightKg: d.weightKg,
            notes: d.preferredLanguage === 'es' ? 'Registro inicial del cuestionario' : 'Initial onboarding baseline',
          });
        }
      }

      if (d.seedSampleGoal?.savingsName && d.seedSampleGoal.savingsTargetCents && d.seedSampleGoal.savingsTargetCents > 0) {
        const existingGoals = await db
          .select({ id: savingsGoals.id })
          .from(savingsGoals)
          .where(eq(savingsGoals.userId, userId))
          .limit(1);
        if (existingGoals.length === 0) {
          await db.insert(savingsGoals).values({
            userId,
            name: d.seedSampleGoal.savingsName,
            category: 'Emergency Fund',
            targetAmountCents: d.seedSampleGoal.savingsTargetCents,
            currentAmountCents: 0,
            monthlyContributionCents: d.seedSampleGoal.monthlyInvestmentCents ?? 25000,
            targetDate: addMonthsIso(onboardingTodayIso, 12),
          });
        }
      }

      if (d.starterHabits && d.starterHabits.length > 0) {
        const existingHabits = await db
          .select({ name: habits.name })
          .from(habits)
          .where(eq(habits.userId, userId));
        const existingNames = new Set(existingHabits.map((h) => h.name.trim().toLowerCase()));
        const toInsert = d.starterHabits.filter((h) => !existingNames.has(h.name.trim().toLowerCase()));
        if (toInsert.length > 0) {
          await db.insert(habits).values(
            toInsert.map((h) => ({
              userId,
              pillar: h.pillar,
              name: h.name.trim(),
              frequencyTargetPerWeek: 5,
              isActive: true,
            }))
          );
        }
      }

      const payload = await getBootstrapData(userId);
      res.json(payload);
    } catch (error: any) {
      console.error('Onboarding update failed:', error);
      res.status(500).json({ error: 'Failed to save onboarding settings' });
    }
  });

  // Update Profile / Preferences / Plan Tier / Language / Accessibility
  app.patch('/api/settings', requireAuth, async (req: AuthRequest, res) => {
    const parsed = settingsUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid settings input', details: parsed.error.flatten() });
    }
    const userId = req.dbUser!.id;
    try {
      const { profile: profilePatch, preferences: prefPatch } = parsed.data;
      if (profilePatch) {
        let computedFullName = profilePatch.fullName;
        let computedFirstName = profilePatch.firstName;
        let computedLastName = profilePatch.lastName;

        if (computedFirstName !== undefined || computedLastName !== undefined) {
          const [existingProfile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
          const nextFirst = computedFirstName ?? existingProfile?.firstName ?? '';
          const nextLast = computedLastName ?? existingProfile?.lastName ?? '';
          computedFirstName = nextFirst;
          computedLastName = nextLast;
          computedFullName = [nextFirst, nextLast].filter(Boolean).join(' ').trim();
        } else if (computedFullName !== undefined) {
          const parts = computedFullName.trim().split(/\s+/).filter(Boolean);
          computedFirstName = parts[0] ?? '';
          computedLastName = parts.length > 1 ? parts.slice(1).join(' ') : '';
        }

        const normalizedUsername =
          profilePatch.username !== undefined ? normalizeUsername(profilePatch.username) : undefined;
        if (normalizedUsername !== undefined) {
          if (normalizedUsername.length < 3) {
            return res.status(400).json({ error: 'Username must be at least 3 letters/numbers.' });
          }
          const [taken] = await db
            .select({ userId: profiles.userId })
            .from(profiles)
            .where(and(eq(profiles.username, normalizedUsername), ne(profiles.userId, userId)))
            .limit(1);
          if (taken) {
            return res.status(409).json({ error: 'That username is already taken.' });
          }
        }

        const normalizedRef =
          profilePatch.referredBy !== undefined ? normalizeReferralCode(profilePatch.referredBy) : undefined;
        const normalizedPromo =
          profilePatch.promoCode !== undefined ? normalizeReferralCode(profilePatch.promoCode) : undefined;

        await db
          .update(profiles)
          .set({
            ...(normalizedUsername !== undefined ? { username: normalizedUsername } : {}),
            ...(computedFirstName !== undefined ? { firstName: computedFirstName } : {}),
            ...(computedLastName !== undefined ? { lastName: computedLastName } : {}),
            ...(computedFullName !== undefined ? { fullName: computedFullName } : {}),
            ...(profilePatch.age !== undefined ? { age: profilePatch.age } : {}),
            ...(profilePatch.heightCm !== undefined ? { heightCm: profilePatch.heightCm } : {}),
            ...(profilePatch.weightKg !== undefined ? { weightKg: profilePatch.weightKg } : {}),
            ...(profilePatch.referralSource !== undefined ? { referralSource: profilePatch.referralSource } : {}),
            ...(normalizedRef !== undefined ? { referredBy: normalizedRef } : {}),
            ...(normalizedPromo !== undefined ? { promoCode: normalizedPromo } : {}),
            ...(profilePatch.currency !== undefined ? { currency: profilePatch.currency } : {}),
            ...(profilePatch.activePillars !== undefined ? { activePillars: profilePatch.activePillars } : {}),
            ...(profilePatch.onboardingCompleted !== undefined
              ? { onboardingCompleted: profilePatch.onboardingCompleted }
              : {}),
            ...(profilePatch.preferredLanguage !== undefined
              ? { preferredLanguage: profilePatch.preferredLanguage }
              : {}),
            ...(profilePatch.timezone !== undefined
              ? { timezone: resolveValidTimeZone(profilePatch.timezone) }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(profiles.userId, userId));
      }

      if (prefPatch) {
        if (prefPatch.securitySettings?.biometricLockEnabled) {
          const registered = await db
            .select({ id: webauthnCredentials.id })
            .from(webauthnCredentials)
            .where(eq(webauthnCredentials.userId, userId))
            .limit(1);
          if (registered.length === 0) {
            return res.status(400).json({
              error: 'Register a biometric passkey on this device before enabling biometric lock.',
            });
          }
        }

        let mergedGamificationState: typeof userPreferences.$inferInsert.gamificationState | undefined = undefined;
        if (prefPatch.gamificationState) {
          const [existingPrefs] = await db
            .select({ gamificationState: userPreferences.gamificationState })
            .from(userPreferences)
            .where(eq(userPreferences.userId, userId))
            .limit(1);
          const currentGs = existingPrefs?.gamificationState ?? {
            soundEnabled: true,
            hapticsEnabled: true,
            bonusXp: 0,
            claimedQuestDates: [],
            extraFreezeShields: 0,
          };
          mergedGamificationState = {
            soundEnabled: prefPatch.gamificationState.soundEnabled,
            hapticsEnabled: prefPatch.gamificationState.hapticsEnabled,
            bonusXp: currentGs.bonusXp ?? 0,
            claimedQuestDates: currentGs.claimedQuestDates ?? [],
            extraFreezeShields: currentGs.extraFreezeShields ?? 0,
            ...(currentGs.adRewards ? { adRewards: currentGs.adRewards } : {}),
            ...(currentGs.aiScanUnlocks ? { aiScanUnlocks: currentGs.aiScanUnlocks } : {}),
            ...(currentGs.kairoShop ? { kairoShop: currentGs.kairoShop } : {}),
          };
        }

        await db
          .update(userPreferences)
          .set({
            ...(prefPatch.weightUnit !== undefined ? { weightUnit: prefPatch.weightUnit } : {}),
            ...(prefPatch.heightUnit !== undefined ? { heightUnit: prefPatch.heightUnit } : {}),
            ...(prefPatch.sleepGoalHours !== undefined ? { sleepGoalHours: prefPatch.sleepGoalHours } : {}),
            ...(prefPatch.weeklyWorkTargetHours !== undefined
              ? { weeklyWorkTargetHours: prefPatch.weeklyWorkTargetHours }
              : {}),
            ...(prefPatch.weeklyStudyTargetHours !== undefined
              ? { weeklyStudyTargetHours: prefPatch.weeklyStudyTargetHours }
              : {}),
            ...(prefPatch.yearlyBooksGoal !== undefined ? { yearlyBooksGoal: prefPatch.yearlyBooksGoal } : {}),
            ...(prefPatch.monthlyReadingGoalPages !== undefined
              ? { monthlyReadingGoalPages: prefPatch.monthlyReadingGoalPages }
              : {}),
            ...(prefPatch.dailyCalorieTarget !== undefined
              ? { dailyCalorieTarget: prefPatch.dailyCalorieTarget }
              : {}),
            ...(prefPatch.dailyProteinTarget !== undefined
              ? { dailyProteinTarget: prefPatch.dailyProteinTarget }
              : {}),
            ...(prefPatch.dailyCarbsTarget !== undefined ? { dailyCarbsTarget: prefPatch.dailyCarbsTarget } : {}),
            ...(prefPatch.dailyFatTarget !== undefined ? { dailyFatTarget: prefPatch.dailyFatTarget } : {}),
            ...(prefPatch.weeklyWorkoutTarget !== undefined
              ? { weeklyWorkoutTarget: prefPatch.weeklyWorkoutTarget }
              : {}),
            ...(prefPatch.fitnessGoal !== undefined ? { fitnessGoal: prefPatch.fitnessGoal } : {}),
            ...(prefPatch.dietaryPreferences !== undefined
              ? { dietaryPreferences: prefPatch.dietaryPreferences }
              : {}),
            ...(prefPatch.allergies !== undefined ? { allergies: prefPatch.allergies } : {}),
            ...(prefPatch.mentalFocusMetrics !== undefined
              ? { mentalFocusMetrics: prefPatch.mentalFocusMetrics }
              : {}),
            ...(prefPatch.accessibilitySettings !== undefined
              ? { accessibilitySettings: prefPatch.accessibilitySettings }
              : {}),
            ...(prefPatch.pillarScoring !== undefined
              ? { pillarScoring: prefPatch.pillarScoring }
              : {}),
            ...(prefPatch.dashboardLayout !== undefined
              ? { dashboardLayout: normalizeDashboardLayout(prefPatch.dashboardLayout) }
              : {}),
            ...(prefPatch.reminderSettings !== undefined
              ? { reminderSettings: prefPatch.reminderSettings }
              : {}),
            ...(prefPatch.securitySettings !== undefined
              ? { securitySettings: prefPatch.securitySettings }
              : {}),
            ...(mergedGamificationState !== undefined
              ? { gamificationState: mergedGamificationState }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(userPreferences.userId, userId));
      }

      const patch = await getSettingsPatchData(userId, {
        includeStreakSummary: profilePatch?.timezone !== undefined,
      });
      res.json(patch);
    } catch (error) {
      console.error('Settings update error:', error);
      res.status(500).json({ error: 'Failed to update settings' });
    }
  });

  // WebAuthn Biometric Authentication & Quick Access Settings
  app.get('/api/security/webauthn/credentials', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    try {
      const [rows, [prefs]] = await Promise.all([
        db
          .select({
            id: webauthnCredentials.id,
            credentialId: webauthnCredentials.credentialId,
            deviceLabel: webauthnCredentials.deviceLabel,
            lastUsedAt: webauthnCredentials.lastUsedAt,
            createdAt: webauthnCredentials.createdAt,
          })
          .from(webauthnCredentials)
          .where(eq(webauthnCredentials.userId, userId))
          .orderBy(desc(webauthnCredentials.createdAt)),
        db
          .select({ securitySettings: userPreferences.securitySettings })
          .from(userPreferences)
          .where(eq(userPreferences.userId, userId))
          .limit(1),
      ]);
      res.json({
        credentials: rows.map((r) => ({
          id: r.id,
          credentialId: r.credentialId,
          deviceLabel: r.deviceLabel,
          lastUsedAt: r.lastUsedAt instanceof Date ? r.lastUsedAt.toISOString() : null,
          createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : new Date().toISOString(),
        })),
        securitySettings: prefs?.securitySettings ?? {
          biometricLockEnabled: false,
          biometricLockTimeoutMinutes: 0,
        },
      });
    } catch (error) {
      console.error('WebAuthn list failed:', error);
      res.status(500).json({ error: 'Failed to load biometric credentials' });
    }
  });

  app.post('/api/security/webauthn/register-options', requireAuth, webauthnRateLimiter, async (req: AuthRequest, res) => {
    const parsed = webauthnRegisterOptionsSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid biometric registration request' });
    }
    const userId = req.dbUser!.id;
    try {
      const existing = await db
        .select({
          credentialId: webauthnCredentials.credentialId,
          transports: webauthnCredentials.transports,
        })
        .from(webauthnCredentials)
        .where(eq(webauthnCredentials.userId, userId));

      const { rpId, allowedOrigins } = resolveWebAuthnRpAndOrigins(req);
      const challengeRecord = issueWebAuthnChallenge({
        userId,
        flow: 'register',
        rpId,
        allowedOrigins,
      });

      const userHandle = bufferToBase64Url(
        crypto.createHash('sha256').update(`kairos_user:${req.dbUser!.uid}`, 'utf8').digest()
      );

      res.json({
        challenge: challengeRecord.challenge,
        rp: {
          name: 'Kairos Performance',
          id: rpId,
        },
        user: {
          id: userHandle,
          name: req.dbUser!.email || `user-${userId}`,
          displayName: req.dbUser!.displayName || req.dbUser!.email || 'Kairos Member',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        timeout: 60000,
        attestation: 'none',
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        excludeCredentials: existing.map((c) => ({
          id: c.credentialId,
          type: 'public-key',
          ...(Array.isArray(c.transports) && c.transports.length > 0 ? { transports: c.transports } : {}),
        })),
      });
    } catch (error) {
      console.error('WebAuthn register options error:', error);
      res.status(500).json({ error: 'Failed to start biometric registration' });
    }
  });

  app.post('/api/security/webauthn/register-verify', requireAuth, webauthnRateLimiter, async (req: AuthRequest, res) => {
    const parsed = webauthnRegisterVerifySchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid biometric credential payload' });
    }
    const userId = req.dbUser!.id;
    const challengeRecord = consumeWebAuthnChallenge(userId, 'register');
    if (!challengeRecord) {
      return res.status(400).json({ error: 'Biometric registration session expired. Please try again.' });
    }

    try {
      const verified = verifyRegistrationResponse({
        id: parsed.data.id,
        rawId: parsed.data.rawId,
        clientDataJSON: parsed.data.clientDataJSON,
        attestationObject: parsed.data.attestationObject,
        expectedChallenge: challengeRecord.challenge,
        rpId: challengeRecord.rpId,
        allowedOrigins: challengeRecord.allowedOrigins,
      });

      const [existingByCredId] = await db
        .select({ id: webauthnCredentials.id, userId: webauthnCredentials.userId })
        .from(webauthnCredentials)
        .where(eq(webauthnCredentials.credentialId, verified.credentialId))
        .limit(1);

      if (existingByCredId && existingByCredId.userId !== userId) {
        return res.status(409).json({ error: 'This biometric credential is already linked to another account.' });
      }

      const now = new Date();
      if (!existingByCredId) {
        await db.insert(webauthnCredentials).values({
          userId,
          credentialId: verified.credentialId,
          publicKeySpki: verified.publicKeySpki,
          algorithm: verified.algorithm,
          signCount: verified.signCount,
          transports: parsed.data.transports,
          deviceLabel: parsed.data.deviceLabel || 'Mobile device',
          lastUsedAt: now,
        });
      }

      if (parsed.data.enableLock) {
        const [existingPrefs] = await db
          .select({ securitySettings: userPreferences.securitySettings })
          .from(userPreferences)
          .where(eq(userPreferences.userId, userId))
          .limit(1);
        const currentTimeout = existingPrefs?.securitySettings?.biometricLockTimeoutMinutes ?? 0;
        await db
          .update(userPreferences)
          .set({
            securitySettings: {
              biometricLockEnabled: true,
              biometricLockTimeoutMinutes: currentTimeout,
            },
            updatedAt: now,
          })
          .where(eq(userPreferences.userId, userId));
      }

      const [allCreds, [updatedPrefs]] = await Promise.all([
        db
          .select({
            id: webauthnCredentials.id,
            credentialId: webauthnCredentials.credentialId,
            deviceLabel: webauthnCredentials.deviceLabel,
            lastUsedAt: webauthnCredentials.lastUsedAt,
            createdAt: webauthnCredentials.createdAt,
          })
          .from(webauthnCredentials)
          .where(eq(webauthnCredentials.userId, userId))
          .orderBy(desc(webauthnCredentials.createdAt)),
        db
          .select({ securitySettings: userPreferences.securitySettings })
          .from(userPreferences)
          .where(eq(userPreferences.userId, userId))
          .limit(1),
      ]);

      res.status(201).json({
        verified: true,
        webauthnCredentials: allCreds.map((c) => ({
          id: c.id,
          credentialId: c.credentialId,
          deviceLabel: c.deviceLabel,
          lastUsedAt: c.lastUsedAt instanceof Date ? c.lastUsedAt.toISOString() : null,
          createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : now.toISOString(),
        })),
        preferences: updatedPrefs
          ? (await getSettingsPatchData(userId)).preferences
          : undefined,
      });
    } catch (error: any) {
      console.error('WebAuthn register verify failed:', error);
      res.status(400).json({ error: error?.message || 'Failed to verify biometric registration' });
    }
  });

  app.post('/api/security/webauthn/auth-options', requireAuth, webauthnRateLimiter, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    try {
      const creds = await db
        .select({
          credentialId: webauthnCredentials.credentialId,
          transports: webauthnCredentials.transports,
        })
        .from(webauthnCredentials)
        .where(eq(webauthnCredentials.userId, userId));

      if (creds.length === 0) {
        return res.status(404).json({ error: 'No biometric credentials registered for this account' });
      }

      const { rpId, allowedOrigins } = resolveWebAuthnRpAndOrigins(req);
      const challengeRecord = issueWebAuthnChallenge({
        userId,
        flow: 'auth',
        rpId,
        allowedOrigins,
      });

      res.json({
        challenge: challengeRecord.challenge,
        rpId,
        timeout: 60000,
        userVerification: 'required',
        allowCredentials: creds.map((c) => ({
          id: c.credentialId,
          type: 'public-key',
          ...(Array.isArray(c.transports) && c.transports.length > 0 ? { transports: c.transports } : {}),
        })),
      });
    } catch (error) {
      console.error('WebAuthn auth options failed:', error);
      res.status(500).json({ error: 'Failed to prepare biometric challenge' });
    }
  });

  app.post('/api/security/webauthn/auth-verify', requireAuth, webauthnRateLimiter, async (req: AuthRequest, res) => {
    const parsed = webauthnAuthVerifySchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid biometric assertion payload' });
    }
    const userId = req.dbUser!.id;
    const challengeRecord = consumeWebAuthnChallenge(userId, 'auth');
    if (!challengeRecord) {
      return res.status(400).json({ error: 'Biometric verification expired. Please try again.' });
    }

    try {
      const [cred] = await db
        .select()
        .from(webauthnCredentials)
        .where(
          and(
            eq(webauthnCredentials.userId, userId),
            eq(webauthnCredentials.credentialId, parsed.data.id)
          )
        )
        .limit(1);

      if (!cred) {
        return res.status(404).json({ error: 'Biometric credential not recognized for this account' });
      }

      const { newSignCount } = verifyAuthenticationResponse({
        clientDataJSON: parsed.data.clientDataJSON,
        authenticatorData: parsed.data.authenticatorData,
        signature: parsed.data.signature,
        expectedChallenge: challengeRecord.challenge,
        rpId: challengeRecord.rpId,
        allowedOrigins: challengeRecord.allowedOrigins,
        publicKeySpki: cred.publicKeySpki,
        algorithm: cred.algorithm,
        storedSignCount: Number(cred.signCount || 0),
      });

      const now = new Date();
      await db
        .update(webauthnCredentials)
        .set({
          signCount: newSignCount,
          lastUsedAt: now,
        })
        .where(and(eq(webauthnCredentials.id, cred.id), eq(webauthnCredentials.userId, userId)));

      res.json({
        verified: true,
        credentialId: cred.credentialId,
        lastUsedAt: now.toISOString(),
      });
    } catch (error: any) {
      console.error('WebAuthn auth verify failed:', error);
      res.status(401).json({ error: error?.message || 'Biometric verification failed' });
    }
  });

  app.delete('/api/security/webauthn/credentials/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid credential ID' });
    const userId = req.dbUser!.id;
    try {
      const deleted = await db
        .delete(webauthnCredentials)
        .where(and(eq(webauthnCredentials.id, id), eq(webauthnCredentials.userId, userId)))
        .returning({ id: webauthnCredentials.id });

      if (deleted.length === 0) {
        return res.status(404).json({ error: 'Credential not found' });
      }

      const remaining = await db
        .select({
          id: webauthnCredentials.id,
          credentialId: webauthnCredentials.credentialId,
          deviceLabel: webauthnCredentials.deviceLabel,
          lastUsedAt: webauthnCredentials.lastUsedAt,
          createdAt: webauthnCredentials.createdAt,
        })
        .from(webauthnCredentials)
        .where(eq(webauthnCredentials.userId, userId))
        .orderBy(desc(webauthnCredentials.createdAt));

      if (remaining.length === 0) {
        await db
          .update(userPreferences)
          .set({
            securitySettings: {
              biometricLockEnabled: false,
              biometricLockTimeoutMinutes: 0,
            },
            updatedAt: new Date(),
          })
          .where(eq(userPreferences.userId, userId));
      }

      const patch = await getSettingsPatchData(userId);
      res.json({
        deleted: true,
        webauthnCredentials: remaining.map((c) => ({
          id: c.id,
          credentialId: c.credentialId,
          deviceLabel: c.deviceLabel,
          lastUsedAt: c.lastUsedAt instanceof Date ? c.lastUsedAt.toISOString() : null,
          createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : new Date().toISOString(),
        })),
        preferences: patch.preferences,
      });
    } catch (error) {
      console.error('WebAuthn delete error:', error);
      res.status(500).json({ error: 'Failed to remove biometric credential' });
    }
  });

  // Goals & Milestones
  app.post('/api/goals', requireAuth, async (req: AuthRequest, res) => {
    const parsed = goalCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid goal input', details: parsed.error.flatten() });
    const userId = req.dbUser!.id;
    try {
      const allowed = await verifyGoalLimitForFreePlan(userId, parsed.data.pillar);
      if (!allowed) {
        return res.status(403).json({
          code: 'PRO_REQUIRED',
          error: `Free plan allows 1 active goal per pillar (${parsed.data.pillar}). Upgrade to Kairos Performance Pro for unlimited goals.`,
        });
      }
      const [created] = await db.insert(goals).values({ userId, ...parsed.data }).returning();
      await recordProgressEvent(userId, parsed.data.pillar, 'goal_created', `Created goal: ${parsed.data.title}`);
      res.status(201).json(created);
    } catch (error) {
      console.error('Goal creation failed:', error);
      res.status(500).json({ error: 'Failed to create goal' });
    }
  });

  app.patch('/api/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = goalUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid goal update input' });
    const userId = req.dbUser!.id;
    try {
      const d = parsed.data;
      const [updated] = await db
        .update(goals)
        .set({
          ...(d.currentValue !== undefined ? { currentValue: d.currentValue } : {}),
          ...(d.targetValue !== undefined ? { targetValue: d.targetValue } : {}),
          ...(d.status !== undefined ? { status: d.status } : {}),
          ...(d.title !== undefined ? { title: d.title } : {}),
          ...(d.targetDate !== undefined ? { targetDate: d.targetDate } : {}),
          updatedAt: new Date(),
        })
        .where(and(eq(goals.id, id), eq(goals.userId, userId)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Goal not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update goal' });
    }
  });

  app.delete('/api/goals/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(goals).where(and(eq(goals.id, id), eq(goals.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete goal' });
    }
  });

  app.post('/api/goals/:id/milestones', requireAuth, async (req: AuthRequest, res) => {
    const goalId = parsePositiveIntId(req.params.id);
    if (!goalId) return res.status(400).json({ error: 'Invalid goal ID' });
    const parsed = milestoneCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid milestone input' });
    const userId = req.dbUser!.id;
    try {
      const [goal] = await db.select().from(goals).where(and(eq(goals.id, goalId), eq(goals.userId, userId)));
      if (!goal) return res.status(404).json({ error: 'Goal not found' });
      const [created] = await db
        .insert(milestones)
        .values({
          userId,
          goalId,
          title: parsed.data.title,
          targetValue: parsed.data.targetValue ?? null,
          targetDate: parsed.data.targetDate ?? null,
        })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to add milestone' });
    }
  });

  app.patch('/api/milestones/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = completedFlagSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid milestone completion flag' });
    try {
      const completed = parsed.data.completed;
      const [updated] = await db
        .update(milestones)
        .set({ completed, completedAt: completed ? new Date() : null })
        .where(and(eq(milestones.id, id), eq(milestones.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Milestone not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update milestone' });
    }
  });

  // Tasks
  app.post('/api/tasks', requireAuth, async (req: AuthRequest, res) => {
    const parsed = taskCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid task input' });
    try {
      const [created] = await db.insert(tasks).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create task' });
    }
  });

  app.patch('/api/tasks/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = completedFlagSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid task completion flag' });
    try {
      const completed = parsed.data.completed;
      const [updated] = await db
        .update(tasks)
        .set({ completed, completedAt: completed ? new Date() : null })
        .where(and(eq(tasks.id, id), eq(tasks.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Task not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update task' });
    }
  });

  app.delete('/api/tasks/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(tasks).where(and(eq(tasks.id, id), eq(tasks.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete task' });
    }
  });

  // ECONOMIC OS
  app.post('/api/economic/net-worth', requireAuth, async (req: AuthRequest, res) => {
    const parsed = netWorthItemSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid asset/liability input' });
    try {
      const [created] = await db.insert(netWorthItems).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save net worth item' });
    }
  });

  app.patch('/api/economic/net-worth/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = netWorthItemUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid asset/liability update input' });
    try {
      const { itemType, name, category, amountCents } = parsed.data;
      const [updated] = await db
        .update(netWorthItems)
        .set({
          ...(itemType !== undefined ? { itemType } : {}),
          ...(name !== undefined ? { name } : {}),
          ...(category !== undefined ? { category } : {}),
          ...(amountCents !== undefined ? { amountCents } : {}),
          updatedAt: new Date(),
        })
        .where(and(eq(netWorthItems.id, id), eq(netWorthItems.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Item not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update net worth item' });
    }
  });

  app.delete('/api/economic/net-worth/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(netWorthItems).where(and(eq(netWorthItems.id, id), eq(netWorthItems.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete item' });
    }
  });

  app.post('/api/economic/debts', requireAuth, async (req: AuthRequest, res) => {
    const parsed = debtAccountCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid debt account input' });
    try {
      const [created] = await db
        .insert(debtAccounts)
        .values({
          userId: req.dbUser!.id,
          name: parsed.data.name,
          category: parsed.data.category,
          balanceCents: parsed.data.balanceCents,
          aprBps: parsed.data.aprBps,
          minPaymentCents: parsed.data.minPaymentCents,
          active: parsed.data.active,
        })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('Failed to create debt account:', error);
      res.status(500).json({ error: 'Failed to save debt account' });
    }
  });

  app.patch('/api/economic/debts/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = debtAccountUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid debt account update input' });
    try {
      const [updated] = await db
        .update(debtAccounts)
        .set({
          ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
          ...(parsed.data.category !== undefined ? { category: parsed.data.category } : {}),
          ...(parsed.data.balanceCents !== undefined ? { balanceCents: parsed.data.balanceCents } : {}),
          ...(parsed.data.aprBps !== undefined ? { aprBps: parsed.data.aprBps } : {}),
          ...(parsed.data.minPaymentCents !== undefined ? { minPaymentCents: parsed.data.minPaymentCents } : {}),
          ...(parsed.data.active !== undefined ? { active: parsed.data.active } : {}),
          updatedAt: new Date(),
        })
        .where(and(eq(debtAccounts.id, id), eq(debtAccounts.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Debt account not found' });
      res.json(updated);
    } catch (error) {
      console.error('Failed to update debt account:', error);
      res.status(500).json({ error: 'Failed to update debt account' });
    }
  });

  app.delete('/api/economic/debts/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db
        .delete(debtAccounts)
        .where(and(eq(debtAccounts.id, id), eq(debtAccounts.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      console.error('Failed to delete debt account:', error);
      res.status(500).json({ error: 'Failed to delete debt account' });
    }
  });

  app.post('/api/economic/debts/import-liabilities', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    try {
      const [liabilities, existingDebts] = await Promise.all([
        db
          .select()
          .from(netWorthItems)
          .where(and(eq(netWorthItems.userId, userId), eq(netWorthItems.itemType, 'liability'))),
        db.select().from(debtAccounts).where(eq(debtAccounts.userId, userId)),
      ]);

      const existingNames = new Set(existingDebts.map((d) => d.name.trim().toLowerCase()));
      const candidates = liabilities.filter(
        (item) => item.amountCents > 0 && !existingNames.has(item.name.trim().toLowerCase())
      );

      let importedCount = 0;
      if (candidates.length > 0) {
        const rowsToInsert = candidates.map((item) => {
          const inferred = inferDebtTermsForLiability(item);
          return {
            userId,
            name: item.name.trim(),
            category: inferred.category,
            balanceCents: item.amountCents,
            aprBps: inferred.aprBps,
            minPaymentCents: inferred.minPaymentCents,
            active: true,
          };
        });
        const inserted = await db.insert(debtAccounts).values(rowsToInsert).returning();
        importedCount = inserted.length;
      }

      const freshList = await db
        .select()
        .from(debtAccounts)
        .where(eq(debtAccounts.userId, userId))
        .orderBy(desc(debtAccounts.active), desc(debtAccounts.aprBps), debtAccounts.id);

      res.status(importedCount > 0 ? 201 : 200).json({
        imported: importedCount,
        debtAccounts: freshList,
      });
    } catch (error) {
      console.error('Failed to import liabilities to debt accounts:', error);
      res.status(500).json({ error: 'Failed to import liabilities' });
    }
  });

  app.patch('/api/economic/debt-config', requireAuth, async (req: AuthRequest, res) => {
    const parsed = debtPayoffConfigSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid debt payoff configuration' });
    const userId = req.dbUser!.id;
    try {
      const [updated] = await db
        .update(userPreferences)
        .set({
          debtPayoffConfig: parsed.data,
          updatedAt: new Date(),
        })
        .where(eq(userPreferences.userId, userId))
        .returning({ debtPayoffConfig: userPreferences.debtPayoffConfig });

      if (!updated) {
        const [inserted] = await db
          .insert(userPreferences)
          .values({
            userId,
            debtPayoffConfig: parsed.data,
          })
          .onConflictDoUpdate({
            target: userPreferences.userId,
            set: {
              debtPayoffConfig: parsed.data,
              updatedAt: new Date(),
            },
          })
          .returning({ debtPayoffConfig: userPreferences.debtPayoffConfig });
        return res.json({ debtPayoffConfig: inserted?.debtPayoffConfig ?? parsed.data });
      }
      res.json({ debtPayoffConfig: updated.debtPayoffConfig });
    } catch (error) {
      console.error('Failed to save debt payoff config:', error);
      res.status(500).json({ error: 'Failed to save debt payoff configuration' });
    }
  });

  app.post('/api/economic/transactions', requireAuth, async (req: AuthRequest, res) => {
    const parsed = transactionCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid transaction input' });
    try {
      const [created] = await db.insert(transactions).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save transaction' });
    }
  });

  app.post('/api/economic/transactions/bulk', requireAuth, async (req: AuthRequest, res) => {
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (rawItems.length === 0 || rawItems.length > 200) {
      return res.status(400).json({ error: 'Provide between 1 and 200 transactions to import.' });
    }
    const validRows: Array<{
      userId: number;
      type: 'income' | 'expense';
      category: string;
      amountCents: number;
      description: string;
      occurredOn: string;
      isRecurring: boolean;
      recurringInterval: 'monthly' | 'weekly' | 'yearly' | null;
    }> = [];
    for (const item of rawItems) {
      const parsed = transactionCreateSchema.safeParse(item);
      if (parsed.success) {
        validRows.push({
          userId: req.dbUser!.id,
          type: parsed.data.type,
          category: parsed.data.category,
          amountCents: parsed.data.amountCents,
          description: parsed.data.description ?? '',
          occurredOn: parsed.data.occurredOn,
          isRecurring: parsed.data.isRecurring ?? false,
          recurringInterval: parsed.data.recurringInterval ?? null,
        });
      }
    }
    if (validRows.length === 0) {
      return res.status(400).json({ error: 'No valid transactions found to import.' });
    }
    try {
      const created = await db.insert(transactions).values(validRows).returning();
      res.status(201).json({ imported: created.length, transactions: created });
    } catch (error) {
      console.error('Bulk transaction import failed:', error);
      res.status(500).json({ error: 'Failed to import transactions' });
    }
  });

  app.post('/api/economic/import/receipt', requireAuth, aiRateLimiter, aiDailyQuotaMiddleware, async (req: AuthRequest, res) => {
    const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64 : '';
    const imageMimeType = typeof req.body?.imageMimeType === 'string' ? req.body.imageMimeType : 'image/jpeg';
    const language = typeof req.body?.language === 'string' ? req.body.language : 'en';
    if (!imageBase64 || imageBase64.length < 32) {
      return res.status(400).json({ error: 'Upload a valid receipt or screenshot image.' });
    }
    if (imageBase64.length > 9_500_000) {
      return res.status(413).json({ error: 'Image is too large. Please upload a smaller photo.' });
    }
    try {
      const [profileRow] = await db
        .select({ currency: profiles.currency, timezone: profiles.timezone })
        .from(profiles)
        .where(eq(profiles.userId, req.dbUser!.id));
      const todayDate = dayKeyForUser(profileRow);
      const currency = profileRow?.currency || 'USD';
      const result = await analyzeReceiptWithGemini({
        imageBase64,
        imageMimeType,
        currency,
        todayDate,
        language,
      });
      res.json(result);
    } catch (error: any) {
      console.error('Receipt analysis failed:', error?.message || error);
      const status = Number(error?.status) || 500;
      const msg = formatGeminiErrorMessage(error, language);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });

  app.delete('/api/economic/transactions/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(transactions).where(and(eq(transactions.id, id), eq(transactions.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete transaction' });
    }
  });

  app.get('/api/economic/recurring', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    try {
      const [profileRow] = await db
        .select({ timezone: profiles.timezone })
        .from(profiles)
        .where(eq(profiles.userId, userId));
      const userToday = dayKeyForUser(profileRow);
      const result = await processDueRecurringTransactions(userId, userToday);
      res.json(result);
    } catch (error) {
      console.error('Failed to list recurring schedules:', error);
      res.status(500).json({ error: 'Failed to load recurring schedules' });
    }
  });

  app.post('/api/economic/recurring', requireAuth, async (req: AuthRequest, res) => {
    const parsed = recurringRuleCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid recurring schedule input' });
    const userId = req.dbUser!.id;
    try {
      const startDay = Number(parsed.data.startDate.slice(8, 10)) || 1;
      const dayOfMonth = parsed.data.dayOfMonth ?? Math.max(1, Math.min(31, startDay));
      const nextRunDate = resolveInitialNextRunDate(
        parsed.data.startDate,
        parsed.data.frequency,
        dayOfMonth
      );

      const [inserted] = await db
        .insert(recurringTransactions)
        .values({
          userId,
          type: parsed.data.type,
          category: parsed.data.category,
          amountCents: parsed.data.amountCents,
          description: parsed.data.description,
          frequency: parsed.data.frequency,
          dayOfMonth,
          startDate: parsed.data.startDate,
          nextRunDate,
          lastRunDate: null,
          endDate: parsed.data.endDate ?? null,
          isSubscription: parsed.data.isSubscription,
          active: parsed.data.active,
          autoPost: parsed.data.autoPost,
        })
        .returning();

      if (!inserted) return res.status(500).json({ error: 'Failed to save recurring schedule' });

      const [profileRow] = await db
        .select({ timezone: profiles.timezone })
        .from(profiles)
        .where(eq(profiles.userId, userId));
      const userToday = dayKeyForUser(profileRow);
      const { createdTransactions, rules } = await processDueRecurringTransactions(userId, userToday);
      const updatedRule = rules.find((r) => r.id === inserted.id) ?? serializeRecurringRuleRow(inserted);

      res.status(201).json({
        rule: updatedRule,
        createdTransactions,
        rules,
      });
    } catch (error) {
      console.error('Failed to create recurring schedule:', error);
      res.status(500).json({ error: 'Failed to save recurring schedule' });
    }
  });

  app.patch('/api/economic/recurring/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = recurringRuleUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid recurring schedule update input' });
    const userId = req.dbUser!.id;
    try {
      const existingRows = await db
        .select()
        .from(recurringTransactions)
        .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, userId)));
      const existing = existingRows[0];
      if (!existing) return res.status(404).json({ error: 'Recurring schedule not found' });

      const nextFrequency = parsed.data.frequency ?? (existing.frequency === 'weekly' || existing.frequency === 'yearly' ? existing.frequency : 'monthly');
      const nextDayOfMonth = parsed.data.dayOfMonth ?? existing.dayOfMonth;
      let resolvedNextRunDate = parsed.data.nextRunDate;
      if (
        resolvedNextRunDate === undefined &&
        (parsed.data.frequency !== undefined || parsed.data.dayOfMonth !== undefined) &&
        !existing.lastRunDate
      ) {
        resolvedNextRunDate = resolveInitialNextRunDate(existing.startDate, nextFrequency, nextDayOfMonth);
      }

      const [updated] = await db
        .update(recurringTransactions)
        .set({
          ...(parsed.data.type !== undefined ? { type: parsed.data.type } : {}),
          ...(parsed.data.category !== undefined ? { category: parsed.data.category } : {}),
          ...(parsed.data.amountCents !== undefined ? { amountCents: parsed.data.amountCents } : {}),
          ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
          ...(parsed.data.frequency !== undefined ? { frequency: parsed.data.frequency } : {}),
          ...(parsed.data.dayOfMonth !== undefined ? { dayOfMonth: parsed.data.dayOfMonth } : {}),
          ...(resolvedNextRunDate !== undefined ? { nextRunDate: resolvedNextRunDate } : {}),
          ...(parsed.data.endDate !== undefined ? { endDate: parsed.data.endDate } : {}),
          ...(parsed.data.isSubscription !== undefined ? { isSubscription: parsed.data.isSubscription } : {}),
          ...(parsed.data.active !== undefined ? { active: parsed.data.active } : {}),
          ...(parsed.data.autoPost !== undefined ? { autoPost: parsed.data.autoPost } : {}),
          updatedAt: new Date(),
        })
        .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, userId)))
        .returning();

      if (!updated) return res.status(404).json({ error: 'Recurring schedule not found' });

      const [profileRow] = await db
        .select({ timezone: profiles.timezone })
        .from(profiles)
        .where(eq(profiles.userId, userId));
      const userToday = dayKeyForUser(profileRow);
      const processed =
        updated.active && updated.autoPost
          ? await processDueRecurringTransactions(userId, userToday)
          : { createdTransactions: [], rules: await listUserRecurringRules(userId) };
      const freshRule =
        processed.rules.find((r) => r.id === updated.id) ?? serializeRecurringRuleRow(updated);

      res.json({
        rule: freshRule,
        createdTransactions: processed.createdTransactions,
        rules: processed.rules,
      });
    } catch (error) {
      console.error('Failed to update recurring schedule:', error);
      res.status(500).json({ error: 'Failed to update recurring schedule' });
    }
  });

  app.post('/api/economic/recurring/run-due', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    try {
      const [profileRow] = await db
        .select({ timezone: profiles.timezone })
        .from(profiles)
        .where(eq(profiles.userId, userId));
      const userToday = dayKeyForUser(profileRow);
      const result = await processDueRecurringTransactions(userId, userToday);
      res.json(result);
    } catch (error) {
      console.error('Failed to process due recurring transactions:', error);
      res.status(500).json({ error: 'Failed to run due recurring transactions' });
    }
  });

  app.post('/api/economic/recurring/:id/run-now', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const userId = req.dbUser!.id;
    try {
      const [profileRow] = await db
        .select({ timezone: profiles.timezone })
        .from(profiles)
        .where(eq(profiles.userId, userId));
      const userToday = dayKeyForUser(profileRow);
      const result = await runRecurringRuleNow(userId, id, userToday);
      if (!result) return res.status(404).json({ error: 'Recurring schedule not found' });
      res.json(result);
    } catch (error) {
      console.error('Failed to post recurring transaction:', error);
      res.status(500).json({ error: 'Failed to post recurring transaction' });
    }
  });

  app.delete('/api/economic/recurring/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db
        .delete(recurringTransactions)
        .where(and(eq(recurringTransactions.id, id), eq(recurringTransactions.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      console.error('Failed to delete recurring schedule:', error);
      res.status(500).json({ error: 'Failed to delete recurring schedule' });
    }
  });

  app.post('/api/economic/budgets', requireAuth, async (req: AuthRequest, res) => {
    const parsed = budgetCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid budget input' });
    try {
      const userId = req.dbUser!.id;
      const existing = await db
        .select()
        .from(budgets)
        .where(
          and(
            eq(budgets.userId, userId),
            eq(budgets.category, parsed.data.category),
            eq(budgets.monthKey, parsed.data.monthKey)
          )
        );
      const firstExisting = existing[0];
      if (firstExisting) {
        const [updated] = await db
          .update(budgets)
          .set({ monthlyLimitCents: parsed.data.monthlyLimitCents })
          .where(and(eq(budgets.id, firstExisting.id), eq(budgets.userId, userId)))
          .returning();
        return res.json(updated);
      }
      const [created] = await db.insert(budgets).values({ userId, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save budget' });
    }
  });

  app.post('/api/economic/savings', requireAuth, async (req: AuthRequest, res) => {
    const parsed = savingsGoalCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid savings goal input' });
    try {
      const [created] = await db.insert(savingsGoals).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create savings goal' });
    }
  });

  app.patch('/api/economic/savings/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = savingsGoalUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid savings update input' });
    try {
      const { currentAmountCents, monthlyContributionCents } = parsed.data;
      const [updated] = await db
        .update(savingsGoals)
        .set({
          ...(currentAmountCents !== undefined ? { currentAmountCents } : {}),
          ...(monthlyContributionCents !== undefined ? { monthlyContributionCents } : {}),
        })
        .where(and(eq(savingsGoals.id, id), eq(savingsGoals.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Savings goal not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update savings goal' });
    }
  });

  app.delete('/api/economic/savings/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(savingsGoals).where(and(eq(savingsGoals.id, id), eq(savingsGoals.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete savings goal' });
    }
  });

  app.post('/api/economic/holdings', requireAuth, async (req: AuthRequest, res) => {
    const parsed = holdingCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid holding input' });
    const userId = req.dbUser!.id;
    try {
      const portfolioId = await getDefaultPortfolioId(userId);
      const [created] = await db
        .insert(investmentHoldings)
        .values({ userId, portfolioId, ...parsed.data })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to register holding' });
    }
  });

  app.patch('/api/economic/holdings/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = holdingUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid holding update input' });
    try {
      const { currentPriceCents, quantity } = parsed.data;
      const [updated] = await db
        .update(investmentHoldings)
        .set({
          ...(currentPriceCents !== undefined ? { currentPriceCents } : {}),
          ...(quantity !== undefined ? { quantity } : {}),
          updatedAt: new Date(),
        })
        .where(and(eq(investmentHoldings.id, id), eq(investmentHoldings.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Holding not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update holding' });
    }
  });

  app.delete('/api/economic/holdings/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(investmentHoldings).where(and(eq(investmentHoldings.id, id), eq(investmentHoldings.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete holding' });
    }
  });

  // PHYSICAL OS
  app.post('/api/physical/programs', requireAuth, async (req: AuthRequest, res) => {
    const parsed = workoutProgramCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid training program data' });
    }
    try {
      const [created] = await db
        .insert(workoutPrograms)
        .values({
          userId: req.dbUser!.id,
          name: parsed.data.name,
          goal: parsed.data.goal,
          daysPerWeek: parsed.data.daysPerWeek,
          scheduleJson: parsed.data.scheduleJson,
          isActive: true,
        })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save training program' });
    }
  });

  app.patch('/api/physical/programs/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = workoutProgramUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid training program update' });
    const d = parsed.data;
    try {
      const [updated] = await db
        .update(workoutPrograms)
        .set({
          ...(d.name !== undefined ? { name: d.name } : {}),
          ...(d.goal !== undefined ? { goal: d.goal } : {}),
          ...(d.daysPerWeek !== undefined ? { daysPerWeek: d.daysPerWeek } : {}),
          ...(d.scheduleJson !== undefined ? { scheduleJson: d.scheduleJson } : {}),
          ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
        })
        .where(and(eq(workoutPrograms.id, id), eq(workoutPrograms.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Routine not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update training program' });
    }
  });

  app.delete('/api/physical/programs/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db
        .delete(workoutPrograms)
        .where(and(eq(workoutPrograms.id, id), eq(workoutPrograms.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete training program' });
    }
  });

  app.post('/api/physical/exercises', requireAuth, async (req: AuthRequest, res) => {
    const parsed = customExerciseCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid exercise data' });
    }
    try {
      const [created] = await db
        .insert(exercises)
        .values({
          userId: req.dbUser!.id,
          name: parsed.data.name,
          muscleGroup: parsed.data.muscleGroup,
          equipment: parsed.data.equipment,
          notes: parsed.data.notes,
          isCustom: true,
        })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create exercise' });
    }
  });

  app.delete('/api/physical/exercises/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db
        .delete(exercises)
        .where(and(eq(exercises.id, id), eq(exercises.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete exercise' });
    }
  });

  app.post('/api/physical/workouts', requireAuth, async (req: AuthRequest, res) => {
    const parsed = workoutCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid workout data' });
    const userId = req.dbUser!.id;
    try {
      const workingSets = parsed.data.sets.filter((s) => s.setType !== 'warmup');
      const volumeSource = workingSets.length > 0 ? workingSets : parsed.data.sets;
      const totalVolume = volumeSource.reduce((acc, s) => acc + s.reps * s.weightKg, 0);
      const [createdWorkout] = await db
        .insert(workouts)
        .values({
          userId,
          programId: parsed.data.programId ?? null,
          title: parsed.data.title,
          performedOn: parsed.data.performedOn,
          durationMinutes: parsed.data.durationMinutes,
          totalVolume: Math.round(totalVolume * 10) / 10,
          notes: parsed.data.notes,
        })
        .returning();

      if (!createdWorkout) {
        throw new Error('Failed to insert workout');
      }

      let insertedSets: any[] = [];
      if (parsed.data.sets.length > 0) {
        insertedSets = await db
          .insert(workoutSets)
          .values(
            parsed.data.sets.map((s) => ({
              userId,
              workoutId: createdWorkout.id,
              exerciseName: s.exerciseName,
              muscleGroup: s.muscleGroup,
              setNumber: s.setNumber,
              reps: s.reps,
              weightKg: s.weightKg,
              durationSeconds: s.durationSeconds,
              restSeconds: s.restSeconds,
              setType: s.setType,
              rpe: s.rpe ?? null,
              supersetGroup: s.supersetGroup ?? '',
              isPr: s.isPr,
              notes: s.notes,
            }))
          )
          .returning();
      }
      await recordProgressEvent(userId, 'physical', 'workout_logged', `Completed ${parsed.data.title}`);
      await syncUserAchievements(userId);
      res.status(201).json({ ...createdWorkout, sets: insertedSets });
    } catch (error) {
      console.error('Workout log failed:', error);
      res.status(500).json({ error: 'Failed to log workout' });
    }
  });

  app.get('/api/physical/ranking', requireAuth, async (req: AuthRequest, res) => {
    const currentUserId = req.dbUser!.id;
    const rawRange = typeof req.query.range === 'string' ? req.query.range : 'month';
    const range = ['week', 'month', '30d', 'all'].includes(rawRange) ? rawRange : 'month';

    const userTz = await getUserTimeZone(currentUserId);
    const userToday = dayKeyForUser(userTz);
    let cutoffIso: string | null = null;
    if (range === 'week') {
      cutoffIso = startOfWeekIso(userToday);
    } else if (range === 'month') {
      cutoffIso = `${monthKeyForUser(userTz)}-01`;
    } else if (range === '30d') {
      cutoffIso = shiftIsoDate(userToday, -30);
    }

    try {
      const [userRows, profileRows, workoutRows, setRows] = await Promise.all([
        db.select({ id: users.id, displayName: users.displayName }).from(users),
        db.select({ userId: profiles.userId, fullName: profiles.fullName, username: profiles.username }).from(profiles),
        db
          .select({
            id: workouts.id,
            userId: workouts.userId,
            performedOn: workouts.performedOn,
            totalVolume: workouts.totalVolume,
          })
          .from(workouts),
        db
          .select({
            workoutId: workoutSets.workoutId,
            userId: workoutSets.userId,
            setType: workoutSets.setType,
            isPr: workoutSets.isPr,
          })
          .from(workoutSets),
      ]);

      const profileNameMap = new Map<number, string>();
      const profileHandleMap = new Map<number, string>();
      for (const p of profileRows) {
        if (p.fullName.trim()) profileNameMap.set(p.userId, p.fullName.trim());
        if (p.username?.trim()) profileHandleMap.set(p.userId, p.username.trim());
      }

      const formatPublicName = (u: { id: number; displayName: string | null }): string => {
        const raw = profileNameMap.get(u.id) || u.displayName?.trim() || '';
        if (raw) {
          const parts = raw.split(/\s+/);
          const first = parts[0] ?? '';
          const secondInitial = parts[1]?.[0];
          if (first && secondInitial) return `${first} ${secondInitial.toUpperCase()}.`;
          if (first) return first;
        }
        return profileHandleMap.get(u.id)?.slice(0, 16) || `Athlete #${u.id}`;
      };

      const filteredWorkouts = cutoffIso
        ? workoutRows.filter((w) => w.performedOn >= cutoffIso)
        : workoutRows;
      const validWorkoutIds = new Set(filteredWorkouts.map((w) => w.id));

      const agg = new Map<
        number,
        {
          workoutsCount: number;
          workingSetsCount: number;
          totalVolume: number;
          prsCount: number;
          activeDates: Set<string>;
        }
      >();

      for (const u of userRows) {
        agg.set(u.id, {
          workoutsCount: 0,
          workingSetsCount: 0,
          totalVolume: 0,
          prsCount: 0,
          activeDates: new Set<string>(),
        });
      }

      for (const w of filteredWorkouts) {
        const bucket = agg.get(w.userId);
        if (!bucket) continue;
        bucket.workoutsCount += 1;
        bucket.totalVolume += w.totalVolume;
        bucket.activeDates.add(w.performedOn);
      }

      for (const s of setRows) {
        if (!validWorkoutIds.has(s.workoutId)) continue;
        const bucket = agg.get(s.userId);
        if (!bucket) continue;
        if (s.setType !== 'warmup') bucket.workingSetsCount += 1;
        if (s.isPr) bucket.prsCount += 1;
      }

      const entriesRaw = userRows
        .map((u) => {
          const stats = agg.get(u.id)!;
          const activeDays = stats.activeDates.size;
          const trainingScore = calculateTrainingXp({
            workoutsCount: stats.workoutsCount,
            workingSetsCount: stats.workingSetsCount,
            prsCount: stats.prsCount,
            totalVolume: stats.totalVolume,
            activeDays,
          });
          const progress = getRankProgressFromXp(trainingScore);
          return {
            userId: u.id,
            displayLabel: formatPublicName(u),
            isCurrentUser: u.id === currentUserId,
            workoutsCount: stats.workoutsCount,
            workingSetsCount: stats.workingSetsCount,
            totalVolume: Math.round(stats.totalVolume),
            prsCount: stats.prsCount,
            activeDays,
            trainingScore,
            rankTier: progress.current.tier,
          };
        })
        .filter((e) => e.isCurrentUser || e.workoutsCount > 0)
        .sort(
          (a, b) =>
            b.trainingScore - a.trainingScore ||
            b.totalVolume - a.totalVolume ||
            b.workoutsCount - a.workoutsCount
        );

      const leaderboard: LeaderboardEntry[] = entriesRaw.map((item, idx) => ({
        rank: idx + 1,
        ...item,
      }));

      res.json({ range, leaderboard });
    } catch (error) {
      console.error('Ranking query failed:', error);
      res.status(500).json({ error: 'Failed to load training ranking' });
    }
  });

  app.delete('/api/physical/workouts/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(workouts).where(and(eq(workouts.id, id), eq(workouts.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete workout' });
    }
  });

  app.post('/api/physical/nutrition', requireAuth, async (req: AuthRequest, res) => {
    const parsed = nutritionCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid nutrition entry' });
    try {
      const [created] = await db.insert(nutritionEntries).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      const badgeSync = await syncUserAchievements(req.dbUser!.id);
      res.status(201).json({ ...created, ...badgeSync });
    } catch (error) {
      res.status(500).json({ error: 'Failed to log nutrition entry' });
    }
  });

  app.post('/api/physical/nutrition/batch', requireAuth, async (req: AuthRequest, res) => {
    const parsed = nutritionBatchCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid batch nutrition entries' });
    const userId = req.dbUser!.id;
    try {
      const created = await db
        .insert(nutritionEntries)
        .values(parsed.data.items.map((item) => ({ userId, ...item })))
        .returning();
      const badgeSync = await syncUserAchievements(userId);
      res.status(201).json({ created, ...badgeSync });
    } catch (error) {
      res.status(500).json({ error: 'Failed to log batch nutrition entries' });
    }
  });

  app.post('/api/physical/nutrition/clear', requireAuth, async (req: AuthRequest, res) => {
    const parsed = nutritionClearSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid clear nutrition payload' });
    const userId = req.dbUser!.id;
    try {
      const conditions = [
        eq(nutritionEntries.userId, userId),
        eq(nutritionEntries.loggedOn, parsed.data.loggedOn),
      ];
      if (parsed.data.mealType) {
        conditions.push(eq(nutritionEntries.mealType, parsed.data.mealType));
      }
      const deletedRows = await db
        .delete(nutritionEntries)
        .where(and(...conditions))
        .returning({ id: nutritionEntries.id });
      res.json({ deletedIds: deletedRows.map((r) => r.id) });
    } catch (error) {
      res.status(500).json({ error: 'Failed to clear nutrition entries' });
    }
  });

  app.post('/api/physical/nutrition/analyze', requireAuth, aiRateLimiter, aiDailyQuotaMiddleware, async (req: AuthRequest, res) => {
    const parsed = nutritionAnalyzeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Provide a meal description or photo.' });
    }
    let reservedFreeScanDate: string | null = null;
    let consumedPrefPatch: typeof userPreferences.$inferSelect | null = null;
    const userId = req.dbUser!.id;
    try {
      if (parsed.data.imageBase64) {
        const summary = await getUserSubscriptionSummary(userId);
        const hasActiveSub = summary.status === 'active' || summary.status === 'trialing';
        if (!hasActiveSub) {
          const [profile] = await db
            .select({ planTier: profiles.planTier, timezone: profiles.timezone })
            .from(profiles)
            .where(eq(profiles.userId, userId))
            .limit(1);
          if (!profile || profile.planTier !== 'pro') {
            const scanGate = await withUserKeyLock(`adreward:${userId}`, async () => {
              const [prefRow] = await db
                .select({ gamificationState: userPreferences.gamificationState })
                .from(userPreferences)
                .where(eq(userPreferences.userId, userId))
                .limit(1);
              const curGs = prefRow?.gamificationState ?? {
                soundEnabled: true,
                hapticsEnabled: true,
                bonusXp: 0,
                claimedQuestDates: [],
                extraFreezeShields: 0,
              };
              const progress = getDailyAiScanUnlockProgress(curGs, profile, new Date());
              if (progress.availableScans <= 0) {
                return { allowed: false as const, prefRow: null, dateKey: progress.dateKey };
              }
              const nextState = {
                soundEnabled: curGs.soundEnabled ?? true,
                hapticsEnabled: curGs.hapticsEnabled ?? true,
                bonusXp: Math.max(0, Number(curGs.bonusXp ?? 0) || 0),
                claimedQuestDates: Array.isArray(curGs.claimedQuestDates) ? curGs.claimedQuestDates : [],
                extraFreezeShields: Math.max(0, Math.min(5, Number(curGs.extraFreezeShields ?? 0) || 0)),
                ...(curGs.adRewards ? { adRewards: curGs.adRewards } : {}),
                ...(curGs.kairoShop ? { kairoShop: curGs.kairoShop } : {}),
                aiScanUnlocks: {
                  date: progress.dateKey,
                  granted: progress.grantedToday,
                  used: progress.usedToday + 1,
                },
              };
              const [updatedPref] = await db
                .update(userPreferences)
                .set({
                  gamificationState: nextState,
                  updatedAt: new Date(),
                })
                .where(eq(userPreferences.userId, userId))
                .returning();
              return { allowed: true as const, prefRow: updatedPref ?? null, dateKey: progress.dateKey };
            });

            if (!scanGate.allowed) {
              return res.status(403).json({
                error:
                  'Photo meal scanning is a Pro feature. Watch a short sponsor ad to unlock a free scan today, or activate Pro.',
                code: 'PRO_REQUIRED',
              });
            }
            reservedFreeScanDate = scanGate.dateKey;
            consumedPrefPatch = scanGate.prefRow;
          }
        }
      }
      const result = await analyzeMealWithGemini(parsed.data);
      res.json({
        ...result,
        ...(consumedPrefPatch ? { workspacePatch: { preferences: consumedPrefPatch } } : {}),
      });
    } catch (error: any) {
      if (reservedFreeScanDate) {
        try {
          await withUserKeyLock(`adreward:${userId}`, async () => {
            const [prefRow] = await db
              .select({ gamificationState: userPreferences.gamificationState })
              .from(userPreferences)
              .where(eq(userPreferences.userId, userId))
              .limit(1);
            const curGs = prefRow?.gamificationState;
            if (curGs?.aiScanUnlocks && curGs.aiScanUnlocks.date === reservedFreeScanDate && curGs.aiScanUnlocks.used > 0) {
              const nextState = {
                soundEnabled: curGs.soundEnabled ?? true,
                hapticsEnabled: curGs.hapticsEnabled ?? true,
                bonusXp: Math.max(0, Number(curGs.bonusXp ?? 0) || 0),
                claimedQuestDates: Array.isArray(curGs.claimedQuestDates) ? curGs.claimedQuestDates : [],
                extraFreezeShields: Math.max(0, Math.min(5, Number(curGs.extraFreezeShields ?? 0) || 0)),
                ...(curGs.adRewards ? { adRewards: curGs.adRewards } : {}),
                ...(curGs.kairoShop ? { kairoShop: curGs.kairoShop } : {}),
                aiScanUnlocks: {
                  date: curGs.aiScanUnlocks.date,
                  granted: curGs.aiScanUnlocks.granted,
                  used: Math.max(0, curGs.aiScanUnlocks.used - 1),
                },
              };
              await db
                .update(userPreferences)
                .set({ gamificationState: nextState, updatedAt: new Date() })
                .where(eq(userPreferences.userId, userId));
            }
          });
        } catch (refundErr) {
          console.error('Failed to refund AI scan credit:', refundErr);
        }
      }
      console.error('Meal analysis failed:', error);
      const lang = typeof parsed.data.language === 'string' ? parsed.data.language : 'en';
      const formatted = formatGeminiErrorMessage(error, lang);
      res.status(formatted.status >= 400 && formatted.status < 600 ? formatted.status : 500).json({
        error: formatted.message,
      });
    }
  });

  app.get('/api/physical/nutrition/barcode/:code', requireAuth, barcodeRateLimiter, async (req: AuthRequest, res) => {
    const rawCode = String(req.params.code || '').replace(/\D+/g, '');
    if (!isValidBarcode(rawCode)) {
      return res.status(400).json({ error: 'Enter a valid 8 to 14 digit barcode.' });
    }
    try {
      const product = await lookupOpenFoodFactsBarcode(rawCode);
      if (!product) {
        return res.status(404).json({ error: 'Barcode product not found in food database.' });
      }
      res.json(product);
    } catch (error: any) {
      console.error('Barcode lookup failed:', error);
      res.status(502).json({ error: 'Unable to reach barcode food database.' });
    }
  });

  app.patch('/api/physical/nutrition/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = nutritionUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid nutrition update payload' });
    try {
      const [updated] = await db
        .update(nutritionEntries)
        .set(parsed.data)
        .where(and(eq(nutritionEntries.id, id), eq(nutritionEntries.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Nutrition entry not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update nutrition entry' });
    }
  });

  app.delete('/api/physical/nutrition/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(nutritionEntries).where(and(eq(nutritionEntries.id, id), eq(nutritionEntries.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete nutrition entry' });
    }
  });

  app.post('/api/physical/meal-plans', requireAuth, async (req: AuthRequest, res) => {
    const parsed = mealPlanCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid meal plan input' });
    }
    try {
      const [created] = await db
        .insert(mealPlans)
        .values({
          userId: req.dbUser!.id,
          dayOfWeek: parsed.data.dayOfWeek,
          mealType: parsed.data.mealType,
          mealName: parsed.data.mealName,
          calories: parsed.data.calories,
          proteinG: parsed.data.proteinG,
          carbsG: parsed.data.carbsG,
          fatG: parsed.data.fatG,
          ingredients: parsed.data.ingredients,
        })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to add meal plan' });
    }
  });

  app.delete('/api/physical/meal-plans/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(mealPlans).where(and(eq(mealPlans.id, id), eq(mealPlans.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete meal plan' });
    }
  });

  // Custom Foods Database
  app.post('/api/physical/foods', requireAuth, async (req: AuthRequest, res) => {
    const parsed = customFoodCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid food item data' });
    try {
      const check = await verifyCustomFoodLimitForFreePlan(req.dbUser!.id);
      if (!check.allowed) {
        return res.status(403).json({
          code: 'PRO_REQUIRED',
          feature: 'limits',
          error: `Free plan allows up to ${check.limit} custom foods. Upgrade to Kairos Performance Pro for unlimited foods.`,
        });
      }
      const [created] = await db
        .insert(foodItems)
        .values({ userId: req.dbUser!.id, ...parsed.data })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('Custom food creation failed:', error);
      res.status(500).json({ error: 'Failed to create custom food' });
    }
  });

  app.patch('/api/physical/foods/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = customFoodCreateSchema.partial().safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid update payload' });
    try {
      const [updated] = await db
        .update(foodItems)
        .set(parsed.data)
        .where(and(eq(foodItems.id, id), eq(foodItems.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Food item not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update custom food' });
    }
  });

  app.delete('/api/physical/foods/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(foodItems).where(and(eq(foodItems.id, id), eq(foodItems.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete custom food' });
    }
  });

  // Custom Recipes Database
  app.post('/api/physical/recipes', requireAuth, async (req: AuthRequest, res) => {
    const parsed = recipeCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid recipe data' });
    try {
      const check = await verifyCustomRecipeLimitForFreePlan(req.dbUser!.id);
      if (!check.allowed) {
        return res.status(403).json({
          code: 'PRO_REQUIRED',
          feature: 'limits',
          error: `Free plan allows up to ${check.limit} custom recipes. Upgrade to Kairos Performance Pro for unlimited recipes.`,
        });
      }
      const [created] = await db
        .insert(recipes)
        .values({ userId: req.dbUser!.id, ...parsed.data })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('Recipe creation failed:', error);
      res.status(500).json({ error: 'Failed to create recipe' });
    }
  });

  app.patch('/api/physical/recipes/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    const parsed = recipeCreateSchema.partial().safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid recipe update payload' });
    try {
      const [updated] = await db
        .update(recipes)
        .set(parsed.data)
        .where(and(eq(recipes.id, id), eq(recipes.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Recipe not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update recipe' });
    }
  });

  app.delete('/api/physical/recipes/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(recipes).where(and(eq(recipes.id, id), eq(recipes.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete recipe' });
    }
  });

  app.post('/api/physical/measurements', requireAuth, async (req: AuthRequest, res) => {
    const parsed = measurementCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid measurement input' });
    try {
      const [created] = await db
        .insert(bodyMeasurements)
        .values({ userId: req.dbUser!.id, ...parsed.data })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to log body measurement' });
    }
  });

  app.post('/api/physical/achievements/evaluate', requireAuth, async (req: AuthRequest, res) => {
    try {
      const result = await syncUserAchievements(req.dbUser!.id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: 'Failed to evaluate achievement badges' });
    }
  });

  // MENTAL OS
  app.post('/api/mental/work', requireAuth, async (req: AuthRequest, res) => {
    const parsed = workSessionCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid work session input' });
    try {
      const [created] = await db.insert(workSessions).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to log work session' });
    }
  });

  app.post('/api/mental/study', requireAuth, async (req: AuthRequest, res) => {
    const parsed = studySessionCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid study session input' });
    try {
      const [created] = await db.insert(studySessions).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to log study session' });
    }
  });

  app.post('/api/mental/books', requireAuth, async (req: AuthRequest, res) => {
    const parsed = bookCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid book input' });
    try {
      const [created] = await db.insert(books).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to add book' });
    }
  });

  app.post('/api/mental/books/:id/reading', requireAuth, async (req: AuthRequest, res) => {
    const bookId = parsePositiveIntId(req.params.id);
    if (!bookId) return res.status(400).json({ error: 'Invalid book ID' });
    const parsed = readingSessionCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid reading session input' });
    const userId = req.dbUser!.id;
    try {
      const [book] = await db.select().from(books).where(and(eq(books.id, bookId), eq(books.userId, userId)));
      if (!book) return res.status(404).json({ error: 'Book not found' });

      const { pagesRead, durationMinutes, notes } = parsed.data;
      const sessionDate = parsed.data.sessionDate ?? dayKeyForUser(await getUserTimeZone(userId));

      const [session] = await db
        .insert(readingSessions)
        .values({ userId, bookId, pagesRead, durationMinutes, sessionDate, notes })
        .returning();

      const nextPages = Math.min(book.totalPages, book.pagesRead + pagesRead);
      const nextStatus = nextPages >= book.totalPages ? 'completed' : 'reading';
      const [updatedBook] = await db
        .update(books)
        .set({
          pagesRead: nextPages,
          status: nextStatus,
          completedOn: nextStatus === 'completed' ? sessionDate : book.completedOn,
          ...(notes ? { keyTakeaways: book.keyTakeaways ? `${book.keyTakeaways}\n${notes}` : notes } : {}),
        })
        .where(and(eq(books.id, bookId), eq(books.userId, userId)))
        .returning();

      res.status(201).json({ session, book: updatedBook });
    } catch (error) {
      res.status(500).json({ error: 'Failed to log reading session' });
    }
  });

  app.post('/api/mental/sleep', requireAuth, async (req: AuthRequest, res) => {
    const parsed = sleepEntryCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid sleep entry input' });
    try {
      const [created] = await db.insert(sleepEntries).values({ userId: req.dbUser!.id, ...parsed.data }).returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to log sleep entry' });
    }
  });

  // Unified Cross-Pillar Daily Habits (Economic, Physical, Mental)
  app.post('/api/habits', requireAuth, async (req: AuthRequest, res) => {
    const parsed = habitCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid habit input' });
    try {
      const check = await verifyHabitLimitForFreePlan(req.dbUser!.id);
      if (!check.allowed) {
        return res.status(403).json({
          code: 'PRO_REQUIRED',
          feature: 'limits',
          error: `Free plan allows up to ${check.limit} habits. Upgrade to Kairos Performance Pro for unlimited habits.`,
        });
      }
      const [created] = await db
        .insert(habits)
        .values({ userId: req.dbUser!.id, ...parsed.data })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create habit' });
    }
  });

  app.patch('/api/habits/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid habit ID' });
    const parsed = habitUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid habit update payload' });
    try {
      const [updated] = await db
        .update(habits)
        .set(parsed.data)
        .where(and(eq(habits.id, id), eq(habits.userId, req.dbUser!.id)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Habit not found' });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update habit' });
    }
  });

  app.post('/api/habits/:id/toggle', requireAuth, async (req: AuthRequest, res) => {
    const habitId = parsePositiveIntId(req.params.id);
    if (!habitId) return res.status(400).json({ error: 'Invalid habit ID' });
    const parsed = habitToggleSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid habit completion payload' });
    const userId = req.dbUser!.id;
    try {
      const completedOn = parsed.data.completedOn ?? dayKeyForUser(await getUserTimeZone(userId));
      const [habit] = await db.select().from(habits).where(and(eq(habits.id, habitId), eq(habits.userId, userId)));
      if (!habit) return res.status(404).json({ error: 'Habit not found' });

      const existing = await db
        .select()
        .from(habitCompletions)
        .where(
          and(
            eq(habitCompletions.userId, userId),
            eq(habitCompletions.habitId, habitId),
            eq(habitCompletions.completedOn, completedOn)
          )
        );
      const firstExisting = existing[0];
      if (firstExisting) {
        await db.delete(habitCompletions).where(eq(habitCompletions.id, firstExisting.id));
        return res.json({ completed: false, completedOn });
      }
      const [created] = await db
        .insert(habitCompletions)
        .values({ userId, habitId, completedOn, notes: parsed.data.notes })
        .returning();
      await recordProgressEvent(userId, habit.pillar, 'habit_completed', `Completed ${habit.name}`);
      const badgeSync = await syncUserAchievements(userId);
      res.status(201).json({ completed: true, completion: created, ...badgeSync });
    } catch (error) {
      res.status(500).json({ error: 'Failed to toggle habit completion' });
    }
  });

  app.delete('/api/habits/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid ID' });
    try {
      await db.delete(habits).where(and(eq(habits.id, id), eq(habits.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete habit' });
    }
  });

  // Daily Quests 100% Chest Claim (idempotent per date, locked per user)
  app.post('/api/gamification/claim-quest', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    const parsed = claimQuestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid quest date format' });
    }
    try {
      const responseBody = await withUserKeyLock(`quest:${userId}`, async () => {
        await getUserSubscriptionSummary(userId);
        const [[prefRow], [profileRow]] = await Promise.all([
          db
            .select({ gamificationState: userPreferences.gamificationState })
            .from(userPreferences)
            .where(eq(userPreferences.userId, userId))
            .limit(1),
          db
            .select({ planTier: profiles.planTier, timezone: profiles.timezone })
            .from(profiles)
            .where(eq(profiles.userId, userId))
            .limit(1),
        ]);

        const rawDate = parsed.data.date ?? dayKeyForUser(profileRow);

        const currentState = prefRow?.gamificationState ?? {
          soundEnabled: true,
          hapticsEnabled: true,
          bonusXp: 0,
          claimedQuestDates: [],
          extraFreezeShields: 0,
        };

        const claimedDates = Array.isArray(currentState.claimedQuestDates) ? currentState.claimedQuestDates : [];
        if (claimedDates.includes(rawDate)) {
          const [latestPrefRow] = await db
            .select()
            .from(userPreferences)
            .where(eq(userPreferences.userId, userId))
            .limit(1);
          return {
            alreadyClaimed: true,
            rewardXp: 0,
            grantedShield: false,
            workspacePatch: { preferences: latestPrefRow },
          };
        }

        const entitlements = getPlanEntitlements(profileRow?.planTier);

        const rewardXp = entitlements.isPro ? 125 : 100;
        const currentShields = Number(currentState.extraFreezeShields ?? 0) || 0;
        const grantedShield = currentShields < entitlements.extraFreezeShieldCap;
        const nextState = {
          soundEnabled: currentState.soundEnabled ?? true,
          hapticsEnabled: currentState.hapticsEnabled ?? true,
          bonusXp: Math.max(0, Number(currentState.bonusXp ?? 0) || 0) + rewardXp,
          claimedQuestDates: [...claimedDates, rawDate].slice(-180),
          extraFreezeShields: grantedShield ? currentShields + 1 : currentShields,
          ...(currentState.adRewards ? { adRewards: currentState.adRewards } : {}),
          ...(currentState.aiScanUnlocks ? { aiScanUnlocks: currentState.aiScanUnlocks } : {}),
          ...(currentState.kairoShop ? { kairoShop: currentState.kairoShop } : {}),
        };

        const [updatedPrefRow] = await db
          .update(userPreferences)
          .set({
            gamificationState: nextState,
            updatedAt: new Date(),
          })
          .where(eq(userPreferences.userId, userId))
          .returning();

        await recordProgressEvent(
          userId,
          'mental',
          'daily_chest_claimed',
          `Opened daily quest chest (${rawDate}) for +${rewardXp} XP`
        );

        return {
          alreadyClaimed: false,
          rewardXp,
          grantedShield,
          workspacePatch: { preferences: updatedPrefRow },
        };
      });
      res.json(responseBody);
    } catch (error) {
      console.error('Claim daily quest chest error:', error);
      res.status(500).json({ error: 'Failed to claim daily quest chest' });
    }
  });

  // Kairo Companion Shop: Purchase & Equip appearance, hats, and aura effects using earned points
  app.post('/api/gamification/shop/purchase', requireAuth, async (req: AuthRequest, res) => {
    const parsed = kairoShopPurchaseSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid companion customization item' });
    }
    const userId = req.dbUser!.id;
    try {
      const outcome = await withUserKeyLock(`shop:${userId}`, async () => {
        const bootstrapData = await getBootstrapData(userId);
        const xpSummary = computeXpSummary(bootstrapData as unknown as BootstrapPayload);
        const currentGs = bootstrapData.preferences?.gamificationState ?? {
          soundEnabled: true,
          hapticsEnabled: true,
          bonusXp: 0,
          claimedQuestDates: [],
          extraFreezeShields: 0,
        };

        const purchase = applyShopPurchase(
          xpSummary.totalXp,
          currentGs,
          parsed.data.slot,
          parsed.data.itemId
        );

        if (!purchase.ok) {
          if (purchase.code === 'ITEM_NOT_FOUND') {
            return {
              status: 404 as const,
              body: { error: 'Customization item not found.' },
            };
          }
          return {
            status: 400 as const,
            body: {
              error: `Not enough points (${purchase.availablePoints} available, ${purchase.requiredPoints} required).`,
              code: 'INSUFFICIENT_POINTS',
              availablePoints: purchase.availablePoints,
              requiredPoints: purchase.requiredPoints,
            },
          };
        }

        const nextState = {
          soundEnabled: currentGs.soundEnabled ?? true,
          hapticsEnabled: currentGs.hapticsEnabled ?? true,
          bonusXp: Math.max(0, Number(currentGs.bonusXp ?? 0) || 0),
          claimedQuestDates: Array.isArray(currentGs.claimedQuestDates)
            ? currentGs.claimedQuestDates
            : [],
          extraFreezeShields: Math.max(0, Math.min(5, Number(currentGs.extraFreezeShields ?? 0) || 0)),
          ...(currentGs.adRewards ? { adRewards: currentGs.adRewards } : {}),
          ...(currentGs.aiScanUnlocks ? { aiScanUnlocks: currentGs.aiScanUnlocks } : {}),
          kairoShop: purchase.nextShopState,
        };

        const [updatedPrefRow] = await db
          .update(userPreferences)
          .set({
            gamificationState: nextState,
            updatedAt: new Date(),
          })
          .where(eq(userPreferences.userId, userId))
          .returning();

        if (!purchase.alreadyOwned) {
          await recordProgressEvent(
            userId,
            'mental',
            'kairo_shop_purchase',
            `Unlocked ${purchase.item.slot}:${purchase.item.id} for ${purchase.costCharged} points`
          );
        }

        return {
          status: 200 as const,
          body: {
            alreadyOwned: purchase.alreadyOwned,
            costCharged: purchase.costCharged,
            availablePoints: purchase.availablePoints,
            totalEarnedXp: xpSummary.totalXp,
            kairoShop: purchase.nextShopState,
            workspacePatch: { preferences: updatedPrefRow },
          },
        };
      });

      res.status(outcome.status).json(outcome.body);
    } catch (error) {
      console.error('Kairo shop purchase error:', error);
      res.status(500).json({ error: 'Failed to unlock companion customization' });
    }
  });

  app.post('/api/gamification/shop/equip', requireAuth, async (req: AuthRequest, res) => {
    const parsed = kairoShopEquipSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid equip selection' });
    }
    const userId = req.dbUser!.id;
    try {
      const outcome = await withUserKeyLock(`shop:${userId}`, async () => {
        const [prefRow] = await db
          .select({ gamificationState: userPreferences.gamificationState })
          .from(userPreferences)
          .where(eq(userPreferences.userId, userId))
          .limit(1);

        const currentGs = prefRow?.gamificationState ?? {
          soundEnabled: true,
          hapticsEnabled: true,
          bonusXp: 0,
          claimedQuestDates: [],
          extraFreezeShields: 0,
        };

        const equip = applyShopEquip(currentGs, parsed.data.slot, parsed.data.itemId);
        if (!equip.ok) {
          if (equip.code === 'ITEM_NOT_FOUND') {
            return { status: 404 as const, body: { error: 'Customization item not found.' } };
          }
          return { status: 403 as const, body: { error: 'Unlock this item before equipping it.' } };
        }

        const nextState = {
          soundEnabled: currentGs.soundEnabled ?? true,
          hapticsEnabled: currentGs.hapticsEnabled ?? true,
          bonusXp: Math.max(0, Number(currentGs.bonusXp ?? 0) || 0),
          claimedQuestDates: Array.isArray(currentGs.claimedQuestDates)
            ? currentGs.claimedQuestDates
            : [],
          extraFreezeShields: Math.max(0, Math.min(5, Number(currentGs.extraFreezeShields ?? 0) || 0)),
          ...(currentGs.adRewards ? { adRewards: currentGs.adRewards } : {}),
          ...(currentGs.aiScanUnlocks ? { aiScanUnlocks: currentGs.aiScanUnlocks } : {}),
          kairoShop: equip.nextShopState,
        };

        const [updatedPrefRow] = await db
          .update(userPreferences)
          .set({
            gamificationState: nextState,
            updatedAt: new Date(),
          })
          .where(eq(userPreferences.userId, userId))
          .returning();

        return {
          status: 200 as const,
          body: {
            kairoShop: equip.nextShopState,
            workspacePatch: { preferences: updatedPrefRow },
          },
        };
      });

      res.status(outcome.status).json(outcome.body);
    } catch (error) {
      console.error('Kairo shop equip error:', error);
      res.status(500).json({ error: 'Failed to equip companion customization' });
    }
  });

  // Rewarded Ad XP claim for non-Pro users (server-verified daily cap + cooldown + concurrency lock)
  app.post('/api/ads/reward', requireAuth, async (req: AuthRequest, res) => {
    const parsed = adRewardClaimSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid ad reward payload' });
    }
    const userId = req.dbUser!.id;

    try {
      const outcome = await withUserKeyLock(`adreward:${userId}`, async () => {
        await getUserSubscriptionSummary(userId);
        const [profileRow] = await db
          .select({ planTier: profiles.planTier, timezone: profiles.timezone })
          .from(profiles)
          .where(eq(profiles.userId, userId))
          .limit(1);

        const entitlements = getPlanEntitlements(profileRow?.planTier);
        if (entitlements.isPro) {
          return {
            status: 403 as const,
            body: { error: 'Pro members are ad-free and already earn +25% bonus XP.' },
          };
        }

        const [prefRow] = await db
          .select({ gamificationState: userPreferences.gamificationState })
          .from(userPreferences)
          .where(eq(userPreferences.userId, userId))
          .limit(1);

        const currentState = prefRow?.gamificationState ?? {
          soundEnabled: true,
          hapticsEnabled: true,
          bonusXp: 0,
          claimedQuestDates: [],
          extraFreezeShields: 0,
        };

        const now = new Date();
        const quota = evaluateDailyAdRewardQuota(currentState, profileRow, now);
        const rewardType = parsed.data.rewardType ?? 'xp';

        if (!quota.canClaimQuota) {
          return {
            status: 429 as const,
            body: {
              error: `Daily sponsor reward limit reached (${DAILY_AD_REWARD_LIMIT}/day). Upgrade to Pro for unlimited +25% XP.`,
            },
          };
        }

        if (quota.inCooldown) {
          return {
            status: 429 as const,
            body: { error: 'Please finish watching the full sponsor break before claiming again.' },
          };
        }

        const aiScanQuota = getDailyAiScanUnlockProgress(currentState, profileRow, now);
        if (rewardType === 'ai_scan' && aiScanQuota.remainingUnlockableToday <= 0) {
          return {
            status: 429 as const,
            body: {
              error: `Daily AI meal scan unlock limit reached (${DAILY_AI_SCAN_UNLOCK_LIMIT}/day). Upgrade to Pro for unlimited photo scans.`,
            },
          };
        }

        const nextAiScanUnlocks =
          rewardType === 'ai_scan'
            ? {
                date: quota.dateKey,
                granted: aiScanQuota.grantedToday + 1,
                used: aiScanQuota.usedToday,
              }
            : currentState.aiScanUnlocks && currentState.aiScanUnlocks.date === quota.dateKey
              ? currentState.aiScanUnlocks
              : undefined;

        const nextCount = quota.usedToday + 1;
        const nextState = {
          soundEnabled: currentState.soundEnabled ?? true,
          hapticsEnabled: currentState.hapticsEnabled ?? true,
          bonusXp: Math.max(0, Number(currentState.bonusXp ?? 0) || 0) + AD_REWARD_XP,
          claimedQuestDates: Array.isArray(currentState.claimedQuestDates)
            ? currentState.claimedQuestDates
            : [],
          extraFreezeShields: Math.max(0, Math.min(5, Number(currentState.extraFreezeShields ?? 0) || 0)),
          adRewards: {
            date: quota.dateKey,
            count: nextCount,
            lastClaimedAt: now.toISOString(),
          },
          ...(nextAiScanUnlocks ? { aiScanUnlocks: nextAiScanUnlocks } : {}),
          ...(currentState.kairoShop ? { kairoShop: currentState.kairoShop } : {}),
        };

        const [updatedPrefRow] = await db
          .update(userPreferences)
          .set({
            gamificationState: nextState,
            updatedAt: new Date(),
          })
          .where(eq(userPreferences.userId, userId))
          .returning();

        await recordProgressEvent(
          userId,
          rewardType === 'ai_scan' ? 'physical' : 'mental',
          'ad_reward_claimed',
          rewardType === 'ai_scan'
            ? `Unlocked 1 AI meal photo scan + ${AD_REWARD_XP} XP (${parsed.data.placement})`
            : `Completed sponsor break (${parsed.data.placement}) for +${AD_REWARD_XP} XP`
        );

        const nextAiScanProgress = getDailyAiScanUnlockProgress(nextState, profileRow, now);

        return {
          status: 200 as const,
          body: {
            rewardXp: AD_REWARD_XP,
            rewardType,
            remainingToday: Math.max(0, DAILY_AD_REWARD_LIMIT - nextCount),
            dailyLimit: DAILY_AD_REWARD_LIMIT,
            aiScanAvailable: nextAiScanProgress.availableScans,
            aiScanRemainingToUnlock: nextAiScanProgress.remainingUnlockableToday,
            workspacePatch: { preferences: updatedPrefRow },
          },
        };
      });

      return res.status(outcome.status).json(outcome.body);
    } catch (error) {
      console.error('Claim ad reward error:', error);
      res.status(500).json({ error: 'Failed to record sponsor reward' });
    }
  });

  // Daily Reflective Journal
  app.post('/api/mental/journal', requireAuth, async (req: AuthRequest, res) => {
    const parsed = journalEntryCreateSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid journal entry input', details: parsed.error.flatten() });
    }
    const userId = req.dbUser!.id;
    const { entryDate, promptKey, promptText, promptTheme, content, moodRating } = parsed.data;
    const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
    try {
      const existing = await db
        .select()
        .from(journalEntries)
        .where(
          and(
            eq(journalEntries.userId, userId),
            eq(journalEntries.entryDate, entryDate),
            eq(journalEntries.promptKey, promptKey)
          )
        );

      const firstExisting = existing[0];
      if (firstExisting) {
        const [updated] = await db
          .update(journalEntries)
          .set({
            content,
            wordCount,
            moodRating: moodRating ?? null,
            promptText,
            promptTheme,
            updatedAt: new Date(),
          })
          .where(and(eq(journalEntries.id, firstExisting.id), eq(journalEntries.userId, userId)))
          .returning();
        if (!updated) throw new Error('Failed to update journal entry');
        return res.json({
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        });
      }

      const [created] = await db
        .insert(journalEntries)
        .values({
          userId,
          entryDate,
          promptKey,
          promptText,
          promptTheme,
          content,
          moodRating: moodRating ?? null,
          wordCount,
        })
        .returning();
      if (!created) throw new Error('Failed to create journal entry');

      await recordProgressEvent(userId, 'mental', 'journal_entry', `Journal reflection (${entryDate})`);
      res.status(201).json({
        ...created,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      });
    } catch (error) {
      console.error('Failed to save journal entry:', error);
      res.status(500).json({ error: 'Failed to save journal entry' });
    }
  });

  app.patch('/api/mental/journal/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid journal entry ID' });
    const parsed = journalEntryUpdateSchema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: 'Invalid journal update payload' });
    const userId = req.dbUser!.id;
    try {
      const patch: Record<string, unknown> = { updatedAt: new Date() };
      if (parsed.data.content !== undefined) {
        patch.content = parsed.data.content;
        patch.wordCount = parsed.data.content.trim().split(/\s+/).filter(Boolean).length;
      }
      if (parsed.data.moodRating !== undefined) {
        patch.moodRating = parsed.data.moodRating;
      }
      const [updated] = await db
        .update(journalEntries)
        .set(patch)
        .where(and(eq(journalEntries.id, id), eq(journalEntries.userId, userId)))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Journal entry not found' });
      res.json({
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update journal entry' });
    }
  });

  app.delete('/api/mental/journal/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid journal entry ID' });
    try {
      await db
        .delete(journalEntries)
        .where(and(eq(journalEntries.id, id), eq(journalEntries.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete journal entry' });
    }
  });

  // Mental Pillar: Daily Affirmation
  app.get('/api/mental/affirmation', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    const rawDate = typeof req.query.date === 'string' ? req.query.date.trim() : '';
    try {
      const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
        ? rawDate
        : dayKeyForUser(await getUserTimeZone(userId));
      const [todayRows, recentRows] = await Promise.all([
        db
          .select()
          .from(dailyAffirmations)
          .where(
            and(
              eq(dailyAffirmations.userId, userId),
              eq(dailyAffirmations.affirmationDate, targetDate)
            )
          )
          .limit(1),
        db
          .select()
          .from(dailyAffirmations)
          .where(eq(dailyAffirmations.userId, userId))
          .orderBy(desc(dailyAffirmations.affirmationDate), desc(dailyAffirmations.updatedAt))
          .limit(10),
      ]);

      const serialize = (row: typeof dailyAffirmations.$inferSelect) => ({
        id: row.id,
        affirmationDate: row.affirmationDate,
        text: row.text,
        createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
        updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
      });

      res.json({
        affirmation: todayRows[0] ? serialize(todayRows[0]) : null,
        latestAffirmation: recentRows[0] ? serialize(recentRows[0]) : null,
        recentAffirmations: recentRows.map(serialize),
      });
    } catch (error) {
      console.error('Failed to fetch daily affirmation:', error);
      res.status(500).json({ error: 'Failed to load daily affirmation' });
    }
  });

  app.put('/api/mental/affirmation', requireAuth, async (req: AuthRequest, res) => {
    const parsed = dailyAffirmationUpsertSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid daily affirmation input',
      });
    }
    const userId = req.dbUser!.id;
    const now = new Date();
    try {
      const affirmationDate = parsed.data.affirmationDate ?? dayKeyForUser(await getUserTimeZone(userId), now);
      const [saved] = await db
        .insert(dailyAffirmations)
        .values({
          userId,
          affirmationDate,
          text: parsed.data.text,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [dailyAffirmations.userId, dailyAffirmations.affirmationDate],
          set: {
            text: parsed.data.text,
            updatedAt: now,
          },
        })
        .returning();
      if (!saved) {
        throw new Error('Failed to save daily affirmation');
      }

      await recordProgressEvent(
        userId,
        'mental',
        'affirmation_saved',
        `Saved daily affirmation (${affirmationDate})`
      );

      res.json({
        id: saved.id,
        affirmationDate: saved.affirmationDate,
        text: saved.text,
        createdAt: saved.createdAt instanceof Date ? saved.createdAt.toISOString() : String(saved.createdAt),
        updatedAt: saved.updatedAt instanceof Date ? saved.updatedAt.toISOString() : String(saved.updatedAt),
      });
    } catch (error) {
      console.error('Failed to save daily affirmation:', error);
      res.status(500).json({ error: 'Failed to save daily affirmation' });
    }
  });

  app.delete('/api/mental/affirmation/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveIntId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid affirmation ID' });
    try {
      await db
        .delete(dailyAffirmations)
        .where(and(eq(dailyAffirmations.id, id), eq(dailyAffirmations.userId, req.dbUser!.id)));
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete daily affirmation' });
    }
  });

  // Smart AI Assistant Natural Language Check-In
  app.post('/api/assistant/checkin', requireAuth, aiRateLimiter, aiDailyQuotaMiddleware, async (req: AuthRequest, res) => {
    const parsed = smartAssistantInputSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid check-in input.' });
    }
    const userId = req.dbUser!.id;

    try {
      const hasAiCoachAccess = await verifyAiCoachAccessForUser(userId);
      if (!hasAiCoachAccess) {
        return res.status(403).json({
          code: 'PRO_REQUIRED',
          feature: 'ai_coach',
          error:
            'Quick Log & AI Coach is a Kairos Performance Pro feature. Upgrade to Pro or start your 7-day free trial.',
        });
      }

      const userTz = await getUserTimeZone(userId);
      const todayDate = parsed.data.date || dayKeyForUser(userTz);
      const localHour = parsed.data.localHour ?? hourForUser(userTz);
      const inferredMealType: 'breakfast' | 'lunch' | 'dinner' | 'snack' =
        localHour < 11 ? 'breakfast' : localHour < 15 ? 'lunch' : localHour < 21 ? 'dinner' : 'snack';
      const monthKey = todayDate.slice(0, 7);

      const [profileRows, prefRows, todayNutritionRows, todayWorkoutRows, allTasksRows, sleepRows, txRows] =
        await Promise.all([
          db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
          db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1),
          db
            .select()
            .from(nutritionEntries)
            .where(and(eq(nutritionEntries.userId, userId), eq(nutritionEntries.loggedOn, todayDate))),
          db
            .select()
            .from(workouts)
            .where(and(eq(workouts.userId, userId), eq(workouts.performedOn, todayDate))),
          db.select().from(tasks).where(eq(tasks.userId, userId)),
          db.select().from(sleepEntries).where(eq(sleepEntries.userId, userId)),
          db.select().from(transactions).where(eq(transactions.userId, userId)),
        ]);

      const profileRow = profileRows[0];
      const prefs = prefRows[0];
      const todayCalories = todayNutritionRows.reduce((s, r) => s + r.calories, 0);
      const todayProteinG = Math.round(todayNutritionRows.reduce((s, r) => s + r.proteinG, 0));
      const pendingTasks = allTasksRows.filter((t) => !t.completed);
      const completedTasksToday = allTasksRows.filter((t) => t.completed);
      const latestSleepRow = sleepRows.slice().sort((a, b) => b.sleepDate.localeCompare(a.sleepDate))[0];
      const latestSleep = latestSleepRow ? latestSleepRow.durationHours : null;

      const todayExpensesCents = sumCents(
        txRows
          .filter((tx) => tx.type === 'expense' && tx.occurredOn === todayDate)
          .map((tx) => tx.amountCents)
      );
      const monthIncomeCents = sumCents(
        txRows
          .filter((tx) => tx.type === 'income' && tx.occurredOn.startsWith(monthKey))
          .map((tx) => tx.amountCents)
      );
      const monthExpensesCents = sumCents(
        txRows
          .filter((tx) => tx.type === 'expense' && tx.occurredOn.startsWith(monthKey))
          .map((tx) => tx.amountCents)
      );

      const assistant = await runSmartAssistantCheckIn(parsed.data.input, {
        todayDate,
        todayCalories,
        calorieTarget: prefs?.dailyCalorieTarget ?? 2200,
        todayProteinG,
        proteinTargetG: prefs?.dailyProteinTarget ?? 140,
        todayWorkoutsCount: todayWorkoutRows.length,
        pendingTasksCount: pendingTasks.length,
        completedTasksTodayCount: completedTasksToday.length,
        recentSleepHours: latestSleep,
        fitnessGoal: prefs?.fitnessGoal ?? 'Build strength & consistency',
        todayExpensesCents,
        monthIncomeCents,
        monthExpensesCents,
        currency: profileRow?.currency || 'USD',
        language: parsed.data.language || profileRow?.preferredLanguage || 'en',
      });

      // Persist extracted meals
      for (const meal of assistant.logged_items.meals) {
        await db.insert(nutritionEntries).values({
          userId,
          loggedOn: todayDate,
          mealType: inferredMealType,
          foodName: meal.name,
          calories: meal.calories,
          proteinG: meal.protein_g,
          carbsG: meal.carbs_g,
          fatG: meal.fats_g,
          fiberG: 0,
          waterMl: 0,
          notes: 'Logged via AI Check-In',
        });
      }

      // Persist extracted workouts
      const firstAiWorkout = assistant.logged_items.workouts[0];
      if (firstAiWorkout) {
        const parsedMinutes = assistant.logged_items.workouts.reduce((sum, w) => {
          const minMatch = w.sets_or_duration.match(/(\d+)\s*(?:min|m\b|minutes)/i);
          return sum + (minMatch ? Math.min(240, Math.max(5, Number(minMatch[1]))) : 20);
        }, 0);
        const sessionTitle =
          assistant.logged_items.workouts.length === 1
            ? firstAiWorkout.exercise
            : `${firstAiWorkout.exercise} + ${assistant.logged_items.workouts.length - 1} more`;

        const [createdWorkout] = await db
          .insert(workouts)
          .values({
            userId,
            title: sessionTitle.slice(0, 120),
            performedOn: todayDate,
            durationMinutes: Math.max(10, Math.min(300, parsedMinutes)),
            totalVolume: 0,
            notes: 'Logged via AI Check-In',
          })
          .returning();

        if (!createdWorkout) {
          throw new Error('Failed to create workout from AI Check-In');
        }

        for (const w of assistant.logged_items.workouts) {
          const setMatch = w.sets_or_duration.match(/(\d+)\s*(?:sets?|x)/i);
          const repsMatch = w.sets_or_duration.match(/x\s*(\d+)/i);
          const minMatch = w.sets_or_duration.match(/(\d+)\s*(?:min|m\b|minutes)/i);
          const setCount = setMatch ? Math.min(10, Math.max(1, Number(setMatch[1]))) : 1;
          const reps = repsMatch ? Math.min(100, Math.max(0, Number(repsMatch[1]))) : minMatch ? 0 : 10;
          const durationSec = minMatch ? Math.min(14400, Number(minMatch[1]) * 60) : 0;

          for (let s = 1; s <= setCount; s++) {
            await db.insert(workoutSets).values({
              userId,
              workoutId: createdWorkout.id,
              exerciseName: w.exercise.slice(0, 120),
              muscleGroup: 'Full Body',
              setNumber: s,
              reps,
              weightKg: 0,
              durationSeconds: durationSec,
              restSeconds: 60,
              setType: 'normal',
              notes: w.sets_or_duration.slice(0, 200),
            });
          }
        }
      }

      // Persist extracted tasks (update matching open task if marked completed, otherwise create)
      for (const extractedTask of assistant.logged_items.tasks) {
        const lowerTitle = extractedTask.title.toLowerCase();
        const existingMatch =
          extractedTask.status === 'completed'
            ? pendingTasks.find(
                (t) =>
                  t.title.toLowerCase() === lowerTitle ||
                  t.title.toLowerCase().includes(lowerTitle) ||
                  lowerTitle.includes(t.title.toLowerCase())
              )
            : undefined;

        if (existingMatch) {
          await db
            .update(tasks)
            .set({ completed: true, completedAt: new Date() })
            .where(and(eq(tasks.id, existingMatch.id), eq(tasks.userId, userId)));
        } else {
          await db.insert(tasks).values({
            userId,
            title: extractedTask.title,
            pillar: 'mental',
            dueDate: todayDate,
            priority: 'medium',
            estimatedMinutes: 30,
            completed: extractedTask.status === 'completed',
            completedAt: extractedTask.status === 'completed' ? new Date() : null,
          });
        }
      }

      // Persist extracted financial transactions (expenses & income)
      for (const extractedTx of assistant.logged_items.transactions) {
        await db.insert(transactions).values({
          userId,
          type: extractedTx.type,
          category: extractedTx.category,
          amountCents: extractedTx.amountCents,
          description: extractedTx.description || 'Logged via AI Check-In',
          occurredOn: todayDate,
          isRecurring: false,
          recurringInterval: null,
        });
      }

      const loggedTotal =
        assistant.logged_items.meals.length +
        assistant.logged_items.workouts.length +
        assistant.logged_items.tasks.length +
        assistant.logged_items.transactions.length;
      if (loggedTotal > 0) {
        await recordProgressEvent(
          userId,
          'integrated',
          'ai_checkin_logged',
          assistant.headline || 'Logged items via AI Check-In'
        );
        await syncUserAchievements(userId);
      }

      const workspacePatch = await getAssistantCheckInWorkspacePatch(userId);
      res.json({ assistant, workspacePatch });
    } catch (error: any) {
      console.error('Smart assistant check-in failed:', error);
      const status = typeof error?.status === 'number' ? error.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: error?.message || 'Unable to run smart check-in right now.',
      });
    }
  });

  // Cross-Pillar Weekly AI Briefing (Money + Physical + Focus/Sleep)
  app.post('/api/ai/weekly-briefing', requireAuth, aiRateLimiter, aiDailyQuotaMiddleware, async (req: AuthRequest, res) => {
    const parsed = weeklyBriefingRequestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid briefing request.' });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: 'Weekly AI briefing is unavailable because GEMINI_API_KEY is not configured.',
      });
    }
    const userId = req.dbUser!.id;
    try {
      const hasAiCoachAccess = await verifyAiCoachAccessForUser(userId);
      if (!hasAiCoachAccess) {
        return res.status(403).json({
          code: 'PRO_REQUIRED',
          feature: 'ai_coach',
          error:
            'Weekly AI Briefing is a Kairos Performance Pro feature. Upgrade to Pro or start your 7-day free trial.',
        });
      }

      const userTz = await getUserTimeZone(userId);
      const todayDate = dayKeyForUser(userTz);
      const weekStart = shiftIsoDate(todayDate, -6);
      const prevWeekStart = shiftIsoDate(todayDate, -13);

      const [
        profileRows,
        prefRows,
        txRows,
        workoutRows,
        nutritionRows,
        workRows,
        studyRows,
        sleepRows,
        habitCompRows,
        taskRows,
      ] = await Promise.all([
        db.select().from(profiles).where(eq(profiles.userId, userId)).limit(1),
        db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1),
        db.select().from(transactions).where(eq(transactions.userId, userId)),
        db.select().from(workouts).where(eq(workouts.userId, userId)),
        db.select().from(nutritionEntries).where(eq(nutritionEntries.userId, userId)),
        db.select().from(workSessions).where(eq(workSessions.userId, userId)),
        db.select().from(studySessions).where(eq(studySessions.userId, userId)),
        db.select().from(sleepEntries).where(eq(sleepEntries.userId, userId)),
        db.select().from(habitCompletions).where(eq(habitCompletions.userId, userId)),
        db.select().from(tasks).where(eq(tasks.userId, userId)),
      ]);

      const profileRow = profileRows[0];
      const prefs = prefRows[0];
      const lang = (parsed.data.language || profileRow?.preferredLanguage || 'en') as
        | 'es'
        | 'en'
        | 'pt'
        | 'fr'
        | 'de'
        | 'it';
      const currency = profileRow?.currency || 'USD';
      const activePillars = Array.isArray(profileRow?.activePillars) && profileRow.activePillars.length > 0
        ? (profileRow.activePillars as Array<'economic' | 'physical' | 'mental'>)
        : (['economic', 'physical', 'mental'] as Array<'economic' | 'physical' | 'mental'>);

      const weekTx = txRows.filter((tx) => tx.occurredOn >= weekStart && tx.occurredOn <= todayDate);
      const prevTx = txRows.filter((tx) => tx.occurredOn >= prevWeekStart && tx.occurredOn < weekStart);
      const weekExpensesCents = sumCents(weekTx.filter((t) => t.type === 'expense').map((t) => t.amountCents));
      const weekIncomeCents = sumCents(weekTx.filter((t) => t.type === 'income').map((t) => t.amountCents));
      const prevExpensesCents = sumCents(prevTx.filter((t) => t.type === 'expense').map((t) => t.amountCents));
      const expenseDeltaPct =
        prevExpensesCents > 0
          ? Math.round(((weekExpensesCents - prevExpensesCents) / prevExpensesCents) * 100)
          : null;

      const spendByCategory: Record<string, number> = {};
      for (const tx of weekTx) {
        if (tx.type !== 'expense') continue;
        spendByCategory[tx.category] = (spendByCategory[tx.category] ?? 0) + tx.amountCents;
      }
      const topSpendCategory =
        Object.entries(spendByCategory).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

      const weekWorkouts = workoutRows.filter((w) => w.performedOn >= weekStart && w.performedOn <= todayDate);
      const weekNutrition = nutritionRows.filter(
        (n) => n.loggedOn >= weekStart && n.loggedOn <= todayDate && n.calories > 0
      );
      const nutritionDays = new Set(weekNutrition.map((n) => n.loggedOn)).size;
      const totalCals = weekNutrition.reduce((sum, n) => sum + n.calories, 0);
      const totalProt = weekNutrition.reduce((sum, n) => sum + n.proteinG, 0);
      const avgDailyCalories = nutritionDays > 0 ? Math.round(totalCals / nutritionDays) : 0;
      const avgDailyProteinG = nutritionDays > 0 ? Math.round(totalProt / nutritionDays) : 0;

      const focusMins =
        workRows
          .filter((s) => s.sessionDate >= weekStart && s.sessionDate <= todayDate)
          .reduce((sum, s) => sum + s.durationMinutes, 0) +
        studyRows
          .filter((s) => s.sessionDate >= weekStart && s.sessionDate <= todayDate)
          .reduce((sum, s) => sum + s.durationMinutes, 0);

      const weekSleep = sleepRows.filter((s) => s.sleepDate >= weekStart && s.sleepDate <= todayDate);
      const avgSleepHours =
        weekSleep.length > 0
          ? Math.round((weekSleep.reduce((sum, s) => sum + s.durationHours, 0) / weekSleep.length) * 10) / 10
          : null;

      const habitsCompletedCount = habitCompRows.filter(
        (c) => c.completedOn >= weekStart && c.completedOn <= todayDate
      ).length;
      const tasksCompletedCount = taskRows.filter(
        (t) =>
          t.completed &&
          (t.completedAt
            ? t.completedAt.toISOString().slice(0, 10) >= weekStart
            : Boolean(t.dueDate && t.dueDate >= weekStart))
      ).length;

      const briefing = await generateAiWeeklyBriefing({
        periodStart: weekStart,
        periodEnd: todayDate,
        language: lang,
        currency,
        activePillars,
        weekExpensesFormatted: formatCents(weekExpensesCents, currency, lang),
        weekIncomeFormatted: formatCents(weekIncomeCents, currency, lang),
        expenseDeltaPct,
        topSpendCategory,
        workoutsCompleted: weekWorkouts.length,
        workoutTarget: prefs?.weeklyWorkoutTarget ?? 4,
        avgDailyCalories,
        calorieTarget: prefs?.dailyCalorieTarget ?? 2200,
        avgDailyProteinG,
        proteinTarget: prefs?.dailyProteinTarget ?? 140,
        totalFocusHours: Math.round((focusMins / 60) * 10) / 10,
        avgSleepHours,
        habitsCompletedCount,
        tasksCompletedCount,
      });

      res.json({ briefing });
    } catch (error: any) {
      console.error('Weekly AI briefing failed:', error);
      const status = typeof error?.status === 'number' ? error.status : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: error?.message || 'Unable to generate weekly AI briefing right now.',
      });
    }
  });

  // Lightweight Social: Friends Streak Leaderboard & 1-Tap Hype Nudges
  app.get('/api/social/refresh', requireAuth, async (req: AuthRequest, res) => {
    try {
      const patch = await getSocialPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error) {
      console.error('Social refresh failed:', error);
      res.status(500).json({ error: 'Failed to refresh friends leaderboard.' });
    }
  });

  app.post('/api/social/friends', requireAuth, requireVerifiedEmail, async (req: AuthRequest, res) => {
    const parsed = addFriendSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Enter a valid friend username.' });
    }
    const userId = req.dbUser!.id;
    const handle = extractInviteUsernameFromInput(parsed.data.usernameOrInvite);
    if (!handle || handle.length < 2) {
      return res.status(400).json({ error: 'Enter a valid username or invite link.' });
    }
    try {
      const [targetProfile] = await db
        .select()
        .from(profiles)
        .where(eq(profiles.username, handle))
        .limit(1);
      if (!targetProfile) {
        return res.status(404).json({ error: `No member found with username @${handle}.` });
      }
      if (targetProfile.userId === userId) {
        return res.status(400).json({ error: 'You cannot add yourself as a friend.' });
      }

      await db
        .insert(friendships)
        .values([
          { userId, friendUserId: targetProfile.userId, status: 'accepted' },
          { userId: targetProfile.userId, friendUserId: userId, status: 'accepted' },
        ])
        .onConflictDoNothing();

      const patch = await getSocialPatchData(userId);
      res.json(patch);
    } catch (error) {
      console.error('Add friend failed:', error);
      res.status(500).json({ error: 'Failed to add friend.' });
    }
  });

  app.delete('/api/social/friends/:friendUserId', requireAuth, requireVerifiedEmail, async (req: AuthRequest, res) => {
    const friendUserId = parsePositiveIntId(req.params.friendUserId);
    if (!friendUserId) return res.status(400).json({ error: 'Invalid friend ID.' });
    const userId = req.dbUser!.id;
    try {
      await db
        .delete(friendships)
        .where(and(eq(friendships.userId, userId), eq(friendships.friendUserId, friendUserId)));
      await db
        .delete(friendships)
        .where(and(eq(friendships.userId, friendUserId), eq(friendships.friendUserId, userId)));
      const patch = await getSocialPatchData(userId);
      res.json(patch);
    } catch (error) {
      res.status(500).json({ error: 'Failed to remove friend.' });
    }
  });

  app.post('/api/social/nudge', requireAuth, requireVerifiedEmail, async (req: AuthRequest, res) => {
    const parsed = nudgeFriendSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid nudge request.' });
    }
    const userId = req.dbUser!.id;
    const { toUserId, message } = parsed.data;
    if (toUserId === userId) {
      return res.status(400).json({ error: 'Cannot nudge yourself.' });
    }
    try {
      const [rel] = await db
        .select()
        .from(friendships)
        .where(and(eq(friendships.userId, userId), eq(friendships.friendUserId, toUserId)))
        .limit(1);
      if (!rel) {
        return res.status(403).json({ error: 'You can only hype friends on your leaderboard.' });
      }
      const [created] = await db
        .insert(friendNudges)
        .values({
          fromUserId: userId,
          toUserId,
          message: message || 'Keep your streak alive today!',
        })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      console.error('Nudge send failed:', error);
      res.status(500).json({ error: 'Failed to send hype.' });
    }
  });

  app.post('/api/social/nudges/ack', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    try {
      await db
        .update(friendNudges)
        .set({ acknowledged: true })
        .where(and(eq(friendNudges.toUserId, userId), eq(friendNudges.acknowledged, false)));
      res.json({ incomingNudges: [] });
    } catch (error) {
      res.status(500).json({ error: 'Failed to acknowledge nudges.' });
    }
  });

  // Weekly Reviews
  app.post('/api/reviews', requireAuth, async (req: AuthRequest, res) => {
    const parsed = weeklyReviewCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid review input' });
    try {
      const [created] = await db
        .insert(weeklyReviews)
        .values({ userId: req.dbUser!.id, ...parsed.data })
        .returning();
      res.status(201).json(created);
    } catch (error) {
      res.status(500).json({ error: 'Failed to save weekly review' });
    }
  });

  // Account Data Export, Selective Reset, Import & Deletion
  app.get('/api/account/export', requireAuth, async (req: AuthRequest, res) => {
    try {
      const data = await getFullAccountExportData(req.dbUser!.id);
      res.setHeader('Content-Disposition', 'attachment; filename="kairos-performance-export.json"');
      res.json({ exportedAt: new Date().toISOString(), ...data });
    } catch (error) {
      res.status(500).json({ error: 'Failed to export user data' });
    }
  });

  app.delete('/api/account/data/:scope', requireAuth, async (req: AuthRequest, res) => {
    const scope = req.params.scope;
    const userId = req.dbUser!.id;
    try {
      if (scope === 'nutrition') {
        await db.delete(nutritionEntries).where(eq(nutritionEntries.userId, userId));
        await db.delete(mealPlans).where(eq(mealPlans.userId, userId));
        await db.delete(foodItems).where(eq(foodItems.userId, userId));
        await db.delete(recipes).where(eq(recipes.userId, userId));
      } else if (scope === 'workouts') {
        await db.delete(workouts).where(eq(workouts.userId, userId));
        await db.delete(bodyMeasurements).where(eq(bodyMeasurements.userId, userId));
      } else if (scope === 'finance') {
        await db.delete(transactions).where(eq(transactions.userId, userId));
        await db.delete(recurringTransactions).where(eq(recurringTransactions.userId, userId));
        await db.delete(budgets).where(eq(budgets.userId, userId));
        await db.delete(savingsGoals).where(eq(savingsGoals.userId, userId));
        await db.delete(netWorthItems).where(eq(netWorthItems.userId, userId));
        await db.delete(debtAccounts).where(eq(debtAccounts.userId, userId));
      } else if (scope === 'mental') {
        await db.delete(workSessions).where(eq(workSessions.userId, userId));
        await db.delete(studySessions).where(eq(studySessions.userId, userId));
        await db.delete(sleepEntries).where(eq(sleepEntries.userId, userId));
        await db.delete(habitCompletions).where(eq(habitCompletions.userId, userId));
        await db.delete(journalEntries).where(eq(journalEntries.userId, userId));
        await db.delete(dailyAffirmations).where(eq(dailyAffirmations.userId, userId));
      } else {
        return res.status(400).json({ error: 'Invalid reset scope' });
      }
      const payload = await getBootstrapData(userId);
      res.json(payload);
    } catch (error) {
      console.error('Selective data clear failed:', error);
      res.status(500).json({ error: 'Failed to clear selected data' });
    }
  });

  app.post('/api/account/import', requireAuth, async (req: AuthRequest, res) => {
    const parsedImport = accountImportSchema.safeParse(req.body ?? {});
    if (!parsedImport.success) {
      return res.status(400).json({ error: 'Invalid backup payload structure' });
    }
    const userId = req.dbUser!.id;
    const body = parsedImport.data;
    try {
      if (Array.isArray(body.customFoods)) {
        for (const f of body.customFoods.slice(0, 100)) {
          const parsed = customFoodCreateSchema.safeParse(f);
          if (parsed.success) {
            await db.insert(foodItems).values({ userId, ...parsed.data });
          }
        }
      }
      if (Array.isArray(body.recipes)) {
        for (const r of body.recipes.slice(0, 50)) {
          const parsed = recipeCreateSchema.safeParse(r);
          if (parsed.success) {
            await db.insert(recipes).values({ userId, ...parsed.data });
          }
        }
      }
      if (Array.isArray(body.nutritionEntries)) {
        for (const n of body.nutritionEntries.slice(0, 200)) {
          const parsed = nutritionCreateSchema.safeParse(n);
          if (parsed.success) {
            await db.insert(nutritionEntries).values({ userId, ...parsed.data });
          }
        }
      }
      const payload = await getBootstrapData(userId);
      res.json(payload);
    } catch (error) {
      console.error('Import failed:', error);
      res.status(500).json({ error: 'Failed to import backup items' });
    }
  });

  // Monetization & Unified Subscriptions (Stripe Web + RevenueCat Mobile)
  app.get('/api/billing/status', requireAuth, async (req: AuthRequest, res) => {
    try {
      const subscription = await getUserSubscriptionSummary(req.dbUser!.id);
      const [profileRow] = await db
        .select({ planTier: profiles.planTier })
        .from(profiles)
        .where(eq(profiles.userId, req.dbUser!.id))
        .limit(1);
      res.json({
        subscription,
        entitlements: getPlanEntitlements(profileRow?.planTier),
        capabilities: getBillingCapabilities(),
        pricing: KAIROS_PRICING,
      });
    } catch (error: any) {
      console.error('Billing status error:', error);
      res.status(500).json({ error: 'Failed to load billing status' });
    }
  });

  app.post('/api/billing/trial/start', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    try {
      await startSevenDayPreviewTrial(req.dbUser!.id);
      await recordProgressEvent(
        req.dbUser!.id,
        'economic',
        'pro_trial_started',
        'Activated 7-day Kairos Performance Pro trial'
      );
      const patch = await getBillingPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 ? 'Unable to start 7-day free trial' : error?.message || 'Unable to start 7-day free trial',
      });
    }
  });

  app.post('/api/billing/paddle/checkout', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = paddleCheckoutCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid Paddle checkout interval' });
    }
    try {
      const origin = resolveSafeAppOrigin(req, PORT);
      const result = await createPaddleCheckoutTransaction({
        userId: req.dbUser!.id,
        uid: req.dbUser!.uid,
        email: req.dbUser!.email,
        interval: parsed.data.interval,
        origin,
      });
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to create Paddle checkout transaction' : error?.message || 'Unable to create Paddle checkout transaction',
      });
    }
  });

  app.post('/api/billing/paddle/verify-transaction', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = paddleTransactionVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid Paddle transaction ID' });
    }
    try {
      await verifyPaddleTransaction(req.dbUser!.id, parsed.data.transactionId, parsed.data.interval);
      const patch = await getBillingPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to verify Paddle transaction' : error?.message || 'Unable to verify Paddle transaction',
      });
    }
  });

  app.post('/api/billing/paddle/portal', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    try {
      const result = await createPaddlePortalSession(req.dbUser!.id);
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to open Paddle customer portal' : error?.message || 'Unable to open Paddle customer portal',
      });
    }
  });

  app.post('/api/billing/stripe/checkout', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = stripeCheckoutCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid checkout interval' });
    }
    try {
      const origin = resolveSafeAppOrigin(req, PORT);
      const result = await createStripeCheckoutSession({
        userId: req.dbUser!.id,
        uid: req.dbUser!.uid,
        email: req.dbUser!.email,
        interval: parsed.data.interval,
        origin,
      });
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to start Stripe Checkout' : error?.message || 'Unable to start Stripe Checkout',
      });
    }
  });

  app.post('/api/billing/stripe/verify-session', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = stripeCheckoutVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid session ID' });
    }
    try {
      await verifyStripeCheckoutSession(req.dbUser!.id, parsed.data.sessionId);
      const patch = await getBillingPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to verify checkout session' : error?.message || 'Unable to verify checkout session',
      });
    }
  });

  app.post('/api/billing/stripe/express-subscription', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = stripeExpressSubscriptionCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid subscription interval' });
    }
    try {
      const origin = resolveSafeAppOrigin(req, PORT);
      const result = await createStripeExpressSubscriptionIntent({
        userId: req.dbUser!.id,
        uid: req.dbUser!.uid,
        email: req.dbUser!.email,
        interval: parsed.data.interval,
        origin,
      });
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to initialize Express Checkout subscription' : error?.message || 'Unable to initialize Express Checkout subscription',
      });
    }
  });

  app.post('/api/billing/stripe/verify-subscription', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = stripeSubscriptionVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid Stripe subscription ID' });
    }
    try {
      await verifyStripeSubscriptionById(req.dbUser!.id, parsed.data.subscriptionId);
      const patch = await getBillingPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to verify Stripe subscription' : error?.message || 'Unable to verify Stripe subscription',
      });
    }
  });

  app.post('/api/billing/stripe/portal', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    try {
      const origin = resolveSafeAppOrigin(req, PORT);
      const result = await createStripePortalSession(req.dbUser!.id, origin);
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to open Stripe billing portal' : error?.message || 'Unable to open Stripe billing portal',
      });
    }
  });

  app.post('/api/billing/paypal/checkout', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = paypalCheckoutCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid PayPal checkout interval' });
    }
    try {
      const origin = resolveSafeAppOrigin(req, PORT);
      const result = await createPayPalSubscriptionCheckout({
        userId: req.dbUser!.id,
        email: req.dbUser!.email,
        fullName: req.dbUser!.displayName || '',
        interval: parsed.data.interval,
        origin,
      });
      res.json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to start PayPal checkout' : error?.message || 'Unable to start PayPal checkout',
      });
    }
  });

  app.post('/api/billing/paypal/verify-subscription', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = paypalSubscriptionVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid PayPal subscription ID' });
    }
    try {
      await verifyPayPalSubscriptionReturn(
        req.dbUser!.id,
        parsed.data.subscriptionId,
        parsed.data.interval
      );
      const patch = await getBillingPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to verify PayPal subscription' : error?.message || 'Unable to verify PayPal subscription',
      });
    }
  });

  app.post('/api/billing/paypal/cancel', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    try {
      await cancelPayPalSubscriptionForUser(req.dbUser!.id);
      const patch = await getBillingPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        code: error?.code,
        error: status >= 500 && status !== 503 ? 'Unable to cancel PayPal subscription' : error?.message || 'Unable to cancel PayPal subscription',
      });
    }
  });

  app.post('/api/billing/test-connections', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const diagnostics = await testSandboxConnections();
      res.json(diagnostics);
    } catch (error: any) {
      console.error('Billing diagnostics failed:', error);
      res.status(500).json({
        error: 'Failed to test billing connections',
      });
    }
  });

  app.post('/api/billing/mobile/sync', requireAuth, billingRateLimiter, async (req: AuthRequest, res) => {
    const parsed = nativeMobileSyncSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid mobile subscription sync payload' });
    }
    try {
      await syncNativeMobileEntitlement({
        userId: req.dbUser!.id,
        uid: req.dbUser!.uid,
        platform: parsed.data.platform,
        isProActive: parsed.data.isProActive,
        planInterval: parsed.data.planInterval,
        productId: parsed.data.productId,
        expirationDate: parsed.data.expirationDate ?? null,
        willRenew: parsed.data.willRenew,
      });
      const patch = await getBillingPatchData(req.dbUser!.id);
      res.json(patch);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      console.error('Mobile billing sync error:', error);
      res.status(status).json({
        code: error?.code,
        error: status === 503 ? error?.message : 'Failed to sync mobile subscription',
      });
    }
  });

  // Affiliate Creator Program & Automated Monthly Payouts
  app.get('/api/affiliates/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const portal = await getAffiliatePortalSummary(req.dbUser!.id);
      res.json(portal);
    } catch (error: any) {
      console.error('Affiliate portal fetch error:', error);
      res.status(500).json({ error: 'Failed to load creator affiliate portal' });
    }
  });

  app.post('/api/affiliates/enroll', requireAuth, requireVerifiedEmail, async (req: AuthRequest, res) => {
    const parsed = enrollAffiliatePartnerSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid referral code settings.' });
    }
    try {
      const result = await enrollExistingUserAffiliate({
        userId: req.dbUser!.id,
        userEmail: req.dbUser!.email,
        displayName: req.dbUser!.displayName,
        preferredCode: parsed.data.preferredCode,
        payoutMethod: parsed.data.payoutMethod,
        payoutDestination: parsed.data.payoutDestination,
      });
      res.status(result.alreadyEnrolled ? 200 : 201).json(result);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        error: status >= 500 ? 'Failed to generate unique affiliate referral code.' : error?.message || 'Failed to generate unique affiliate referral code.',
      });
    }
  });

  app.post('/api/affiliates/redeem', requireAuth, requireVerifiedEmail, redeemRateLimiter, async (req: AuthRequest, res) => {
    const parsed = redeemCreatorCodeSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Enter a valid creator code.' });
    }
    try {
      const result = await redeemCreatorCompCode({
        userId: req.dbUser!.id,
        userEmail: req.dbUser!.email,
        emailVerified: req.user?.email_verified,
        code: parsed.data.code,
      });
      const workspacePatch = await getBillingPatchData(req.dbUser!.id);
      res.json({ ...result, workspacePatch });
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        error: status >= 500 ? 'Failed to redeem affiliate creator code' : error?.message || 'Failed to redeem affiliate creator code',
      });
    }
  });

  app.patch('/api/affiliates/me/payout-method', requireAuth, requireVerifiedEmail, async (req: AuthRequest, res) => {
    const parsed = updateCreatorPayoutSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid payout preference.' });
    }
    try {
      const portal = await updateCreatorPayoutPreference({
        userId: req.dbUser!.id,
        payoutMethod: parsed.data.payoutMethod,
        payoutDestination: parsed.data.payoutDestination,
      });
      res.json(portal);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        error: status >= 500 ? 'Failed to update payout method' : error?.message || 'Failed to update payout method',
      });
    }
  });

  app.post('/api/affiliates/me/stripe-connect', requireAuth, requireVerifiedEmail, billingRateLimiter, async (req: AuthRequest, res) => {
    try {
      const origin = resolveSafeAppOrigin(req, PORT);
      const link = await createStripeConnectOnboardingUrl({
        userId: req.dbUser!.id,
        email: req.dbUser!.email,
        origin,
      });
      res.json(link);
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({
        error: status >= 500 && status !== 503 ? 'Failed to initialize Stripe Connect onboarding' : error?.message || 'Failed to initialize Stripe Connect onboarding',
      });
    }
  });

  app.post('/api/affiliates/me/stripe-connect/verify', requireAuth, requireVerifiedEmail, async (req: AuthRequest, res) => {
    try {
      const portal = await verifyCreatorStripeConnectStatus(req.dbUser!.id);
      res.json(portal);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to verify Stripe Connect status' });
    }
  });

  // Admin Affiliate Management & Monthly Payout Automation
  app.get('/api/admin/affiliates', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const data = await listAdminAffiliatesWorkspace();
      res.json(data);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to load admin affiliates dashboard' });
    }
  });

  app.post('/api/admin/affiliates', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const parsed = adminCreateCreatorSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid creator fields.' });
    }
    try {
      const created = await createAffiliateCreatorRecord(parsed.data);
      const workspace = await listAdminAffiliatesWorkspace();
      res.status(201).json({ created, workspace });
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({ error: error?.message || 'Failed to create affiliate creator' });
    }
  });

  app.patch('/api/admin/affiliates/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const creatorId = Number(req.params.id);
    if (!Number.isInteger(creatorId) || creatorId <= 0) {
      return res.status(400).json({ error: 'Invalid creator ID.' });
    }
    const parsed = adminUpdateCreatorSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid creator update fields.' });
    }
    try {
      const updated = await updateAffiliateCreatorRecord(creatorId, parsed.data);
      const workspace = await listAdminAffiliatesWorkspace();
      res.json({ updated, workspace });
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({ error: error?.message || 'Failed to update affiliate creator' });
    }
  });

  app.post('/api/admin/affiliates/payouts/run', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const parsed = adminRunPayoutsSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid monthly payout parameters.' });
    }
    try {
      const runResult = await runMonthlyAffiliatePayouts(parsed.data);
      const workspace = await listAdminAffiliatesWorkspace();
      res.json({ runResult, workspace });
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to run monthly affiliate payouts' });
    }
  });

  app.post('/api/admin/affiliates/commissions/:commissionId/release', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const commissionId = Number(req.params.commissionId);
    if (!Number.isInteger(commissionId) || commissionId <= 0) {
      return res.status(400).json({ error: 'Invalid commission ID.' });
    }
    try {
      const released = await releaseAffiliateCommissionHold(commissionId);
      const workspace = await listAdminAffiliatesWorkspace();
      res.json({ released, workspace });
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({ error: error?.message || 'Failed to release commission hold.' });
    }
  });

  app.post('/api/admin/affiliates/payouts/:batchId/send-paypal', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const batchId = Number(req.params.batchId);
    if (!Number.isInteger(batchId) || batchId <= 0) {
      return res.status(400).json({ error: 'Invalid payout batch ID.' });
    }
    try {
      const updated = await sendAffiliateBatchViaPayPal(batchId);
      const workspace = await listAdminAffiliatesWorkspace();
      res.json({ updated, workspace });
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({ error: error?.message || 'PayPal payout failed.' });
    }
  });

  app.post('/api/admin/affiliates/payouts/:batchId/send-stripe', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const batchId = Number(req.params.batchId);
    if (!Number.isInteger(batchId) || batchId <= 0) {
      return res.status(400).json({ error: 'Invalid payout batch ID.' });
    }
    try {
      const updated = await sendAffiliateBatchViaStripeConnect(batchId);
      const workspace = await listAdminAffiliatesWorkspace();
      res.json({ updated, workspace });
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({ error: error?.message || 'Stripe Connect payout failed.' });
    }
  });

  app.post('/api/admin/affiliates/payouts/:batchId/mark-paid', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const batchId = Number(req.params.batchId);
    if (!Number.isInteger(batchId) || batchId <= 0) {
      return res.status(400).json({ error: 'Invalid payout batch ID.' });
    }
    const parsed = adminMarkPayoutPaidSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid payout confirmation details.' });
    }
    try {
      const updated = await markAffiliatePayoutBatchPaid({
        batchId,
        externalTransferId: parsed.data.externalTransferId,
        notes: parsed.data.notes,
      });
      const workspace = await listAdminAffiliatesWorkspace();
      res.json({ updated, workspace });
    } catch (error: any) {
      const status = Number(error?.status) || 500;
      res.status(status).json({ error: error?.message || 'Failed to mark payout batch paid' });
    }
  });

  app.get('/api/admin/affiliates/payouts/export', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const monthKey = typeof req.query.monthKey === 'string' && /^\d{4}-\d{2}$/.test(req.query.monthKey)
        ? req.query.monthKey
        : undefined;
      const csv = await exportAdminAffiliatePayoutsCsv(monthKey);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="kairos-affiliate-payouts${monthKey ? '-' + monthKey : ''}.csv"`);
      res.send('\uFEFF' + csv);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Failed to export payouts CSV' });
    }
  });

  // Cloud Scheduler / Cron endpoint for automated 1st-of-month affiliate payouts
  app.post('/api/cron/affiliates/monthly-payout', async (req, res) => {
    const cronSecret = (process.env.AFFILIATE_CRON_SECRET || '').trim();
    if (!cronSecret) {
      return res.status(503).json({ error: 'AFFILIATE_CRON_SECRET is not configured on this server.' });
    }
    const authHeader = (req.headers.authorization || '').trim();
    const headerSecret = typeof req.headers['x-cron-secret'] === 'string' ? req.headers['x-cron-secret'].trim() : '';
    const provided = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : headerSecret;
    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(cronSecret, 'utf8');
    if (!provided || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({ error: 'Unauthorized cron trigger.' });
    }
    try {
      const monthKey =
        typeof req.body?.monthKey === 'string' && /^\d{4}-\d{2}$/.test(req.body.monthKey)
          ? req.body.monthKey
          : undefined;
      const result = await runMonthlyAffiliatePayouts({ monthKey });
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error?.message || 'Scheduled monthly payout failed' });
    }
  });

  app.post('/api/moderation/report', reportRateLimiter, async (req, res) => {
    const parsed = moderationReportSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid report payload' });
    }

    let reporterUserId: number | null = null;
    const rawToken = extractBearerToken(req.headers.authorization);
    if (rawToken) {
      try {
        const decoded = await adminAuth.verifyIdToken(rawToken);
        const dbUser = await getOrCreateUser(
          decoded.uid,
          decoded.email || '',
          decoded.name || null,
          decoded.picture || null
        );
        reporterUserId = dbUser?.id ?? null;
      } catch {
        // Optional auth for public footer/legal page reports
      }
    }

    try {
      const [inserted] = await db
        .insert(contentReports)
        .values({
          reporterUserId,
          category: parsed.data.category,
          targetRef: parsed.data.targetRef,
          reporterEmail: parsed.data.reporterEmail,
          details: parsed.data.details,
          acceptedTerms: parsed.data.acceptedTerms,
          status: 'open',
        })
        .returning({ id: contentReports.id });

      res.status(201).json({ ok: true, reportId: inserted?.id ?? null });
    } catch (error) {
      console.error('Failed to store moderation report:', error);
      res.status(500).json({ error: 'Unable to submit report right now.' });
    }
  });

  // In-app Feedback & Bug Reports (public or signed-in, rate-limited)
  app.post('/api/feedback', feedbackRateLimiter, async (req, res) => {
    const parsed = feedbackSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid feedback payload.' });
    }
    try {
      const userId = await resolveOptionalUserId(req.headers.authorization);
      const inserted = await sqlPool.query(
        `INSERT INTO feedback_entries (user_id, category, message, rating, page_path, contact_email, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'open')
         RETURNING id, created_at`,
        [
          userId,
          parsed.data.category,
          parsed.data.message,
          parsed.data.rating ?? null,
          parsed.data.pagePath || '/',
          parsed.data.contactEmail || '',
        ]
      );
      const row = inserted.rows[0];
      res.status(201).json({ ok: true, id: row?.id ?? null, createdAt: row?.created_at ?? null });
    } catch (error) {
      console.error('Failed to save feedback:', error);
      res.status(500).json({ error: 'Unable to save feedback right now.' });
    }
  });

  // Privacy-friendly self-hosted telemetry & error capture
  app.post('/api/telemetry/event', telemetryRateLimiter, async (req, res) => {
    const parsed = telemetryEventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid telemetry event.' });
    }
    try {
      const userId = await resolveOptionalUserId(req.headers.authorization);
      const safeMessage = sanitizeTelemetryText(parsed.data.message || '');
      const safePath = sanitizeTelemetryText(parsed.data.path || '/').slice(0, 160);
      await sqlPool.query(
        `INSERT INTO app_telemetry_events (user_id, kind, name, message, path)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, parsed.data.kind, parsed.data.name, safeMessage, safePath]
      );
      res.status(202).json({ ok: true });
    } catch (error) {
      console.error('Failed to save telemetry event:', error);
      res.status(202).json({ ok: false });
    }
  });

  // Admin-only Launch Readiness Diagnostics (never returns secret values)
  app.get('/api/admin/launch-readiness', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    let dbConnected = false;
    let openFeedbackCount = 0;
    let errorCount24h = 0;
    let eventCount24h = 0;
    let topEvents24h: Array<{ name: string; count: number }> = [];

    try {
      await sqlPool.query('SELECT 1');
      dbConnected = true;

      const [fbRes, errRes, evtRes, topRes] = await Promise.all([
        sqlPool.query(`SELECT COUNT(*)::int AS cnt FROM feedback_entries WHERE status = 'open'`),
        sqlPool.query(`SELECT COUNT(*)::int AS cnt FROM app_telemetry_events WHERE kind = 'error' AND created_at >= NOW() - INTERVAL '24 hours'`),
        sqlPool.query(`SELECT COUNT(*)::int AS cnt FROM app_telemetry_events WHERE kind = 'event' AND created_at >= NOW() - INTERVAL '24 hours'`),
        sqlPool.query(
          `SELECT name, COUNT(*)::int AS cnt
           FROM app_telemetry_events
           WHERE kind = 'event' AND created_at >= NOW() - INTERVAL '24 hours'
           GROUP BY name
           ORDER BY cnt DESC
           LIMIT 8`
        ),
      ]);
      openFeedbackCount = Number(fbRes.rows[0]?.cnt ?? 0);
      errorCount24h = Number(errRes.rows[0]?.cnt ?? 0);
      eventCount24h = Number(evtRes.rows[0]?.cnt ?? 0);
      topEvents24h = topRes.rows.map((r) => ({ name: String(r.name), count: Number(r.cnt) }));
    } catch (err) {
      console.error('Launch readiness DB check error:', err);
    }

    const appUrlRaw = (process.env.APP_URL || '').trim();
    const protoHeader = Array.isArray(req.headers['x-forwarded-proto'])
      ? req.headers['x-forwarded-proto'][0]
      : req.headers['x-forwarded-proto'];
    const hostHeader = Array.isArray(req.headers['x-forwarded-host'])
      ? req.headers['x-forwarded-host'][0]
      : req.headers['x-forwarded-host'];
    const canonicalOrigin = resolveCanonicalOrigin(appUrlRaw, protoHeader || req.protocol, hostHeader || req.get('host'));
    const appUrlHttps = appUrlRaw.startsWith('https://');
    const adminEmailsConfigured = Boolean((process.env.ADMIN_EMAILS || '').trim());
    const geminiConfigured = Boolean((process.env.GEMINI_API_KEY || '').trim());

    res.json({
      checks: {
        dbConnected,
        geminiConfigured,
        paddleMode: detectPaddleMode(process.env),
        paypalMode: detectPayPalMode(process.env),
        appUrlHttps,
        canonicalOrigin,
        adminEmailsConfigured,
        aiDailyLimits: dailyAiQuota.getLimits(),
      },
      summary: {
        openFeedbackCount,
        errorCount24h,
        eventCount24h,
        topEvents24h,
      },
    });
  });

  app.get('/api/admin/feedback', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const result = await sqlPool.query(
        `SELECT id, user_id, category, message, rating, page_path, contact_email, status, created_at
         FROM feedback_entries
         ORDER BY CASE WHEN status = 'open' THEN 0 ELSE 1 END, created_at DESC
         LIMIT 100`
      );
      res.json({
        items: result.rows.map((r) => ({
          id: Number(r.id),
          userId: r.user_id ? Number(r.user_id) : null,
          category: String(r.category),
          message: String(r.message),
          rating: r.rating !== null && r.rating !== undefined ? Number(r.rating) : null,
          pagePath: String(r.page_path || '/'),
          contactEmail: String(r.contact_email || ''),
          status: r.status === 'resolved' ? 'resolved' : 'open',
          createdAt: r.created_at,
        })),
      });
    } catch (error) {
      console.error('Failed to list feedback:', error);
      res.status(500).json({ error: 'Unable to load feedback inbox.' });
    }
  });

  app.patch('/api/admin/feedback/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid feedback id.' });
    }
    const parsed = feedbackStatusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    try {
      const result = await sqlPool.query(
        `UPDATE feedback_entries SET status = $1 WHERE id = $2 RETURNING id, status`,
        [parsed.data.status, id]
      );
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Feedback entry not found.' });
      }
      res.json({ id: Number(result.rows[0].id), status: String(result.rows[0].status) });
    } catch (error) {
      console.error('Failed to update feedback status:', error);
      res.status(500).json({ error: 'Unable to update feedback status.' });
    }
  });

  app.get('/api/admin/telemetry', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const [errorsRes, eventsRes] = await Promise.all([
        sqlPool.query(
          `SELECT id, name, message, path, created_at
           FROM app_telemetry_events
           WHERE kind = 'error'
           ORDER BY created_at DESC
           LIMIT 30`
        ),
        sqlPool.query(
          `SELECT name, COUNT(*)::int AS count
           FROM app_telemetry_events
           WHERE kind = 'event' AND created_at >= NOW() - INTERVAL '24 hours'
           GROUP BY name
           ORDER BY count DESC
           LIMIT 12`
        ),
      ]);
      res.json({
        errors: errorsRes.rows.map((r) => ({
          id: Number(r.id),
          name: String(r.name),
          message: String(r.message || ''),
          path: String(r.path || '/'),
          createdAt: r.created_at,
        })),
        events24h: eventsRes.rows.map((r) => ({
          name: String(r.name),
          count: Number(r.count),
        })),
      });
    } catch (error) {
      console.error('Failed to load telemetry summary:', error);
      res.status(500).json({ error: 'Unable to load telemetry summary.' });
    }
  });

  app.delete('/api/account', requireAuth, async (req: AuthRequest, res) => {
    const userId = req.dbUser!.id;
    try {
      await sqlPool.query(`DELETE FROM feedback_entries WHERE user_id = $1`, [userId]).catch(() => {});
      await sqlPool.query(`DELETE FROM app_telemetry_events WHERE user_id = $1`, [userId]).catch(() => {});
      await db.transaction(async (tx) => {
        await tx.delete(affiliateCreators).where(eq(affiliateCreators.userId, userId));
        await tx.delete(billingEvents).where(eq(billingEvents.userId, userId));
        await tx.delete(contentReports).where(eq(contentReports.reporterUserId, userId));
        await tx
          .delete(friendNudges)
          .where(or(eq(friendNudges.fromUserId, userId), eq(friendNudges.toUserId, userId)));
        await tx
          .delete(friendships)
          .where(or(eq(friendships.userId, userId), eq(friendships.friendUserId, userId)));
        await tx.delete(users).where(eq(users.id, userId));
      });
      res.json({ deleted: true });
    } catch (error) {
      console.error('Failed to delete account data:', error);
      res.status(500).json({ error: 'Failed to delete account data' });
    }
  });

  // Explicit JSON 404 guard for unknown /api/* routes before SPA fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  // Vite / Static Serving
  if (process.env.NODE_ENV !== 'production') {
    app.get('/manifest.webmanifest', (_req, res) => {
      res.type('application/manifest+json').json({
        id: '/',
        name: 'Kairos Performance',
        short_name: 'Kairos',
        description: 'Build the life you are working toward across Economic, Physical, and Mental pillars.',
        theme_color: '#0B0F17',
        background_color: '#0B0F17',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'portrait',
        categories: ['health', 'fitness', 'finance', 'productivity'],
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          {
            name: 'Today',
            short_name: 'Today',
            url: '/?view=dashboard',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
          {
            name: 'Workout',
            short_name: 'Workout',
            url: '/?view=physical',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
          {
            name: 'Finances',
            short_name: 'Finances',
            url: '/?view=economic',
            icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
        ],
      });
    });
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '1y',
        immutable: true,
        setHeaders(res, filePath) {
          const base = path.basename(filePath);
          if (base === 'index.html' || base === 'sw.js' || base === 'manifest.webmanifest' || base.startsWith('workbox-')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (base === 'og-image.jpg' || base === 'robots.txt' || base === 'sitemap.xml') {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Kairos Performance server running on http://0.0.0.0:${PORT}`);
  });

  // Periodic background sweep to auto-post due recurring income & subscription schedules
  setTimeout(() => {
    void sweepAllDueRecurringTransactions().catch((err) => {
      console.error('Initial recurring cashflow sweep failed:', err);
    });
  }, 5000).unref();

  setInterval(() => {
    void sweepAllDueRecurringTransactions().catch((err) => {
      console.error('Periodic recurring cashflow sweep failed:', err);
    });
  }, 15 * 60 * 1000).unref();
}

startServer();
