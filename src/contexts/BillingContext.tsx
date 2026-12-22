import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext.tsx';
import { useAppPreferences } from './AppPreferencesContext.tsx';
import { useConfetti } from './ConfettiContext.tsx';
import { apiRequest } from '../lib/api.ts';
import {
  extractEntitlementSyncPayload,
  fetchRevenueCatPackages,
  getRuntimePlatform,
  initializeRevenueCatForUser,
  isNativeMobilePlatform,
  type NativeOfferingPackageInfo,
  purchaseRevenueCatPackage,
  restoreRevenueCatPurchases,
  type RuntimePlatform,
} from '../lib/billing/capacitorBilling.ts';
import { safeExternalHttpUrl } from '../lib/security/http.ts';
import type { WorkspacePatch } from '../types/domain.ts';

export type PaywallReason =
  | 'ai_photo_scan'
  | 'ai_coach'
  | 'quick_log'
  | 'unlimited_goals'
  | 'limits'
  | 'analytics'
  | 'pro_boost'
  | 'general';
export type BillingBusySource =
  | 'paddle'
  | 'stripe'
  | 'stripe_express'
  | 'paypal'
  | 'trial'
  | 'portal'
  | 'restore'
  | 'cancel_paypal'
  | null;

interface BillingContextValue {
  platform: RuntimePlatform;
  isNativeMobile: boolean;
  paywallOpen: boolean;
  paywallReason: PaywallReason;
  billingNotice: string | null;
  billingError: string | null;
  billingBusy: boolean;
  billingBusySource: BillingBusySource;
  nativePackages: NativeOfferingPackageInfo[];
  openPaywall: (reason?: PaywallReason) => void;
  closePaywall: () => void;
  clearBillingMessages: () => void;
  startFreeTrial: () => Promise<void>;
  startCheckout: (interval: 'monthly' | 'annual') => Promise<void>;
  startPaddleCheckout: (interval: 'monthly' | 'annual') => Promise<{
    transactionId: string;
    checkoutUrl: string | null;
  } | null>;
  verifyPaddleTransaction: (
    transactionId: string,
    interval?: 'monthly' | 'annual'
  ) => Promise<void>;
  setBillingErrorMsg: (message: string | null) => void;
  verifyStripeSubscription: (subscriptionId: string) => Promise<void>;
  startPayPalCheckout: (interval: 'monthly' | 'annual') => Promise<void>;
  cancelPayPalSubscription: () => Promise<void>;
  openCustomerPortal: () => Promise<void>;
  restorePurchases: () => Promise<void>;
}

const BillingContext = createContext<BillingContextValue | null>(null);

export const BillingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseUser, data, applyWorkspacePatch } = useAuth();
  const { t } = useAppPreferences();
  const { triggerConfetti, celebrate } = useConfetti();
  const billT = t.monetizationLegal.billing;

  const [platform] = useState<RuntimePlatform>(() => getRuntimePlatform());
  const isNativeMobile = isNativeMobilePlatform();
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallReason, setPaywallReason] = useState<PaywallReason>('general');
  const [billingNotice, setBillingNotice] = useState<string | null>(null);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [billingBusySource, setBillingBusySource] = useState<BillingBusySource>(null);
  const [nativePackages, setNativePackages] = useState<NativeOfferingPackageInfo[]>([]);
  const billingBusy = billingBusySource !== null;

  const handledReturnRef = useRef(false);
  const rcInitializedRef = useRef(false);

  const clearBillingMessages = useCallback(() => {
    setBillingNotice(null);
    setBillingError(null);
  }, []);

  const openPaywall = useCallback((reason: PaywallReason = 'general') => {
    setBillingError(null);
    setPaywallReason(reason);
    setPaywallOpen(true);
  }, []);

  const closePaywall = useCallback(() => {
    setPaywallOpen(false);
  }, []);

  // Initialize RevenueCat SDK automatically when running inside Capacitor iOS / Android
  useEffect(() => {
    if (!isNativeMobile || !firebaseUser?.uid || rcInitializedRef.current) return;
    rcInitializedRef.current = true;
    initializeRevenueCatForUser({
      appUserId: firebaseUser.uid,
      email: firebaseUser.email || undefined,
      referredBy: data?.profile.referredBy || undefined,
      promoCode: data?.profile.promoCode || undefined,
    })
      .then((ok) => (ok ? fetchRevenueCatPackages() : []))
      .then((pkgs) => setNativePackages(pkgs))
      .catch(() => {
        // Native store offerings may be unavailable in unsigned local builds
      });
  }, [isNativeMobile, firebaseUser?.uid, firebaseUser?.email, data?.profile.referredBy, data?.profile.promoCode]);

  // Verify Stripe Checkout & PayPal return URLs once authenticated
  useEffect(() => {
    if (!firebaseUser || handledReturnRef.current || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const status = url.searchParams.get('billing');
    const sessionId = url.searchParams.get('session_id');
    const paypalSubId = url.searchParams.get('subscription_id');
    const paddleTxnId = url.searchParams.get('_ptxn') || url.searchParams.get('transaction_id');
    const returnInterval = url.searchParams.get('interval');
    if (!status && !paddleTxnId) return;

    handledReturnRef.current = true;
    url.searchParams.delete('billing');
    url.searchParams.delete('session_id');
    url.searchParams.delete('subscription_id');
    url.searchParams.delete('_ptxn');
    url.searchParams.delete('transaction_id');
    url.searchParams.delete('ba_token');
    url.searchParams.delete('token');
    url.searchParams.delete('interval');
    url.searchParams.delete('payment_intent');
    url.searchParams.delete('payment_intent_client_secret');
    url.searchParams.delete('setup_intent');
    url.searchParams.delete('setup_intent_client_secret');
    url.searchParams.delete('redirect_status');
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);

    if (status === 'canceled' || status === 'paypal_canceled') {
      setBillingNotice(billT.noticeCanceled);
      return;
    }

    if ((status === 'paddle_success' || (!status && paddleTxnId)) && paddleTxnId) {
      setBillingBusySource('paddle');
      apiRequest<WorkspacePatch>('/api/billing/paddle/verify-transaction', {
        method: 'POST',
        body: JSON.stringify({
          transactionId: paddleTxnId,
          ...(returnInterval === 'monthly' || returnInterval === 'annual' ? { interval: returnInterval } : {}),
        }),
      })
        .then((updated) => {
          applyWorkspacePatch(updated);
          if (updated.profile?.planTier === 'pro') {
            celebrate({
              xp: 50,
              confetti: true,
              confettiPalette: 'gold',
              sound: 'goal',
              mood: 'crown',
              label: billT.welcomeTitle,
              sublabel: billT.paddleVerifiedSub,
            });
            setBillingNotice(billT.noticePaddleActive);
          }
        })
        .catch((err: any) => {
          setBillingError(err?.message || billT.verifyPaddleError);
        })
        .finally(() => setBillingBusySource(null));
      return;
    }

    if (status === 'express_success' && paypalSubId) {
      setBillingBusySource('stripe_express');
      apiRequest<WorkspacePatch>('/api/billing/stripe/verify-subscription', {
        method: 'POST',
        body: JSON.stringify({ subscriptionId: paypalSubId }),
      })
        .then((updated) => {
          applyWorkspacePatch(updated);
          if (updated.profile?.planTier === 'pro') {
            celebrate({
              xp: 50,
              confetti: true,
              confettiPalette: 'gold',
              sound: 'goal',
              mood: 'crown',
              label: billT.welcomeTitle,
              sublabel: billT.expressVerifiedSub,
            });
            setBillingNotice(billT.noticeExpressActive);
          }
        })
        .catch((err: any) => {
          setBillingError(err?.message || billT.verifyStripeSubError);
        })
        .finally(() => setBillingBusySource(null));
      return;
    }

    if (status === 'success' && sessionId) {
      setBillingBusySource('stripe');
      apiRequest<WorkspacePatch>('/api/billing/stripe/verify-session', {
        method: 'POST',
        body: JSON.stringify({ sessionId }),
      })
        .then((updated) => {
          applyWorkspacePatch(updated);
          if (updated.profile?.planTier === 'pro') {
            celebrate({
              xp: 50,
              confetti: true,
              confettiPalette: 'gold',
              sound: 'goal',
              mood: 'crown',
              label: billT.welcomeTitle,
              sublabel: billT.stripeGoalsSub,
            });
            setBillingNotice(billT.noticeStripeActive);
          }
        })
        .catch((err: any) => {
          setBillingError(err?.message || billT.verifyStripeSessionError);
        })
        .finally(() => setBillingBusySource(null));
      return;
    }

    if (status === 'paypal_success' && paypalSubId) {
      setBillingBusySource('paypal');
      apiRequest<WorkspacePatch>('/api/billing/paypal/verify-subscription', {
        method: 'POST',
        body: JSON.stringify({
          subscriptionId: paypalSubId,
          ...(returnInterval === 'monthly' || returnInterval === 'annual' ? { interval: returnInterval } : {}),
        }),
      })
        .then((updated) => {
          applyWorkspacePatch(updated);
          if (updated.profile?.planTier === 'pro') {
            celebrate({
              xp: 50,
              confetti: true,
              confettiPalette: 'gold',
              sound: 'goal',
              mood: 'crown',
              label: billT.welcomeTitle,
              sublabel: billT.paypalVerifiedSub,
            });
            setBillingNotice(billT.noticePaypalActive);
          }
        })
        .catch((err: any) => {
          setBillingError(err?.message || billT.verifyPaypalError);
        })
        .finally(() => setBillingBusySource(null));
    }
  }, [applyWorkspacePatch, celebrate, firebaseUser, billT]);

  const startFreeTrial = useCallback(async () => {
    setBillingError(null);
    setBillingNotice(null);
    setBillingBusySource('trial');
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/billing/trial/start', {
        method: 'POST',
      });
      applyWorkspacePatch(updated);
      setPaywallOpen(false);
      celebrate({
        xp: 25,
        confetti: true,
        confettiPalette: 'gold',
        sound: 'goal',
        mood: 'crown',
        label: billT.trialActivatedLabel,
        sublabel: billT.trialActivatedSub,
      });
      setBillingNotice(billT.noticeTrialActive);
    } catch (err: any) {
      setBillingError(err?.message || billT.trialStartError);
    } finally {
      setBillingBusySource(null);
    }
  }, [applyWorkspacePatch, celebrate, billT]);

  const startCheckout = useCallback(
    async (interval: 'monthly' | 'annual') => {
      setBillingError(null);
      setBillingNotice(null);
      setBillingBusySource('stripe');
      try {
        if (isNativeMobile && (platform === 'ios' || platform === 'android')) {
          const matchedPkg =
            nativePackages.find((p) => p.interval === interval) || nativePackages[0];
          if (!matchedPkg) {
            setBillingError(billT.nativeConfigError);
            return;
          }
          const purchaseRes = await purchaseRevenueCatPackage(matchedPkg.rcPackage);
          if (purchaseRes.cancelled || !purchaseRes.customerInfo) {
            return;
          }
          const syncPayload = extractEntitlementSyncPayload(purchaseRes.customerInfo, platform);
          const updated = await apiRequest<WorkspacePatch>('/api/billing/mobile/sync', {
            method: 'POST',
            body: JSON.stringify(syncPayload),
          });
          applyWorkspacePatch(updated);
          if (updated.profile?.planTier === 'pro') {
            triggerConfetti('gold');
            setPaywallOpen(false);
            setBillingNotice(billT.noticeProActive);
          }
          return;
        }

        // Web / PWA: Stripe Checkout
        const res = await apiRequest<{ url: string }>('/api/billing/stripe/checkout', {
          method: 'POST',
          body: JSON.stringify({ interval }),
        });
        const safeUrl = safeExternalHttpUrl(res.url);
        if (!safeUrl) {
          throw new Error('Invalid Stripe checkout redirect URL.');
        }
        window.location.href = safeUrl;
      } catch (err: any) {
        setBillingError(err?.message || billT.stripeCheckoutError);
      } finally {
        setBillingBusySource(null);
      }
    },
    [isNativeMobile, platform, nativePackages, billT, applyWorkspacePatch, triggerConfetti]
  );

  const verifyStripeSubscription = useCallback(
    async (subscriptionId: string) => {
      setBillingError(null);
      setBillingNotice(null);
      setBillingBusySource('stripe_express');
      try {
        const updated = await apiRequest<WorkspacePatch>('/api/billing/stripe/verify-subscription', {
          method: 'POST',
          body: JSON.stringify({ subscriptionId }),
        });
        applyWorkspacePatch(updated);
        if (updated.profile?.planTier === 'pro') {
          setPaywallOpen(false);
          celebrate({
            xp: 50,
            confetti: true,
            confettiPalette: 'gold',
            sound: 'goal',
            mood: 'crown',
            label: billT.welcomeTitle,
            sublabel: billT.oneTapVerifiedSub,
          });
          setBillingNotice(billT.noticeProNowActive);
        }
      } catch (err: any) {
        setBillingError(err?.message || billT.stripeConfirmError);
      } finally {
        setBillingBusySource(null);
      }
    },
    [applyWorkspacePatch, celebrate, billT]
  );

  const startPayPalCheckout = useCallback(
    async (interval: 'monthly' | 'annual') => {
      setBillingError(null);
      setBillingNotice(null);
      setBillingBusySource('paypal');
      try {
        const res = await apiRequest<{ url: string }>('/api/billing/paypal/checkout', {
          method: 'POST',
          body: JSON.stringify({ interval }),
        });
        const safeUrl = safeExternalHttpUrl(res.url);
        if (!safeUrl) {
          throw new Error('Invalid PayPal checkout redirect URL.');
        }
        window.location.href = safeUrl;
      } catch (err: any) {
        setBillingError(err?.message || billT.paypalStartError);
      } finally {
        setBillingBusySource(null);
      }
    },
    [billT]
  );

  const cancelPayPalSubscription = useCallback(async () => {
    setBillingError(null);
    setBillingNotice(null);
    setBillingBusySource('cancel_paypal');
    try {
      const updated = await apiRequest<WorkspacePatch>('/api/billing/paypal/cancel', {
        method: 'POST',
      });
      applyWorkspacePatch(updated);
      setBillingNotice(billT.noticePaypalCanceled);
    } catch (err: any) {
      setBillingError(err?.message || billT.paypalCancelError);
    } finally {
      setBillingBusySource(null);
    }
  }, [applyWorkspacePatch, billT]);

  const startPaddleCheckout = useCallback(
    async (interval: 'monthly' | 'annual') => {
      setBillingError(null);
      setBillingNotice(null);
      setBillingBusySource('paddle');
      try {
        const res = await apiRequest<{ transactionId: string; checkoutUrl: string | null }>(
          '/api/billing/paddle/checkout',
          {
            method: 'POST',
            body: JSON.stringify({ interval }),
          }
        );
        return res;
      } catch (err: any) {
        setBillingError(err?.message || billT.paddleCheckoutError);
        return null;
      } finally {
        setBillingBusySource(null);
      }
    },
    [billT]
  );

  const verifyPaddleTransaction = useCallback(
    async (transactionId: string, interval?: 'monthly' | 'annual') => {
      setBillingError(null);
      setBillingNotice(null);
      setBillingBusySource('paddle');
      try {
        const updated = await apiRequest<WorkspacePatch>(
          '/api/billing/paddle/verify-transaction',
          {
            method: 'POST',
            body: JSON.stringify({
              transactionId,
              ...(interval ? { interval } : {}),
            }),
          }
        );
        applyWorkspacePatch(updated);
        if (updated.profile?.planTier === 'pro') {
          setPaywallOpen(false);
          celebrate({
            xp: 50,
            confetti: true,
            confettiPalette: 'gold',
            sound: 'goal',
            mood: 'crown',
            label: billT.welcomeTitle,
            sublabel: billT.paddleVerifiedSub,
          });
          setBillingNotice(billT.noticePaddleActive);
        }
      } catch (err: any) {
        setBillingError(err?.message || billT.verifyPaddleError);
      } finally {
        setBillingBusySource(null);
      }
    },
    [applyWorkspacePatch, celebrate, billT]
  );

  const openCustomerPortal = useCallback(async () => {
    setBillingError(null);
    setBillingNotice(null);
    setBillingBusySource('portal');
    try {
      const endpoint =
        data?.subscription?.provider === 'paddle'
          ? '/api/billing/paddle/portal'
          : '/api/billing/stripe/portal';
      const res = await apiRequest<{ url: string }>(endpoint, {
        method: 'POST',
      });
      const safeUrl = safeExternalHttpUrl(res.url);
      if (!safeUrl) {
        throw new Error('Invalid billing portal redirect URL.');
      }
      window.location.href = safeUrl;
    } catch (err: any) {
      setBillingError(err?.message || billT.portalOpenError);
    } finally {
      setBillingBusySource(null);
    }
  }, [billT, data?.subscription?.provider]);

  const restorePurchases = useCallback(async () => {
    if (!isNativeMobile || (platform !== 'ios' && platform !== 'android')) return;
    setBillingError(null);
    setBillingNotice(null);
    setBillingBusySource('restore');
    try {
      const info = await restoreRevenueCatPurchases();
      const syncPayload = extractEntitlementSyncPayload(info, platform);
      const updated = await apiRequest<WorkspacePatch>('/api/billing/mobile/sync', {
        method: 'POST',
        body: JSON.stringify(syncPayload),
      });
      applyWorkspacePatch(updated);
      if (updated.profile?.planTier === 'pro') {
        triggerConfetti('gold');
        setPaywallOpen(false);
        setBillingNotice(billT.noticeRestored);
      } else {
        setBillingNotice(billT.noticeNoActiveStore);
      }
    } catch (err: any) {
      setBillingError(err?.message || billT.restoreError);
    } finally {
      setBillingBusySource(null);
    }
  }, [isNativeMobile, platform, billT, applyWorkspacePatch, triggerConfetti]);

  return (
    <BillingContext.Provider
      value={{
        platform,
        isNativeMobile,
        paywallOpen,
        paywallReason,
        billingNotice,
        billingError,
        billingBusy,
        billingBusySource,
        nativePackages,
        openPaywall,
        closePaywall,
        clearBillingMessages,
        startFreeTrial,
        startCheckout,
        startPaddleCheckout,
        verifyPaddleTransaction,
        setBillingErrorMsg: setBillingError,
        verifyStripeSubscription,
        startPayPalCheckout,
        cancelPayPalSubscription,
        openCustomerPortal,
        restorePurchases,
      }}
    >
      {children}
    </BillingContext.Provider>
  );
};

export function useBilling() {
  const ctx = useContext(BillingContext);
  if (!ctx) {
    throw new Error('useBilling must be used inside BillingProvider');
  }
  return ctx;
}
