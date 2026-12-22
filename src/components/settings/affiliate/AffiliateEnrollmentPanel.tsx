import React from 'react';
import { Crown } from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import type { AffiliatePayoutMethod } from '../../../types/domain.ts';

interface AffiliateEnrollmentPanelProps {
  preferredCode: string;
  enrollPayoutMethod: AffiliatePayoutMethod;
  enrollPayoutDestination: string;
  enrollBusy: boolean;
  showVipForm: boolean;
  vipCodeInput: string;
  redeemBusy: boolean;
  onPreferredCodeChange: (val: string) => void;
  onEnrollPayoutMethodChange: (method: AffiliatePayoutMethod) => void;
  onEnrollPayoutDestinationChange: (val: string) => void;
  onSubmitEnrollment: (e: React.FormEvent) => void;
  onToggleVipForm: () => void;
  onVipCodeInputChange: (val: string) => void;
  onSubmitRedeemVip: (e: React.FormEvent) => void;
}

export const AffiliateEnrollmentPanel: React.FC<AffiliateEnrollmentPanelProps> = ({
  preferredCode,
  enrollPayoutMethod,
  enrollPayoutDestination,
  enrollBusy,
  showVipForm,
  vipCodeInput,
  redeemBusy,
  onPreferredCodeChange,
  onEnrollPayoutMethodChange,
  onEnrollPayoutDestinationChange,
  onSubmitEnrollment,
  onToggleVipForm,
  onVipCodeInputChange,
  onSubmitRedeemVip,
}) => {
  const { t } = useAppPreferences();
  const enrollT = t.growthSettings.affiliates.enroll;

  return (
    <div className="space-y-6 border-t border-[#E4E2DC] dark:border-[#27272A] pt-5">
      <form onSubmit={onSubmitEnrollment} className="space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#161615] dark:text-ivory">
            {enrollT.title}
          </h3>
          <p className="text-xs text-[#6B6A64] dark:text-gray-soft max-w-2xl leading-relaxed">
            {enrollT.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block">
            <span className="text-[11px] font-medium text-[#6B6A64] dark:text-gray-soft">
              {enrollT.preferredCodeLabel}
            </span>
            <input
              type="text"
              maxLength={24}
              value={preferredCode}
              onChange={(e) => onPreferredCodeChange(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
              placeholder={enrollT.preferredCodePlaceholder}
              className="mt-1 w-full min-h-[44px] px-3.5 py-2 text-sm font-mono uppercase border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-medium text-[#6B6A64] dark:text-gray-soft">
              {enrollT.payoutMethodLabel}
            </span>
            <select
              value={enrollPayoutMethod}
              onChange={(e) => onEnrollPayoutMethodChange(e.target.value as AffiliatePayoutMethod)}
              className="mt-1 w-full min-h-[44px] px-3 py-2 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory"
            >
              <option value="paypal">{enrollT.paypalOption}</option>
              <option value="stripe_connect">{enrollT.stripeOption}</option>
              <option value="manual">{enrollT.manualOption}</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-medium text-[#6B6A64] dark:text-gray-soft">
              {enrollPayoutMethod === 'paypal'
                ? enrollT.paypalDestLabel
                : enrollPayoutMethod === 'stripe_connect'
                  ? enrollT.stripeDestLabel
                  : enrollT.manualDestLabel}
            </span>
            <input
              type={enrollPayoutMethod === 'paypal' ? 'email' : 'text'}
              maxLength={160}
              value={enrollPayoutDestination}
              onChange={(e) => onEnrollPayoutDestinationChange(e.target.value)}
              placeholder={
                enrollPayoutMethod === 'paypal'
                  ? 'paypal-email@example.com'
                  : enrollPayoutMethod === 'manual'
                    ? enrollT.manualDestPlaceholder
                    : 'you@example.com'
              }
              className="mt-1 w-full min-h-[44px] px-3.5 py-2 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-[#6B6A64] dark:text-gray-soft tabular-nums">
            {enrollT.cycleNote}
          </div>
          <button
            type="submit"
            disabled={enrollBusy}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {enrollBusy ? enrollT.generating : enrollT.generateBtn}
          </button>
        </div>
      </form>

      <div className="border-t border-[#E4E2DC] dark:border-[#27272A] pt-4 space-y-3">
        <button
          type="button"
          onClick={onToggleVipForm}
          className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 -mx-2 sm:mx-0 rounded-lg text-xs font-medium text-teal-deep dark:text-teal-muted hover:underline inline-flex items-center gap-1.5"
        >
          <Crown className="w-3.5 h-3.5" />
          <span>{enrollT.vipPrompt}</span>
        </button>

        {showVipForm && (
          <form onSubmit={onSubmitRedeemVip} className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <input
              type="text"
              value={vipCodeInput}
              onChange={(e) => onVipCodeInputChange(e.target.value.toUpperCase())}
              placeholder="VIP-CREATOR-XXXXXX"
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm font-mono uppercase border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory"
            />
            <button
              type="submit"
              disabled={redeemBusy || !vipCodeInput.trim()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {redeemBusy ? enrollT.redeemSaving : enrollT.redeemBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
