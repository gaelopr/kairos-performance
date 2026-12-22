import { Capacitor } from '@capacitor/core';
import {
  type CustomerInfo,
  LOG_LEVEL,
  Purchases,
  PURCHASES_ERROR_CODE,
  type PurchasesPackage,
} from '@revenuecat/purchases-capacitor';
import { inferBillingIntervalFromProductId } from './plans.ts';
import type { BillingInterval } from '../../types/domain.ts';

export type RuntimePlatform = 'web' | 'ios' | 'android';

export function getRuntimePlatform(): RuntimePlatform {
  const platform = Capacitor.getPlatform();
  if (platform === 'ios') return 'ios';
  if (platform === 'android') return 'android';
  return 'web';
}

export function isNativeMobilePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

export function getRevenueCatEntitlementId(): string {
  return (import.meta.env.VITE_REVENUECAT_ENTITLEMENT_ID || 'pro').trim() || 'pro';
}

export function getRevenueCatPublicKey(platform: RuntimePlatform): string {
  if (platform === 'ios') {
    return (import.meta.env.VITE_REVENUECAT_IOS_API_KEY || '').trim();
  }
  if (platform === 'android') {
    return (import.meta.env.VITE_REVENUECAT_ANDROID_API_KEY || '').trim();
  }
  return '';
}

export interface NativeOfferingPackageInfo {
  interval: 'monthly' | 'annual';
  identifier: string;
  priceString: string;
  title: string;
  introNote?: string;
  rcPackage: PurchasesPackage;
}

let configuredAppUserId: string | null = null;

export async function initializeRevenueCatForUser(params: {
  appUserId: string;
  email?: string;
  referredBy?: string;
  promoCode?: string;
}): Promise<boolean> {
  const platform = getRuntimePlatform();
  if (platform === 'web') return false;

  const apiKey = getRevenueCatPublicKey(platform);
  if (!apiKey) return false;

  if (!configuredAppUserId) {
    await Purchases.setLogLevel({ level: LOG_LEVEL.WARN });
    await Purchases.configure({
      apiKey,
      appUserID: params.appUserId,
    });
    configuredAppUserId = params.appUserId;
  } else if (configuredAppUserId !== params.appUserId) {
    await Purchases.logIn({ appUserID: params.appUserId });
    configuredAppUserId = params.appUserId;
  }

  const attributes: Record<string, string | null> = {};
  if (params.email) attributes.$email = params.email;
  if (params.referredBy) attributes.referred_by = params.referredBy;
  if (params.promoCode) attributes.promo_code = params.promoCode;
  if (Object.keys(attributes).length > 0) {
    await Purchases.setAttributes(attributes);
  }

  return true;
}

export async function fetchRevenueCatPackages(): Promise<NativeOfferingPackageInfo[]> {
  if (!isNativeMobilePlatform()) return [];
  const platform = getRuntimePlatform();
  if (!getRevenueCatPublicKey(platform)) return [];

  const offerings = await Purchases.getOfferings();
  const preferredId = (import.meta.env.VITE_REVENUECAT_OFFERING_ID || 'default').trim();
  const offering = offerings.all?.[preferredId] || offerings.current;
  if (!offering || !Array.isArray(offering.availablePackages)) return [];

  const packages: NativeOfferingPackageInfo[] = [];
  for (const pkg of offering.availablePackages) {
    const type = String(pkg.packageType || '').toUpperCase();
    const productId = pkg.product?.identifier || pkg.identifier || '';
    const isAnnual =
      type === 'ANNUAL' || inferBillingIntervalFromProductId(productId) === 'annual';
    const interval: 'monthly' | 'annual' = isAnnual ? 'annual' : 'monthly';
    packages.push({
      interval,
      identifier: pkg.identifier,
      priceString: pkg.product?.priceString || (interval === 'annual' ? '$79.99' : '$15'),
      title: pkg.product?.title || (interval === 'annual' ? 'Kairos Performance Pro Annual' : 'Kairos Performance Pro Monthly'),
      introNote: pkg.product?.introPrice?.priceString
        ? `${pkg.product.introPrice.periodNumberOfUnits} ${pkg.product.introPrice.periodUnit}`
        : undefined,
      rcPackage: pkg,
    });
  }

  return packages;
}

export function extractEntitlementSyncPayload(
  customerInfo: CustomerInfo,
  platform: 'ios' | 'android'
): {
  platform: 'ios' | 'android';
  isProActive: boolean;
  planInterval: BillingInterval;
  productId: string;
  expirationDate: string | null;
  willRenew: boolean;
  isSandbox: boolean;
} {
  const entitlementId = getRevenueCatEntitlementId();
  const activeEntitlement = customerInfo.entitlements?.active?.[entitlementId];
  const fallbackFirstActive = Object.values(customerInfo.entitlements?.active ?? {})[0];
  const entitlement = activeEntitlement || fallbackFirstActive;

  if (!entitlement || !entitlement.isActive) {
    return {
      platform,
      isProActive: false,
      planInterval: 'free',
      productId: '',
      expirationDate: null,
      willRenew: false,
      isSandbox: false,
    };
  }

  const productId = entitlement.productIdentifier || '';
  return {
    platform,
    isProActive: true,
    planInterval: inferBillingIntervalFromProductId(productId),
    productId,
    expirationDate: entitlement.expirationDate ?? null,
    willRenew: Boolean(entitlement.willRenew),
    isSandbox: Boolean(entitlement.isSandbox),
  };
}

export async function purchaseRevenueCatPackage(pkg: PurchasesPackage): Promise<{
  cancelled: boolean;
  customerInfo?: CustomerInfo;
}> {
  try {
    const result = await Purchases.purchasePackage({ aPackage: pkg });
    return { cancelled: false, customerInfo: result.customerInfo };
  } catch (err: any) {
    if (
      err?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR ||
      err?.userCancelled === true
    ) {
      return { cancelled: true };
    }
    throw err;
  }
}

export async function restoreRevenueCatPurchases(): Promise<CustomerInfo> {
  const { customerInfo } = await Purchases.restorePurchases();
  return customerInfo;
}

export async function openStoreSubscriptionSettings(platform: RuntimePlatform): Promise<void> {
  if (platform === 'ios') {
    window.location.href = 'https://apps.apple.com/account/subscriptions';
  } else if (platform === 'android') {
    window.location.href = 'https://play.google.com/store/account/subscriptions';
  }
}
