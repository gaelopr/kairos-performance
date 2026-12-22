import React, { useEffect, useMemo, useState } from 'react';
import { Check, Crown, Lock, RotateCcw, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { type PaywallReason, useBilling } from '../../contexts/BillingContext.tsx';
import { PaddleCheckoutButton } from './PaddleCheckoutButton.tsx';
import { PayPalPaymentButton } from './PayPalPaymentButton.tsx';
import { StripeExpressCheckoutButton } from './StripeExpressCheckoutButton.tsx';
import { EmailVerificationNotice } from '../auth/EmailVerificationNotice.tsx';
import {
  computeAnnualSavingsPercent,
  formatUsd,
  isFreeTrialEligible,
  KAIROS_PRICING,
  PLAN_COMPARISON_ROWS,
} from '../../lib/billing/plans.ts';
import type { PlanComparisonRowId } from '../../lib/i18n/bundles/monetizationLegal.ts';

type WebPaymentTab = 'paddle' | 'paypal' | 'stripe';

export const PaywallModal: React.FC = () => {
  const { data, firebaseUser } = useAuth();
  const { t } = useAppPreferences();
  const {
    platform,
    isNativeMobile,
    paywallOpen,
    paywallReason,
    billingBusy,
    billingBusySource,
    billingError,
    billingNotice,
    nativePackages,
    closePaywall,
    startFreeTrial,
    startCheckout,
    restorePurchases,
  } = useBilling();
  const billT = t.monetizationLegal.billing;
  const [selectedInterval, setSelectedInterval] = useState<'annual' | 'monthly'>('annual');

  const paddleConfigured = Boolean(data?.billingCapabilities?.paddleCheckoutEnabled);
  const stripeConfigured = Boolean(data?.billingCapabilities?.stripeCheckoutEnabled);
  const paypalConfigured = Boolean(data?.billingCapabilities?.paypalCheckoutEnabled);
  const webBillingConfigured = paddleConfigured || stripeConfigured || paypalConfigured;
  const emailVerified = !firebaseUser || firebaseUser.emailVerified;

  const webTabs = useMemo<WebPaymentTab[]>(() => {
    const tabs: WebPaymentTab[] = [];
    if (paddleConfigured) tabs.push('paddle');
    if (paypalConfigured) tabs.push('paypal');
    if (stripeConfigured) tabs.push('stripe');
    return tabs;
  }, [paddleConfigured, paypalConfigured, stripeConfigured]);

  const [paymentMethod, setPaymentMethod] = useState<WebPaymentTab>(() => {
    if (paddleConfigured) return 'paddle';
    if (paypalConfigured) return 'paypal';
    if (stripeConfigured) return 'stripe';
    return 'paddle';
  });

  useEffect(() => {
    if (paddleConfigured) {
      setPaymentMethod('paddle');
    } else if (paypalConfigured) {
      setPaymentMethod('paypal');
    } else if (stripeConfigured) {
      setPaymentMethod('stripe');
    } else {
      setPaymentMethod('paddle');
    }
  }, [paddleConfigured, paypalConfigured, stripeConfigured]);

  useEffect(() => {
    if (!paywallOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !billingBusy) {
        closePaywall();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paywallOpen, billingBusy, closePaywall]);

  const savingsPct = useMemo(() => computeAnnualSavingsPercent(), []);
  if (!paywallOpen) return null;

  const headerCopy =
    billT.paywallReasons[paywallReason as PaywallReason] ?? billT.paywallReasons.general;
  const nativeSelectedPkg = nativePackages.find((p) => p.interval === selectedInterval);
  const displayPrice =
    nativeSelectedPkg?.priceString ||
    (selectedInterval === 'annual'
      ? formatUsd(KAIROS_PRICING.annual.priceUsd)
      : formatUsd(KAIROS_PRICING.monthly.priceUsd));
  const nativeStoreConfigured =
    platform === 'ios'
      ? Boolean(data?.billingCapabilities?.nativeIosEnabled)
      : Boolean(data?.billingCapabilities?.nativeAndroidEnabled);
  const trialEligible =
    data?.profile.planTier !== 'pro' && isFreeTrialEligible(data?.subscription);

  const activeReferral = data?.profile.referredBy || data?.profile.promoCode || '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-0 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))] sm:pb-[max(1rem,env(safe-area-inset-bottom))]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kairos-paywall-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !billingBusy) {
          closePaywall();
        }
      }}
    >
      <div className="w-full sm:max-w-xl bg-white dark:bg-[#18181B] border border-[#E4E2DC] dark:border-[#27272A] rounded-t-2xl sm:rounded-2xl max-h-[92dvh] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-[#E4E2DC] dark:border-[#27272A]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <Crown className="w-3.5 h-3.5" />
              <span>Kairos Performance Pro · USD</span>
            </div>
            <h2
              id="kairos-paywall-title"
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#161615] dark:text-ivory"
            >
              {headerCopy.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5B56] dark:text-[#A1A1AA] leading-relaxed">
              {headerCopy.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={closePaywall}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-[#5C5B56] hover:text-[#161615] dark:text-[#A1A1AA] dark:hover:text-white"
            aria-label={t.monetizationLegal.legal.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Monthly vs Annual Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedInterval('annual')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                selectedInterval === 'annual'
                  ? 'border-teal-deep bg-[#E8F5F0]/60 dark:border-teal-muted dark:bg-[#182622]'
                  : 'border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-[#161615] dark:text-ivory">
                  {billT.annualPlan}
                </span>
                <span className="px-2 py-0.5 rounded bg-teal-deep text-white dark:bg-teal-muted dark:text-navy text-[10px] font-bold tabular-nums">
                  {billT.savePct.replace('{pct}', String(savingsPct))}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono text-xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                  {nativePackages.find((p) => p.interval === 'annual')?.priceString ||
                    formatUsd(KAIROS_PRICING.annual.priceUsd)}
                </span>
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {billT.perYear}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-teal-deep dark:text-teal-muted font-medium tabular-nums">
                {billT.annualSubnote.replace(
                  '{price}',
                  formatUsd(KAIROS_PRICING.annual.monthlyEquivalentUsd)
                )}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedInterval('monthly')}
              className={`p-4 rounded-xl border text-left transition-colors ${
                selectedInterval === 'monthly'
                  ? 'border-teal-deep bg-[#E8F5F0]/60 dark:border-teal-muted dark:bg-[#182622]'
                  : 'border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-[#161615] dark:text-ivory">
                  {billT.monthlyPlan}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono text-xl font-bold text-[#161615] dark:text-ivory tabular-nums">
                  {nativePackages.find((p) => p.interval === 'monthly')?.priceString ||
                    formatUsd(KAIROS_PRICING.monthly.priceUsd)}
                </span>
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {billT.perMonth}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#6B6A64] dark:text-gray-soft">
                {billT.monthlySubnote}
              </p>
            </button>
          </div>

          {/* Concrete Limits Comparison */}
          <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
            {PLAN_COMPARISON_ROWS.map((row) => {
              const rowCopy = billT.planComparison[row.id as PlanComparisonRowId];
              return (
                <div key={row.id} className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-[#454542] dark:text-graphite min-w-0">
                    <Check className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
                    <span className="truncate">{rowCopy?.label ?? row.labelEs}</span>
                  </div>
                  <span className="font-medium text-[#161615] dark:text-ivory whitespace-nowrap shrink-0">
                    {rowCopy?.proValue ?? row.proValueEs}
                  </span>
                </div>
              );
            })}
          </div>

          {activeReferral && (
            <div className="px-3.5 py-2.5 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417] text-xs text-[#5C5B56] dark:text-[#A1A1AA] flex items-center justify-between gap-2">
              <span>
                {billT.appliedCreatorCode}{' '}
                <strong className="font-mono text-[#161615] dark:text-ivory">{activeReferral}</strong>
              </span>
              {!isNativeMobile && (
                <span className="text-[11px] text-teal-deep dark:text-teal-muted">
                  {paddleConfigured ? billT.promoEnabledPaddle : billT.promoEnabledStripe}
                </span>
              )}
            </div>
          )}

          {billingError && (
            <div className="px-3.5 py-2.5 rounded-xl border border-[#DC2626]/40 bg-red-50 text-[#B91C1C] dark:border-[#EF4444]/40 dark:bg-[#2A1515] dark:text-[#FCA5A5] text-xs">
              {billingError}
            </div>
          )}
          {billingNotice && (
            <div className="px-3.5 py-2.5 rounded-xl border border-teal-deep/40 bg-[#E8F5F0] text-teal-deep dark:border-teal-muted/40 dark:bg-[#152822] dark:text-[#6EE7B7] text-xs">
              {billingNotice}
            </div>
          )}

          {/* Admin-only setup hint when web/mobile billing is not configured yet */}
          {data?.isAdmin && ((!isNativeMobile && !webBillingConfigured) || (isNativeMobile && !nativeStoreConfigured)) && (
            <div className="px-3.5 py-2.5 rounded-xl border border-[#D97706]/40 bg-amber-50 text-[#92400E] dark:border-[#FBBF24]/35 dark:bg-[#231B10] dark:text-[#FDE68A] text-xs flex items-start gap-2">
              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {trialEligible
                  ? billT.setupNoticeTrialEligible
                  : isNativeMobile
                    ? billT.setupNoticeNativeMissing
                    : billT.setupNoticeTrialUsed}
              </span>
            </div>
          )}

          {/* Explicit Pre-Payment Pricing, Billing Frequency & Cancellation Disclosure */}
          <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] p-3.5 text-xs text-[#454542] dark:text-graphite space-y-1">
            <div className="font-semibold text-[#161615] dark:text-ivory">
              {billT.billingSummaryTitle}
            </div>
            <p className="leading-relaxed">
              {selectedInterval === 'annual'
                ? trialEligible
                  ? billT.billingSummaryAnnualWithTrial
                      .replace('{price}', displayPrice)
                      .replace('{days}', String(KAIROS_PRICING.annual.trialDays))
                  : billT.billingSummaryAnnual.replace('{price}', displayPrice)
                : billT.billingSummaryMonthly.replace('{price}', displayPrice)}
            </p>
            <p className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {billT.billingCancelHow}
            </p>
          </div>

          <EmailVerificationNotice />

          {/* Primary Platform Checkout / Paddle + PayPal Tabs / 7-Day Free Trial CTAs */}
          <div className="space-y-3">
            {trialEligible && ((!isNativeMobile && !webBillingConfigured) || (isNativeMobile && !nativeStoreConfigured)) && (
              <button
                type="button"
                disabled={billingBusy || !emailVerified}
                onClick={() => void startFreeTrial()}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {billingBusySource === 'trial'
                    ? billT.activatingTrial
                    : billT.startFreeTrial7d}
                </span>
              </button>
            )}

            {isNativeMobile ? (
              <button
                type="button"
                disabled={billingBusy || !emailVerified}
                onClick={() => void startCheckout(selectedInterval)}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-60 whitespace-nowrap"
              >
                {billingBusySource === 'stripe'
                  ? billT.connecting
                  : billT.continuePrice.replace('{price}', displayPrice)}
              </button>
            ) : webTabs.length > 0 ? (
              <div className="space-y-2.5">
                {webTabs.length > 1 && (
                  <div
                    role="tablist"
                    aria-label={billT.webPaymentMethodAria}
                    className={`grid gap-1 p-1 rounded-xl bg-[#F2F0EB] dark:bg-[#141417] border border-[#E4E2DC] dark:border-[#27272A] ${
                      webTabs.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                    }`}
                  >
                    {webTabs.map((tab) => {
                      const selected = paymentMethod === tab;
                      const label =
                        tab === 'paddle'
                          ? billT.cardPaddleTab
                          : tab === 'paypal'
                            ? 'PayPal'
                            : billT.cardStripeTab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => setPaymentMethod(tab)}
                          className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate ${
                            selected
                              ? tab === 'paypal'
                                ? 'bg-white text-[#0070BA] dark:bg-[#27272A] dark:text-[#60A5FA] shadow-xs'
                                : 'bg-white text-[#161615] dark:bg-[#27272A] dark:text-ivory shadow-xs'
                              : 'text-[#5C5B56] hover:text-[#161615] dark:text-[#A1A1AA] dark:hover:text-ivory'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {paymentMethod === 'paddle' && paddleConfigured ? (
                  <PaddleCheckoutButton
                    interval={selectedInterval}
                    displayPrice={displayPrice}
                    disabled={!emailVerified}
                  />
                ) : paymentMethod === 'stripe' && stripeConfigured ? (
                  <div className="space-y-2.5">
                    <StripeExpressCheckoutButton
                      interval={selectedInterval}
                      disabled={!emailVerified}
                    />
                    <button
                      type="button"
                      disabled={billingBusy || !emailVerified}
                      onClick={() => void startCheckout(selectedInterval)}
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-60 whitespace-nowrap"
                    >
                      {billingBusySource === 'stripe' || billingBusySource === 'stripe_express'
                        ? billT.connectingStripe
                        : billT.payWithStripe.replace('{price}', displayPrice)}
                    </button>
                  </div>
                ) : paypalConfigured ? (
                  <PayPalPaymentButton
                    interval={selectedInterval}
                    displayPrice={displayPrice}
                    disabled={!emailVerified}
                  />
                ) : null}
              </div>
            ) : null}

            {trialEligible && ((isNativeMobile && nativeStoreConfigured) || (!isNativeMobile && webBillingConfigured)) && (
              <button
                type="button"
                disabled={billingBusy || !emailVerified}
                onClick={() => void startFreeTrial()}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-teal-deep/45 text-teal-deep hover:bg-[#E8F5F0] dark:border-teal-muted/45 dark:text-teal-muted dark:hover:bg-[#13251E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{billT.orTry7dNoCard}</span>
              </button>
            )}

            {isNativeMobile && (
              <button
                type="button"
                disabled={billingBusy}
                onClick={restorePurchases}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#454542] dark:text-graphite hover:bg-[#F2F0EB] dark:hover:bg-[#202024] inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{billT.restorePurchases}</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-center sm:justify-start gap-1.5 pt-1 text-[11px] text-[#6B6A64] dark:text-gray-soft">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted shrink-0" />
            <span>
              {isNativeMobile
                ? platform === 'ios'
                  ? billT.securityFooterIos
                  : billT.securityFooterAndroid
                : billT.securityFooterWeb}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
