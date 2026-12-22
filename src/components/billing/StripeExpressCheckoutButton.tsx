import React, { useMemo, useState } from 'react';
import { loadStripe, type Stripe, type StripeExpressCheckoutElementReadyEvent, type StripeExpressCheckoutElementConfirmEvent } from '@stripe/stripe-js';
import { Elements, ExpressCheckoutElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { Smartphone } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { KAIROS_PRICING } from '../../lib/billing/plans.ts';

interface StripeExpressCheckoutButtonProps {
  interval: 'annual' | 'monthly';
  disabled?: boolean;
}

const stripePromiseCache = new Map<string, Promise<Stripe | null>>();

function getCachedStripePromise(publishableKey: string): Promise<Stripe | null> {
  const existing = stripePromiseCache.get(publishableKey);
  if (existing) return existing;
  const created = loadStripe(publishableKey);
  stripePromiseCache.set(publishableKey, created);
  return created;
}

interface ExpressCheckoutInnerProps {
  interval: 'annual' | 'monthly';
  isDark: boolean;
  disabled?: boolean;
}

const ExpressCheckoutInner: React.FC<ExpressCheckoutInnerProps> = ({
  interval,
  isDark,
  disabled = false,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { t } = useAppPreferences();
  const { billingBusy, verifyStripeSubscription } = useBilling();
  const billT = t.monetizationLegal.billing;
  const [readyEventReceived, setReadyEventReceived] = useState(false);
  const [hasAvailableWallet, setHasAvailableWallet] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleReady = (event: StripeExpressCheckoutElementReadyEvent) => {
    setReadyEventReceived(true);
    const methods = event.availablePaymentMethods;
    const anyAvailable = Boolean(
      methods &&
        (methods.applePay ||
          methods.googlePay ||
          methods.link ||
          methods.amazonPay ||
          methods.paypal ||
          methods.klarna)
    );
    setHasAvailableWallet(anyAvailable);
  };

  const handleConfirm = async (event: StripeExpressCheckoutElementConfirmEvent) => {
    if (disabled || !stripe || !elements || billingBusy || submitting) {
      event.paymentFailed({
        reason: 'fail',
        message: disabled ? billT.expressAcceptTermsFirst : undefined,
      });
      return;
    }

    setLocalError(null);
    setSubmitting(true);

    try {
      const { error: submitError } = await elements.submit();
      if (submitError) {
        const msg = submitError.message || billT.expressValidateError;
        event.paymentFailed({ reason: 'fail', message: msg });
        setLocalError(msg);
        return;
      }

      const intentData = await apiRequest<{
        subscriptionId: string;
        clientSecret: string;
        intentType: 'payment' | 'setup';
      }>('/api/billing/stripe/express-subscription', {
        method: 'POST',
        body: JSON.stringify({ interval }),
      });

      const returnUrl = `${window.location.origin}/?billing=express_success&subscription_id=${encodeURIComponent(
        intentData.subscriptionId
      )}`;

      const confirmResult =
        intentData.intentType === 'setup'
          ? await stripe.confirmSetup({
              elements,
              clientSecret: intentData.clientSecret,
              confirmParams: { return_url: returnUrl },
              redirect: 'if_required',
            })
          : await stripe.confirmPayment({
              elements,
              clientSecret: intentData.clientSecret,
              confirmParams: { return_url: returnUrl },
              redirect: 'if_required',
            });

      if (confirmResult.error) {
        const msg = confirmResult.error.message || billT.expressConfirmError;
        event.paymentFailed({ reason: 'fail', message: msg });
        setLocalError(msg);
        return;
      }

      await verifyStripeSubscription(intentData.subscriptionId);
    } catch (err: any) {
      const msg = err?.message || billT.expressProcessError;
      event.paymentFailed({ reason: 'fail', message: msg });
      setLocalError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={readyEventReceived && !hasAvailableWallet ? 'hidden' : 'space-y-2.5'}>
      {!readyEventReceived && (
        <div
          className="min-h-[48px] w-full rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] animate-pulse"
          aria-hidden="true"
        />
      )}

      <div className={readyEventReceived && hasAvailableWallet ? `space-y-2 ${disabled ? 'opacity-50 pointer-events-none select-none' : ''}` : 'sr-only'}>
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
            <span>{billT.expressOneTap}</span>
          </span>
          <span className="text-[10px] text-[#6B6A64] dark:text-gray-soft">
            Apple Pay · Google Pay · Link
          </span>
        </div>

        <ExpressCheckoutElement
          onReady={handleReady}
          onConfirm={handleConfirm}
          onLoadError={(e) => {
            setReadyEventReceived(true);
            setHasAvailableWallet(false);
            setLocalError(e.error?.message || billT.expressLoadError);
          }}
          options={{
            buttonHeight: 48,
            business: { name: 'Kairos Performance' },
            buttonTheme: {
              applePay: isDark ? 'white' : 'black',
              googlePay: isDark ? 'white' : 'black',
            },
            buttonType: {
              applePay: 'subscribe',
              googlePay: 'subscribe',
            },
            layout: {
              maxColumns: 2,
              maxRows: 2,
              overflow: 'auto',
            },
            paymentMethods: {
              applePay: 'auto',
              googlePay: 'auto',
              link: 'auto',
            },
          }}
        />
      </div>

      {localError && (
        <div className="px-3.5 py-2.5 rounded-xl border border-[#DC2626]/40 bg-red-50 text-[#B91C1C] dark:border-[#EF4444]/40 dark:bg-[#2A1515] dark:text-[#FCA5A5] text-xs">
          {localError}
        </div>
      )}

      {readyEventReceived && hasAvailableWallet && (
        <div className="flex items-center gap-3 pt-0.5 text-[11px] text-[#6B6A64] dark:text-gray-soft">
          <div className="h-px flex-1 bg-[#E4E2DC] dark:bg-[#27272A]" />
          <span className="whitespace-nowrap">{billT.expressOrCard}</span>
          <div className="h-px flex-1 bg-[#E4E2DC] dark:bg-[#27272A]" />
        </div>
      )}
    </div>
  );
};

export const StripeExpressCheckoutButton: React.FC<StripeExpressCheckoutButtonProps> = ({
  interval,
  disabled = false,
}) => {
  const { data } = useAuth();
  const { t, resolvedTheme } = useAppPreferences();
  const billT = t.monetizationLegal.billing;
  const isDark = resolvedTheme === 'dark';

  const stripeConfigured = Boolean(data?.billingCapabilities?.stripeCheckoutEnabled);
  const rawPk = (
    data?.billingCapabilities?.stripePublishableKey ||
    import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
    ''
  ).trim();
  const publishableKey = rawPk.startsWith('pk_') ? rawPk : '';

  const stripePromise = useMemo(
    () => (publishableKey ? getCachedStripePromise(publishableKey) : null),
    [publishableKey]
  );

  if (!stripeConfigured) {
    return null;
  }

  if (!publishableKey || !stripePromise) {
    return (
      <div className="px-3.5 py-2.5 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417] text-[11px] text-[#5C5B56] dark:text-[#A1A1AA] flex items-start gap-2">
        <Smartphone className="w-3.5 h-3.5 shrink-0 mt-0.5 text-teal-deep dark:text-teal-muted" />
        <span>{billT.expressMissingPk}</span>
      </div>
    );
  }

  const amountCents =
    interval === 'annual'
      ? KAIROS_PRICING.annual.amountCents
      : KAIROS_PRICING.monthly.amountCents;

  return (
    <Elements
      key={`${publishableKey}-${interval}-${isDark ? 'dark' : 'light'}`}
      stripe={stripePromise}
      options={{
        mode: 'subscription',
        amount: amountCents,
        currency: 'usd',
        appearance: {
          theme: isDark ? 'night' : 'stripe',
          variables: {
            borderRadius: '12px',
            colorPrimary: isDark ? '#2CC295' : '#0D7A5F',
          },
        },
      }}
    >
      <ExpressCheckoutInner interval={interval} isDark={isDark} disabled={disabled} />
    </Elements>
  );
};
