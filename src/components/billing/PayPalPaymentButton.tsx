import React from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';

export interface PayPalPaymentButtonProps {
  interval: 'monthly' | 'annual';
  displayPrice: string;
  disabled?: boolean;
  className?: string;
  onSubscribe?: (interval: 'monthly' | 'annual') => Promise<void>;
}

export const PayPalPaymentButton: React.FC<PayPalPaymentButtonProps> = ({
  interval,
  displayPrice,
  disabled = false,
  className = '',
  onSubscribe,
}) => {
  const { data } = useAuth();
  const { t } = useAppPreferences();
  const { billingBusy, billingBusySource, startPayPalCheckout } = useBilling();
  const billT = t.monetizationLegal.billing;

  const paypalEnabled = Boolean(data?.billingCapabilities?.paypalCheckoutEnabled);
  const paypalMode = data?.billingCapabilities?.paypalMode ?? 'unconfigured';
  const isLoading = billingBusySource === 'paypal';
  const isDisabled = disabled || billingBusy;

  const handleClick = async () => {
    if (onSubscribe) {
      await onSubscribe(interval);
      return;
    }
    await startPayPalCheckout(interval);
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleClick}
        aria-busy={isLoading}
        className={`w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0070BA] text-white hover:bg-[#005EA6] dark:bg-[#0070BA] dark:hover:bg-[#005EA6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0070BA] text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap ${className}`}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          <span className="font-display font-extrabold tracking-tight shrink-0">PayPal</span>
        )}
        <span className="tabular-nums truncate">
          {isLoading
            ? billT.paypalConnecting
            : billT.payWithPaypal.replace('{price}', displayPrice)}
        </span>
      </button>
      <p className="text-[11px] text-center text-[#6B6A64] dark:text-gray-soft tabular-nums">
        {paypalEnabled
          ? paypalMode === 'sandbox'
            ? billT.paypalSandboxHint
            : billT.paypalLiveHint
          : billT.paypalMissingSecretsHint}
      </p>
    </div>
  );
};

export default PayPalPaymentButton;
