import React from 'react';
import { Check, Copy, ExternalLink, Wallet } from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import { resolveIntlLocale } from '../../../lib/utils/format.ts';
import type {
  AffiliateCommissionRecord,
  AffiliateCommissionStatus,
  AffiliateCreatorSummary,
  AffiliateMonthlySummary,
  AffiliatePayoutMethod,
  AffiliatePortalResponse,
} from '../../../types/domain.ts';
import { AffiliateCharts } from '../AffiliateCharts.tsx';
import { formatCentsUsd, formatMonthLabel } from './affiliateFormat.ts';

interface AffiliatePartnerDashboardProps {
  portal: AffiliatePortalResponse;
  creator: AffiliateCreatorSummary;
  referralUrl: string;
  monthlyBreakdown: AffiliateMonthlySummary[];
  filteredMonthlyRows: AffiliateMonthlySummary[];
  filteredCommissions: AffiliateCommissionRecord[];
  selectedMonth: string;
  statusFilter: 'all' | AffiliateCommissionStatus;
  payoutMethod: AffiliatePayoutMethod;
  payoutDestination: string;
  payoutSaving: boolean;
  copiedKey: string | null;
  onSelectMonth: (month: string) => void;
  onSelectStatusFilter: (status: 'all' | AffiliateCommissionStatus) => void;
  onPayoutMethodChange: (method: AffiliatePayoutMethod) => void;
  onPayoutDestinationChange: (dest: string) => void;
  onSavePayoutPreference: (e: React.FormEvent) => void;
  onStartStripeConnect: () => void;
  onCopyText: (key: string, value: string) => void;
}

export const AffiliatePartnerDashboard: React.FC<AffiliatePartnerDashboardProps> = ({
  portal,
  creator,
  referralUrl,
  monthlyBreakdown,
  filteredMonthlyRows,
  filteredCommissions,
  selectedMonth,
  statusFilter,
  payoutMethod,
  payoutDestination,
  payoutSaving,
  copiedKey,
  onSelectMonth,
  onSelectStatusFilter,
  onPayoutMethodChange,
  onPayoutDestinationChange,
  onSavePayoutPreference,
  onStartStripeConnect,
  onCopyText,
}) => {
  const { language, t } = useAppPreferences();
  const partT = t.growthSettings.affiliates.partner;
  const intlLocale = resolveIntlLocale(language);

  const isStripeReady = creator.payoutMethod === 'stripe_connect' && creator.stripeConnectOnboarded;
  const isPaypalReady = creator.payoutMethod === 'paypal' && (creator.payoutDestination || '').trim().includes('@');
  const isManualReady = creator.payoutMethod === 'manual' && (creator.payoutDestination || '').trim().length >= 3;
  const isPayoutConfigured = isStripeReady || isPaypalReady || isManualReady;

  return (
    <div className="space-y-6 border-t border-[#E4E2DC] dark:border-[#27272A] pt-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[#161615] dark:text-ivory">{creator.creatorName}</div>
          <div className="mt-0.5 text-xs text-[#6B6A64] dark:text-gray-soft tabular-nums flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>
              {partT.codeLabel}{' '}
              <strong className="font-mono text-[#161615] dark:text-ivory">{creator.referralCode}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {formatCentsUsd(creator.commissionCents)} USD / {partT.perConversionSuffix}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                creator.status === 'active'
                  ? 'text-teal-deep dark:text-teal-muted font-medium'
                  : 'text-[#B45309] dark:text-[#FBBF24] font-medium'
              }
            >
              {creator.status === 'active'
                ? partT.statusActive
                : creator.status === 'paused'
                  ? partT.statusPaused
                  : partT.statusRevoked}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onCopyText('partner_code', creator.referralCode)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] text-xs font-semibold text-[#161615] dark:text-ivory inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {copiedKey === 'partner_code' ? (
              <Check className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>
              {copiedKey === 'partner_code' ? partT.codeCopied : partT.copyCode}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onCopyText('partner_link', referralUrl)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {copiedKey === 'partner_link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>
              {copiedKey === 'partner_link' ? partT.linkCopied : partT.copyRefLink}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {partT.peopleReferred}
          </div>
          <div className="mt-1 text-lg font-mono font-bold text-[#161615] dark:text-ivory tabular-nums">
            {portal.stats.totalReferrals}
          </div>
          {portal.stats.otherPaidSignups > 0 && (
            <div className="mt-0.5 text-[10px] text-[#6B6A64] dark:text-gray-soft tabular-nums">
              +{portal.stats.otherPaidSignups} {partT.onMonthlyPlanSuffix}
            </div>
          )}
        </div>
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {partT.peoplePaidAnnual}
          </div>
          <div className="mt-1 text-lg font-mono font-bold text-[#161615] dark:text-ivory tabular-nums">
            {portal.stats.uniquePayingUsers}
            {portal.stats.voidedRefundCount > 0 && (
              <span className="ml-1.5 text-[11px] font-normal text-[#B45309] dark:text-[#FBBF24]">
                ({portal.stats.voidedRefundCount} {partT.voidSuffix})
              </span>
            )}
          </div>
          <div className="mt-0.5 text-[10px] text-[#6B6A64] dark:text-gray-soft font-mono tabular-nums">
            {formatCentsUsd(portal.stats.grossRevenueCents)} {partT.grossBilledSuffix}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {partT.refundHoldLabel.replace('{days}', String(creator.refundHoldDays))}
          </div>
          <div className="mt-1 text-lg font-mono font-bold text-[#B45309] dark:text-[#FBBF24] tabular-nums">
            {formatCentsUsd(portal.stats.pendingHoldCents)}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {partT.readyPaidLabel}
          </div>
          <div className="mt-1 text-lg font-mono font-bold text-teal-deep dark:text-teal-muted tabular-nums">
            {formatCentsUsd(portal.stats.eligibleCents)} / {formatCentsUsd(portal.stats.paidCents)}
          </div>
        </div>
      </div>

      <form
        onSubmit={onSavePayoutPreference}
        className={`p-4 rounded-xl border space-y-3.5 ${
          isPayoutConfigured
            ? 'border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4]/60 dark:bg-[#141417]/70'
            : 'border-[#D97706]/60 bg-[#FFFBEB]/70 dark:border-[#F59E0B]/50 dark:bg-[#271C0B]/40'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <Wallet
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                isPayoutConfigured
                  ? 'text-teal-deep dark:text-teal-muted'
                  : 'text-[#B45309] dark:text-[#FBBF24]'
              }`}
            />
            <div>
              <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                {partT.payoutHeader}
              </div>
              <div
                className={`text-[11px] mt-0.5 ${
                  isPayoutConfigured
                    ? 'text-teal-deep dark:text-teal-muted font-medium'
                    : 'text-[#B45309] dark:text-[#FBBF24] font-medium'
                }`}
              >
                {isPayoutConfigured
                  ? creator.payoutMethod === 'stripe_connect'
                    ? partT.payoutStripeReady
                    : creator.payoutMethod === 'paypal'
                      ? partT.payoutPaypalReady.replace('{dest}', creator.payoutDestination || '')
                      : partT.payoutManualReady.replace('{dest}', creator.payoutDestination || '')
                  : partT.payoutActionRequired}
              </div>
            </div>
          </div>

          {portal.stripeConnectAvailable && (
            <button
              type="button"
              disabled={payoutSaving}
              onClick={onStartStripeConnect}
              className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border border-teal-deep text-teal-deep hover:bg-[#E8F5F0] dark:border-teal-muted dark:text-teal-muted dark:hover:bg-[#1A2D27] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>
                {creator.stripeConnectOnboarded ? partT.bankConnected : partT.connectBank}
              </span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              {
                id: 'paypal',
                title: partT.optPaypalTitle,
                desc: partT.optPaypalDesc,
              },
              {
                id: 'stripe_connect',
                title: partT.optStripeTitle,
                desc: partT.optStripeDesc,
              },
              {
                id: 'manual',
                title: partT.optManualTitle,
                desc: partT.optManualDesc,
              },
            ] as const
          ).map((opt) => {
            const selected = payoutMethod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPayoutMethodChange(opt.id)}
                className={`text-left p-2.5 rounded-xl border transition-colors min-h-[44px] ${
                  selected
                    ? 'border-teal-deep bg-[#E8F5F0]/60 dark:border-teal-muted dark:bg-[#132620]/70'
                    : 'border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#141417] hover:border-teal-deep/50 dark:hover:border-teal-muted/50'
                }`}
              >
                <div className="text-xs font-semibold text-[#161615] dark:text-ivory">{opt.title}</div>
                <div className="text-[10px] text-[#6B6A64] dark:text-gray-soft mt-0.5">{opt.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
          <label className="flex-1 block">
            <span className="text-[11px] font-medium text-[#6B6A64] dark:text-gray-soft">
              {payoutMethod === 'paypal'
                ? partT.destPaypalLabel
                : payoutMethod === 'stripe_connect'
                  ? partT.destStripeLabel
                  : partT.destManualLabel}
            </span>
            <input
              type={payoutMethod === 'paypal' ? 'email' : 'text'}
              required={payoutMethod !== 'stripe_connect'}
              maxLength={160}
              value={payoutDestination}
              onChange={(e) => onPayoutDestinationChange(e.target.value)}
              placeholder={
                payoutMethod === 'paypal'
                  ? 'you@paypal-email.com'
                  : payoutMethod === 'stripe_connect'
                    ? 'you@example.com'
                    : partT.destManualPlaceholder
              }
              className="mt-1 w-full min-h-[44px] px-3.5 py-2 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory"
            />
          </label>

          <button
            type="submit"
            disabled={payoutSaving}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {payoutSaving ? partT.saving : partT.saveMethodBtn}
          </button>
        </div>
      </form>

      <AffiliateCharts
        monthlyBreakdown={monthlyBreakdown}
        totalConversions={portal.stats.annualConversions}
        totalGeneratedCents={
          portal.stats.pendingHoldCents + portal.stats.eligibleCents + portal.stats.paidCents
        }
        voidedRefundCount={portal.stats.voidedRefundCount}
      />

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-[#161615] dark:text-ivory">
              {partT.trackerTitle}
            </h3>
            <p className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {partT.trackerSubtitle}
            </p>
          </div>

          {monthlyBreakdown.length > 0 && (
            <div className="flex items-center gap-2">
              <select
                aria-label={partT.filterMonthAria}
                value={selectedMonth}
                onChange={(e) => onSelectMonth(e.target.value)}
                className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-lg bg-white dark:bg-[#141417] text-[#161615] dark:text-ivory"
              >
                <option value="all">{partT.allMonths}</option>
                {monthlyBreakdown.map((m) => (
                  <option key={m.monthKey} value={m.monthKey}>
                    {formatMonthLabel(m.monthKey, intlLocale)} ({m.monthKey})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {monthlyBreakdown.length === 0 ? (
          <div className="p-5 rounded-xl border border-dashed border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4]/60 dark:bg-[#141417]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                {partT.noConversionsTitle}
              </div>
              <div className="text-xs text-[#6B6A64] dark:text-gray-soft break-all">
                {partT.noConversionsDesc.replace('{url}', referralUrl)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onCopyText('empty_cta_link', referralUrl)}
              className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {copiedKey === 'empty_cta_link' ? partT.copiedShort : partT.copyReferralLinkBtn}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#E4E2DC] dark:border-[#27272A] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] dark:bg-[#141417] text-[#6B6A64] dark:text-gray-soft border-b border-[#E4E2DC] dark:border-[#27272A]">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">{partT.colPayoutMonth}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colAnnuals}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colHold}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colReady}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colPaid}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colNetTotal}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colBatchStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                {filteredMonthlyRows.map((m) => {
                  const batchLabel =
                    m.batchStatus === 'paid'
                      ? partT.batchPaidOut
                      : m.batchStatus === 'ready'
                        ? partT.batchReady
                        : m.batchStatus === 'failed'
                          ? partT.batchRetryPending
                          : m.eligibleCents > 0
                            ? partT.batchPendingCut
                            : partT.batchInHold;
                  return (
                    <tr key={m.monthKey} className="hover:bg-[#F8F7F4]/60 dark:hover:bg-[#1A1A1F]">
                      <td className="px-3.5 py-2.5 font-mono tabular-nums font-medium">
                        {m.monthKey} · {formatMonthLabel(m.monthKey, intlLocale)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                        {m.annualConversions}
                        {m.voidedRefundCount > 0 && (
                          <span className="ml-1 text-[10px] text-[#DC2626] dark:text-[#FCA5A5]">
                            (-{m.voidedRefundCount})
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#B45309] dark:text-[#FBBF24]">
                        {formatCentsUsd(m.pendingHoldCents)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-teal-deep dark:text-teal-muted">
                        {formatCentsUsd(m.eligibleCents)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                        {formatCentsUsd(m.paidCents)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums">
                        {formatCentsUsd(m.totalEarnedCents)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-medium text-[#5C5B56] dark:text-[#A1A1AA]">
                        {batchLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {portal.commissions.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-[#161615] dark:text-ivory">
              {partT.ledgerTitle}
            </h3>
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F2F0EB] dark:bg-[#202024]">
              {(
                [
                  { id: 'all', label: partT.filterAll },
                  { id: 'pending_hold', label: partT.filterHold },
                  { id: 'eligible', label: partT.filterReady },
                  { id: 'paid', label: partT.filterPaid },
                  { id: 'voided_refunded', label: partT.filterVoided },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectStatusFilter(tab.id)}
                  className={`min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-white text-[#161615] dark:bg-[#141417] dark:text-ivory'
                      : 'text-[#6B6A64] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-ivory'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E4E2DC] dark:border-[#27272A] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] dark:bg-[#141417] text-[#6B6A64] dark:text-gray-soft border-b border-[#E4E2DC] dark:border-[#27272A]">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">{partT.colDate}</th>
                  <th className="px-3.5 py-2.5 font-medium">{partT.colProvider}</th>
                  <th className="px-3.5 py-2.5 font-medium">{partT.colCutMonth}</th>
                  <th className="px-3.5 py-2.5 font-medium">{partT.colStatus}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colCommission}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                {filteredCommissions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-3.5 py-4 text-center text-[#6B6A64] dark:text-gray-soft">
                      {partT.emptyFilterMsg}
                    </td>
                  </tr>
                ) : (
                  filteredCommissions.slice(0, 20).map((c) => {
                    const statusLabel =
                      c.status === 'voided_refunded'
                        ? partT.statusVoided
                        : c.status === 'paid'
                          ? partT.statusPaid
                          : c.status === 'eligible'
                            ? partT.statusReady
                            : partT.statusHoldUntil.replace(
                                '{date}',
                                new Date(c.holdUntil).toLocaleDateString(intlLocale)
                              );
                    return (
                      <tr key={c.id} className="hover:bg-[#F8F7F4]/60 dark:hover:bg-[#1A1A1F]">
                        <td className="px-3.5 py-2.5 tabular-nums">
                          {new Date(c.occurredAt).toLocaleDateString(intlLocale)}
                        </td>
                        <td className="px-3.5 py-2.5 uppercase font-mono text-[11px]">{c.provider}</td>
                        <td className="px-3.5 py-2.5 font-mono tabular-nums">{c.payoutMonth}</td>
                        <td
                          className={`px-3.5 py-2.5 font-medium ${
                            c.status === 'voided_refunded'
                              ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                              : c.status === 'paid' || c.status === 'eligible'
                                ? 'text-teal-deep dark:text-teal-muted'
                                : 'text-[#B45309] dark:text-[#FBBF24]'
                          }`}
                        >
                          {statusLabel}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono font-semibold text-right tabular-nums">
                          {c.status === 'voided_refunded' ? '$0.00' : formatCentsUsd(c.commissionCents)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {portal.payouts.length > 0 && (
        <div className="space-y-2.5">
          <div>
            <h3 className="text-xs font-semibold text-[#161615] dark:text-ivory">
              {partT.payoutsTitle}
            </h3>
            <p className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {partT.payoutsSubtitle}
            </p>
          </div>
          <div className="overflow-x-auto border border-[#E4E2DC] dark:border-[#27272A] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] dark:bg-[#141417] text-[#6B6A64] dark:text-gray-soft border-b border-[#E4E2DC] dark:border-[#27272A]">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">{partT.colMonth}</th>
                  <th className="px-3.5 py-2.5 font-medium">{partT.colMethodDest}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colSales}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colAmount}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{partT.colStatusRef}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                {portal.payouts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3.5 py-2.5 font-mono tabular-nums">{p.payoutMonth}</td>
                    <td className="px-3.5 py-2.5">
                      <span className="uppercase font-mono text-[11px]">{p.method}</span>
                      {p.payoutDestination && (
                        <span className="ml-1.5 text-[11px] text-[#6B6A64] dark:text-gray-soft">
                          · {p.payoutDestination}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">{p.commissionCount}</td>
                    <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums">
                      {formatCentsUsd(p.totalCents)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      {p.status === 'paid' ? (
                        <span className="text-teal-deep dark:text-teal-muted font-semibold tabular-nums">
                          {partT.statusPaid}
                          {p.externalTransferId ? ` · ${p.externalTransferId}` : ''}
                          {p.paidAt
                            ? ` (${new Date(p.paidAt).toLocaleDateString(intlLocale)})`
                            : ''}
                        </span>
                      ) : p.status === 'failed' ? (
                        <span className="text-[#DC2626] dark:text-[#FCA5A5] font-medium">
                          {partT.statusRetry}
                        </span>
                      ) : (
                        <span className="text-[#B45309] dark:text-[#FBBF24] font-medium">
                          {partT.statusScheduled}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
