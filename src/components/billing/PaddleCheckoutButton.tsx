import React, { useEffect, useRef, useState } from 'react';
import { initializePaddle, type Paddle, type PaddleEventData } from '@paddle/paddle-js';
import { CreditCard, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import { safeExternalHttpUrl } from '../../lib/security/http.ts';

export interface PaddleCheckoutButtonProps {
  interval: 'monthly' | 'annual';
  displayPrice: string;
  disabled?: boolean;
  onBeforeCheckout?: () => boolean;
}

const paddleInstanceCache = new Map<string, Promise<Paddle | undefined>>();

export const PaddleCheckoutButton: React.FC<PaddleCheckoutButtonProps> = ({
  interval,
  displayPrice,
  disabled = false,
  onBeforeCheckout,
}) => {
  const { firebaseUser, data } = useAuth();
  const { t, resolvedTheme, language } = useAppPreferences();
  const {
    billingBusy,
    billingBusySource,
    startPaddleCheckout,
    verifyPaddleTransaction,
    setBillingErrorMsg,
  } = useBilling();

  const billT = t.monetizationLegal.billing;
  const isDark = resolvedTheme === 'dark';

  const paddleEnabled = Boolean(data?.billingCapabilities?.paddleCheckoutEnabled);
  const paddleMode = data?.billingCapabilities?.paddleMode ?? 'unconfigured';
  const clientToken = (
    data?.billingCapabilities?.paddleClientToken ||
    import.meta.env.VITE_PADDLE_CLIENT_TOKEN ||
    ''
  ).trim();

  const [openingOverlay, setOpeningOverlay] = useState(false);
  const activeIntervalRef = useRef<'monthly' | 'annual'>(interval);
  activeIntervalRef.current = interval;
  const verifyRef = useRef(verifyPaddleTransaction);
  verifyRef.current = verifyPaddleTransaction;

  useEffect(() => {
    if (!clientToken || paddleMode === 'unconfigured') return;
    const env = paddleMode === 'live' ? 'production' : 'sandbox';
    const cacheKey = `${env}:${clientToken}`;
    if (!paddleInstanceCache.has(cacheKey)) {
      const initPromise = initializePaddle({
        environment: env,
        token: clientToken,
        eventCallback: (event: PaddleEventData) => {
          if (event.name === 'checkout.completed') {
            const txId = event.data?.transaction_id;
            setOpeningOverlay(false);
            if (txId) {
              void verifyRef.current(txId, activeIntervalRef.current);
            }
          } else if (event.name === 'checkout.closed' || event.name === 'checkout.error') {
            setOpeningOverlay(false);
          }
        },
      });
      paddleInstanceCache.set(cacheKey, initPromise);
    }
  }, [clientToken, paddleMode]);

  const isLoading = billingBusySource === 'paddle' || openingOverlay;
  const isDisabled = disabled || billingBusy || openingOverlay;

  const handleCheckout = async () => {
    if (onBeforeCheckout && !onBeforeCheckout()) {
      return;
    }
    setOpeningOverlay(true);
    try {
      const tx = await startPaddleCheckout(interval);
      if (!tx) {
        setOpeningOverlay(false);
        return;
      }

      if (clientToken && paddleMode !== 'unconfigured') {
        const env = paddleMode === 'live' ? 'production' : 'sandbox';
        const cacheKey = `${env}:${clientToken}`;
        const paddle = await paddleInstanceCache.get(cacheKey);
        if (paddle) {
          const customerEmail = firebaseUser?.email || data?.user?.email || undefined;
          const successUrl = `${window.location.origin}/?billing=paddle_success&interval=${interval}&transaction_id=${encodeURIComponent(
            tx.transactionId
          )}`;
          paddle.Checkout.open({
            transactionId: tx.transactionId,
            ...(customerEmail ? { customer: { email: customerEmail } } : {}),
            settings: {
              displayMode: 'overlay',
              theme: isDark ? 'dark' : 'light',
              locale: language,
              successUrl,
              allowLogout: false,
            },
          });
          setOpeningOverlay(false);
          return;
        }
      }

      const safeUrl = safeExternalHttpUrl(tx.checkoutUrl || '');
      if (safeUrl) {
        window.location.href = safeUrl;
        return;
      }

      setBillingErrorMsg(billT.paddleCheckoutError);
      setOpeningOverlay(false);
    } catch (err: any) {
      setBillingErrorMsg(err?.message || billT.paddleCheckoutError);
      setOpeningOverlay(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleCheckout}
        aria-busy={isLoading}
        className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          <CreditCard className="w-4 h-4 shrink-0" />
        )}
        <span className="tabular-nums truncate">
          {isLoading
            ? billT.paddleConnecting
            : billT.payWithPaddle.replace('{price}', displayPrice)}
        </span>
      </button>
      <p className="text-[11px] text-center text-[#6B6A64] dark:text-gray-soft tabular-nums">
        {paddleEnabled && clientToken
          ? paddleMode === 'sandbox'
            ? billT.paddleSandboxHint
            : billT.paddleLiveHint
          : billT.paddleMissingTokenHint}
      </p>
    </div>
  );
};

export default PaddleCheckoutButton;
