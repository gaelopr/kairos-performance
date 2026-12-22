import type {
  BillingInterval,
  BillingProvider,
  BillingStatus,
  PlanTier,
} from '../../types/domain.ts';

export interface ProPlanSpec {
  id: 'monthly' | 'annual';
  priceUsd: number;
  amountCents: number;
  monthlyEquivalentUsd: number;
  trialDays: number;
  badgeEs?: string;
  badgeEn?: string;
}

export const KAIROS_PRICING = {
  currency: 'USD' as const,
  free: {
    priceUsd: 0,
    amountCents: 0,
  },
  monthly: {
    id: 'monthly' as const,
    priceUsd: 15,
    amountCents: 1500,
    monthlyEquivalentUsd: 15,
    trialDays: 0,
  },
  annual: {
    id: 'annual' as const,
    priceUsd: 79.99,
    amountCents: 7999,
    monthlyEquivalentUsd: 6.67,
    trialDays: 7,
    badgeEs: 'Ahorra 56%',
    badgeEn: 'Save 56%',
  },
} satisfies {
  currency: 'USD';
  free: { priceUsd: number; amountCents: number };
  monthly: ProPlanSpec;
  annual: ProPlanSpec;
};

export function computeAnnualSavingsPercent(
  monthlyPriceUsd = KAIROS_PRICING.monthly.priceUsd,
  annualPriceUsd = KAIROS_PRICING.annual.priceUsd
): number {
  if (monthlyPriceUsd <= 0 || annualPriceUsd <= 0) return 0;
  const fullYearlyCost = monthlyPriceUsd * 12;
  if (fullYearlyCost <= annualPriceUsd) return 0;
  return Math.round(((fullYearlyCost - annualPriceUsd) / fullYearlyCost) * 100);
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function isSubscriptionActiveStatus(status: BillingStatus | string | null | undefined): boolean {
  return status === 'active' || status === 'trialing';
}

export function derivePlanTierFromStatus(status: BillingStatus | string | null | undefined): PlanTier {
  return isSubscriptionActiveStatus(status) ? 'pro' : 'free';
}

export function mapStripeStatusToBillingStatus(stripeStatus: string | null | undefined): BillingStatus {
  switch (stripeStatus) {
    case 'active':
      return 'active';
    case 'trialing':
      return 'trialing';
    case 'past_due':
    case 'unpaid':
      return 'past_due';
    case 'canceled':
      return 'canceled';
    case 'incomplete':
    case 'incomplete_expired':
    case 'paused':
    default:
      return 'expired';
  }
}

export function mapPayPalStatusToBillingStatus(
  paypalStatus: string | null | undefined,
  options?: { isInTrialCycle?: boolean }
): BillingStatus {
  switch ((paypalStatus || '').toUpperCase()) {
    case 'ACTIVE':
    case 'APPROVED':
      return options?.isInTrialCycle ? 'trialing' : 'active';
    case 'APPROVAL_PENDING':
      return 'free';
    case 'SUSPENDED':
      return 'past_due';
    case 'CANCELLED':
    case 'CANCELED':
      return 'canceled';
    case 'EXPIRED':
    default:
      return 'expired';
  }
}

export function mapPaddleStatusToBillingStatus(
  paddleStatus: string | null | undefined
): BillingStatus {
  switch ((paddleStatus || '').toLowerCase()) {
    case 'active':
      return 'active';
    case 'trialing':
      return 'trialing';
    case 'past_due':
      return 'past_due';
    case 'canceled':
      return 'canceled';
    case 'paused':
    default:
      return 'expired';
  }
}

export function mapRevenueCatStoreToProvider(store: string | null | undefined): BillingProvider {
  const normalized = (store || '').toUpperCase();
  if (normalized === 'APP_STORE' || normalized === 'MAC_APP_STORE') return 'apple_app_store';
  if (normalized === 'PLAY_STORE') return 'google_play';
  if (normalized === 'STRIPE') return 'stripe';
  return 'revenuecat';
}

export function inferBillingIntervalFromProductId(productId: string | null | undefined): BillingInterval {
  const value = (productId || '').toLowerCase();
  if (!value) return 'free';
  if (value.includes('annual') || value.includes('yearly') || value.includes('year') || value.includes('1y')) {
    return 'annual';
  }
  if (value.includes('month') || value.includes('1m') || value.includes('pro_mo')) {
    return 'monthly';
  }
  return 'monthly';
}

export function mapRevenueCatEventToBillingState(
  eventType: string,
  event: {
    period_type?: string | null;
    product_id?: string | null;
    store?: string | null;
    expiration_at_ms?: number | null;
    cancel_reason?: string | null;
  }
): {
  status: BillingStatus;
  planTier: PlanTier;
  cancelAtPeriodEnd: boolean;
  provider: BillingProvider;
  planInterval: BillingInterval;
  currentPeriodEnd: Date | null;
} {
  const type = (eventType || '').toUpperCase();
  const provider = mapRevenueCatStoreToProvider(event.store);
  const expMs = typeof event.expiration_at_ms === 'number' && event.expiration_at_ms > 0 ? event.expiration_at_ms : null;
  const currentPeriodEnd = expMs ? new Date(expMs) : null;
  const isNotExpiredYet = currentPeriodEnd ? currentPeriodEnd.getTime() > Date.now() : false;
  const isTrial = (event.period_type || '').toUpperCase() === 'TRIAL';
  const planInterval = inferBillingIntervalFromProductId(event.product_id);

  switch (type) {
    case 'INITIAL_PURCHASE':
    case 'RENEWAL':
    case 'NON_RENEWING_PURCHASE':
    case 'PRODUCT_CHANGE':
    case 'UNCANCELLATION': {
      const status: BillingStatus = isTrial ? 'trialing' : 'active';
      return {
        status,
        planTier: 'pro',
        cancelAtPeriodEnd: false,
        provider,
        planInterval,
        currentPeriodEnd,
      };
    }
    case 'CANCELLATION': {
      // User turned off auto-renew; keep Pro active until expiration_at_ms if still in period
      const stillActive = isNotExpiredYet;
      return {
        status: stillActive ? (isTrial ? 'trialing' : 'active') : 'canceled',
        planTier: stillActive ? 'pro' : 'free',
        cancelAtPeriodEnd: true,
        provider,
        planInterval,
        currentPeriodEnd,
      };
    }
    case 'BILLING_ISSUE': {
      const stillActive = isNotExpiredYet;
      return {
        status: stillActive ? 'past_due' : 'expired',
        planTier: stillActive ? 'pro' : 'free',
        cancelAtPeriodEnd: false,
        provider,
        planInterval,
        currentPeriodEnd,
      };
    }
    case 'SUBSCRIPTION_PAUSED':
    case 'EXPIRATION':
    default: {
      return {
        status: 'expired',
        planTier: 'free',
        cancelAtPeriodEnd: false,
        provider,
        planInterval: 'free',
        currentPeriodEnd,
      };
    }
  }
}

export const PRO_XP_MULTIPLIER = 1.25;
export const PRO_EXTRA_WEEKLY_SHIELD_CAP = 5;
export const FREE_EXTRA_WEEKLY_SHIELD_CAP = 3;
export const FREE_MAX_ACTIVE_GOALS_PER_PILLAR = 1;
export const FREE_MAX_HABITS_TOTAL = 5;
export const FREE_MAX_CUSTOM_FOODS = 5;
export const FREE_MAX_CUSTOM_RECIPES = 3;

export interface PlanEntitlements {
  tier: PlanTier;
  isPro: boolean;
  maxActiveGoalsPerPillar: number;
  maxHabitsTotal: number;
  maxCustomFoods: number;
  maxCustomRecipes: number;
  quickLogAccess: boolean;
  aiCoachQuickLog: boolean;
  aiMealPhotoScan: boolean;
  advancedInvestmentScenarios: boolean;
  fiSimulator: boolean;
  executiveAnalyticsInsights: boolean;
  xpMultiplier: number;
  extraFreezeShieldCap: number;
}

export function getPlanEntitlements(planTier: PlanTier | string | null | undefined): PlanEntitlements {
  const isPro = planTier === 'pro';
  return {
    tier: isPro ? 'pro' : 'free',
    isPro,
    maxActiveGoalsPerPillar: isPro ? Number.POSITIVE_INFINITY : FREE_MAX_ACTIVE_GOALS_PER_PILLAR,
    maxHabitsTotal: isPro ? Number.POSITIVE_INFINITY : FREE_MAX_HABITS_TOTAL,
    maxCustomFoods: isPro ? Number.POSITIVE_INFINITY : FREE_MAX_CUSTOM_FOODS,
    maxCustomRecipes: isPro ? Number.POSITIVE_INFINITY : FREE_MAX_CUSTOM_RECIPES,
    quickLogAccess: true,
    aiCoachQuickLog: isPro,
    aiMealPhotoScan: isPro,
    advancedInvestmentScenarios: isPro,
    fiSimulator: isPro,
    executiveAnalyticsInsights: isPro,
    xpMultiplier: isPro ? PRO_XP_MULTIPLIER : 1,
    extraFreezeShieldCap: isPro ? PRO_EXTRA_WEEKLY_SHIELD_CAP : FREE_EXTRA_WEEKLY_SHIELD_CAP,
  };
}

export function isFreeTrialEligible(subscription?: {
  provider?: BillingProvider | string | null;
  status?: BillingStatus | string | null;
  trialEndsAt?: string | Date | null;
} | null): boolean {
  if (!subscription) return true;
  const provider = subscription.provider ?? 'none';
  const status = subscription.status ?? 'free';
  return provider === 'none' && status === 'free' && !subscription.trialEndsAt;
}

export function getRemainingTrialDays(
  trialEndsAt: string | Date | null | undefined,
  nowMs = Date.now()
): number {
  if (!trialEndsAt) return 0;
  const targetMs = trialEndsAt instanceof Date ? trialEndsAt.getTime() : Date.parse(trialEndsAt);
  if (!Number.isFinite(targetMs) || targetMs <= nowMs) return 0;
  return Math.max(1, Math.ceil((targetMs - nowMs) / (24 * 60 * 60 * 1000)));
}

export interface ComparisonFeatureRow {
  id: string;
  labelEn: string;
  labelEs: string;
  freeValueEn: string;
  freeValueEs: string;
  proValueEn: string;
  proValueEs: string;
}

export const PLAN_COMPARISON_ROWS: ComparisonFeatureRow[] = [
  {
    id: 'quick_log_coach',
    labelEn: 'Quick Log & AI Coach',
    labelEs: 'Registro Rápido y Coach IA',
    freeValueEn: '2-tap Quick Log & 1-tap Repeat',
    freeValueEs: 'Registro rápido 2-toques y repetir',
    proValueEn: 'AI Multi-Pillar Check-In Coach',
    proValueEs: 'Coach IA multi-pilar por lenguaje',
  },
  {
    id: 'goals',
    labelEn: 'Active goals across pillars',
    labelEs: 'Metas activas por pilar',
    freeValueEn: '1 per pillar',
    freeValueEs: '1 por pilar',
    proValueEn: 'Unlimited',
    proValueEs: 'Ilimitadas',
  },
  {
    id: 'habits_library',
    labelEn: 'Custom habits, foods & recipes',
    labelEs: 'Hábitos, alimentos y recetas propios',
    freeValueEn: '5 habits · 5 foods · 3 recipes',
    freeValueEs: '5 hábs · 5 alim. · 3 rec.',
    proValueEn: 'Unlimited',
    proValueEs: 'Ilimitados',
  },
  {
    id: 'meal_scan',
    labelEn: 'AI meal photo scan',
    labelEs: 'Escaneo de comidas con foto IA',
    freeValueEn: 'Barcode + 2 ad-unlocked photos/day',
    freeValueEs: 'Código + 2 fotos/día con anuncio',
    proValueEn: 'Unlimited AI photo scans',
    proValueEs: 'Fotos con IA ilimitadas',
  },
  {
    id: 'analytics',
    labelEn: 'FI simulator & scenario analytics',
    labelEs: 'Simulador IF y análisis de escenarios',
    freeValueEn: 'Base compound calculator',
    freeValueEs: 'Calculadora base',
    proValueEn: 'FI Simulator & 3 scenarios',
    proValueEs: 'Simulador IF + 3 escenarios',
  },
  {
    id: 'insights',
    labelEn: 'Executive runway & macro pace insights',
    labelEs: 'Analítica ejecutiva y ritmo integral',
    freeValueEn: 'Standard summary',
    freeValueEs: 'Resumen estándar',
    proValueEn: 'Runway, adherence & Pro insights',
    proValueEs: 'Runway, adherencia e insights Pro',
  },
  {
    id: 'gamification_boost',
    labelEn: 'XP multiplier & streak shields',
    labelEs: 'Multiplicador XP y escudos de racha',
    freeValueEn: '1x XP · up to 3 extra shields',
    freeValueEs: '1x XP · hasta 3 escudos',
    proValueEn: '+25% XP boost · 5 extra shields',
    proValueEs: '+25% XP · hasta 5 escudos',
  },
];

