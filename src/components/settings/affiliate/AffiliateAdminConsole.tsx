import React from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Pause,
  Play,
  Send,
  ShieldAlert,
  Unlock,
  UserPlus,
} from 'lucide-react';
import { useAppPreferences } from '../../../contexts/AppPreferencesContext.tsx';
import { resolveIntlLocale } from '../../../lib/utils/format.ts';
import type {
  AdminAffiliatesResponse,
  AffiliateCreatorSummary,
  AffiliateMonthlySummary,
} from '../../../types/domain.ts';
import { AffiliateCharts } from '../AffiliateCharts.tsx';
import { formatCentsUsd } from './affiliateFormat.ts';

interface AffiliateAdminConsoleProps {
  origin: string;
  adminData: AdminAffiliatesResponse;
  adminMonthlyBreakdown: AffiliateMonthlySummary[];
  adminBusy: boolean;
  includeHeldOnRun: boolean;
  newCreatorName: string;
  newCreatorEmail: string;
  newReferralCode: string;
  newHoldDays: number;
  createStripePromo: boolean;
  lastCreatedCreator: AffiliateCreatorSummary | null;
  transferRefByBatch: Record<number, string>;
  copiedKey: string | null;
  onToggleIncludeHeld: (checked: boolean) => void;
  onDownloadPayoutsCsv: () => void;
  onRunMonthlyPayouts: (options?: { creatorId?: number; includeHeld?: boolean }) => void;
  onNewCreatorNameChange: (val: string) => void;
  onNewCreatorEmailChange: (val: string) => void;
  onNewReferralCodeChange: (val: string) => void;
  onNewHoldDaysChange: (val: number) => void;
  onCreateStripePromoChange: (checked: boolean) => void;
  onCreateCreator: (e: React.FormEvent) => void;
  onToggleCreatorStatus: (creatorRow: AffiliateCreatorSummary, nextStatus: 'active' | 'paused' | 'revoked') => void;
  onReleaseCommissionHold: (commissionId: number) => void;
  onSendBatchViaPayPal: (batchId: number) => void;
  onSendBatchViaStripe: (batchId: number) => void;
  onTransferRefChange: (batchId: number, val: string) => void;
  onMarkBatchPaid: (batchId: number) => void;
  onCopyText: (key: string, value: string) => void;
}

export const AffiliateAdminConsole: React.FC<AffiliateAdminConsoleProps> = ({
  origin,
  adminData,
  adminMonthlyBreakdown,
  adminBusy,
  includeHeldOnRun,
  newCreatorName,
  newCreatorEmail,
  newReferralCode,
  newHoldDays,
  createStripePromo,
  lastCreatedCreator,
  transferRefByBatch,
  copiedKey,
  onToggleIncludeHeld,
  onDownloadPayoutsCsv,
  onRunMonthlyPayouts,
  onNewCreatorNameChange,
  onNewCreatorEmailChange,
  onNewReferralCodeChange,
  onNewHoldDaysChange,
  onCreateStripePromoChange,
  onCreateCreator,
  onToggleCreatorStatus,
  onReleaseCommissionHold,
  onSendBatchViaPayPal,
  onSendBatchViaStripe,
  onTransferRefChange,
  onMarkBatchPaid,
  onCopyText,
}) => {
  const { language, t } = useAppPreferences();
  const affT = t.growthSettings.affiliates;
  const admT = affT.admin;
  const intlLocale = resolveIntlLocale(language);

  return (
    <div className="space-y-5 border-t border-[#E4E2DC] dark:border-[#27272A] pt-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-[#161615] dark:text-ivory">
            {admT.title}
          </h3>
          <p className="text-xs text-[#6B6A64] dark:text-gray-soft">
            {admT.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 text-xs text-[#5C5B56] dark:text-[#A1A1AA] cursor-pointer">
            <input
              type="checkbox"
              checked={includeHeldOnRun}
              onChange={(e) => onToggleIncludeHeld(e.target.checked)}
              className="rounded border-[#E4E2DC] dark:border-[#27272A]"
            />
            <span>{admT.includeHeldLabel}</span>
          </label>
          <button
            type="button"
            disabled={adminBusy}
            onClick={onDownloadPayoutsCsv}
            className="min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#18181B] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{admT.exportCsvBtn}</span>
          </button>
          <button
            type="button"
            disabled={adminBusy}
            onClick={() => onRunMonthlyPayouts()}
            className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold whitespace-nowrap disabled:opacity-50"
          >
            {admT.createBatchBtn.replace('{month}', adminData.currentMonthKey)}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {admT.peopleReferred}
          </div>
          <div className="mt-1 text-lg font-mono font-bold text-[#161615] dark:text-ivory tabular-nums">
            {adminData.summary.totalReferrals}
          </div>
          <div className="mt-0.5 text-[10px] text-[#6B6A64] dark:text-gray-soft tabular-nums">
            {adminData.summary.activeCreators} {admT.activeAffiliatesSuffix}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {admT.peoplePaidAnnual}
          </div>
          <div className="mt-1 text-lg font-mono font-bold text-[#161615] dark:text-ivory tabular-nums">
            {adminData.summary.uniquePayingUsers}
          </div>
          <div className="mt-0.5 text-[10px] font-mono text-teal-deep dark:text-teal-muted tabular-nums">
            {formatCentsUsd(adminData.summary.grossRevenueCents)} {admT.grossRevenueSuffix}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {admT.owedAffiliates}
          </div>
          <div className="mt-1 text-lg font-mono font-bold text-teal-deep dark:text-teal-muted tabular-nums">
            {formatCentsUsd(adminData.summary.eligibleForPayoutCents)}
          </div>
          <div className="mt-0.5 text-[10px] font-mono text-[#B45309] dark:text-[#FBBF24] tabular-nums">
            {formatCentsUsd(adminData.summary.pendingHoldCents)} {admT.inHoldSuffix}
          </div>
        </div>
        <div className="p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417]">
          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {admT.paidAffiliates}
          </div>
          <div className="mt-1 text-lg font-mono font-bold tabular-nums text-[#161615] dark:text-ivory">
            {formatCentsUsd(adminData.summary.paidTotalCents)}
          </div>
          <div className="mt-0.5 text-[10px] tabular-nums text-[#6B6A64] dark:text-gray-soft">
            {adminData.summary.voidedRefundCount} {admT.refundedVoidedSuffix}
          </div>
        </div>
      </div>

      <AffiliateCharts
        monthlyBreakdown={adminMonthlyBreakdown}
        totalConversions={adminData.creators.reduce((sum, cr) => sum + cr.annualConversions, 0)}
        totalGeneratedCents={
          adminData.summary.pendingHoldCents +
          adminData.summary.eligibleForPayoutCents +
          adminData.summary.paidTotalCents
        }
        voidedRefundCount={adminData.summary.voidedRefundCount}
        title={affT.charts.adminTitle}
      />

      <form onSubmit={onCreateCreator} className="p-4 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#161615] dark:text-ivory">
          <UserPlus className="w-4 h-4 text-teal-deep dark:text-teal-muted" />
          <span>{admT.inviteTitle}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input
            type="text"
            required
            value={newCreatorName}
            onChange={(e) => onNewCreatorNameChange(e.target.value)}
            placeholder={admT.creatorNamePlaceholder}
            className="min-h-[44px] px-3 py-2 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417]"
          />
          <input
            type="email"
            value={newCreatorEmail}
            onChange={(e) => onNewCreatorEmailChange(e.target.value)}
            placeholder={admT.creatorEmailPlaceholder}
            className="min-h-[44px] px-3 py-2 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417]"
          />
          <input
            type="text"
            value={newReferralCode}
            onChange={(e) => onNewReferralCodeChange(e.target.value.toUpperCase())}
            placeholder={admT.publicCodePlaceholder}
            className="min-h-[44px] px-3 py-2 text-xs font-mono uppercase border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417]"
          />
          <select
            value={newHoldDays}
            onChange={(e) => onNewHoldDaysChange(Number(e.target.value))}
            className="min-h-[44px] px-3 py-2 text-xs border border-[#E4E2DC] dark:border-[#27272A] rounded-xl bg-white dark:bg-[#141417]"
          >
            <option value={30}>{admT.hold30Option}</option>
            <option value={14}>{admT.hold14Option}</option>
            <option value={0}>{admT.hold0Option}</option>
          </select>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
          <label className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-2 text-xs text-[#5C5B56] dark:text-[#A1A1AA]">
            <input
              type="checkbox"
              checked={createStripePromo}
              onChange={(e) => onCreateStripePromoChange(e.target.checked)}
              disabled={!adminData.stripeConnectReady}
              className="rounded border-[#E4E2DC]"
            />
            <span>{admT.syncStripePromo}</span>
          </label>
          <button
            type="submit"
            disabled={adminBusy || !newCreatorName.trim()}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#161615] text-white hover:bg-[#2C2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {admT.generateVipRefBtn}
          </button>
        </div>
      </form>

      {lastCreatedCreator && (
        <div className="p-4 rounded-xl border border-teal-deep/40 bg-[#E8F5F0]/50 dark:border-teal-muted/40 dark:bg-[#132620]/60 space-y-2 text-xs">
          <div className="font-semibold text-[#161615] dark:text-ivory">
            {admT.readyToSendPrefix.replace('{name}', lastCreatedCreator.creatorName)}
          </div>
          {lastCreatedCreator.compCode && (
            <div className="flex flex-wrap items-center gap-3">
              <span>
                {admT.singleUseVipLabel}{' '}
                <strong className="font-mono">{lastCreatedCreator.compCode}</strong>
              </span>
              <button
                type="button"
                onClick={() => onCopyText('last_vip', lastCreatedCreator.compCode)}
                className="min-h-[44px] sm:min-h-0 px-3 sm:px-2.5 py-1 rounded border border-teal-deep/40 dark:border-teal-muted/40 font-medium inline-flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                <span>{copiedKey === 'last_vip' ? admT.copied : admT.copyVip}</span>
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {admT.publicLinkLabel}{' '}
              <strong className="font-mono">{`${origin}/?ref=${lastCreatedCreator.referralCode}`}</strong>
            </span>
            <button
              type="button"
              onClick={() => onCopyText('last_ref', `${origin}/?ref=${lastCreatedCreator.referralCode}`)}
              className="min-h-[44px] sm:min-h-0 px-3 sm:px-2.5 py-1 rounded border border-teal-deep/40 dark:border-teal-muted/40 font-medium inline-flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedKey === 'last_ref' ? admT.copied : admT.copyLink}</span>
            </button>
          </div>
        </div>
      )}

      {adminData.creators.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
            {admT.partnersSectionTitle}
          </div>
          <div className="overflow-x-auto border border-[#E4E2DC] dark:border-[#27272A] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] dark:bg-[#141417] text-[#6B6A64] dark:text-gray-soft border-b border-[#E4E2DC] dark:border-[#27272A]">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colPartner}</th>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colPublicCode}</th>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colTierVip}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">
                    {admT.colSignupsPaid}
                  </th>
                  <th className="px-3.5 py-2.5 font-medium text-right">
                    {admT.colHoldReadyPaid}
                  </th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{admT.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                {adminData.creators.map((c) => (
                  <tr key={c.id}>
                    <td className="px-3.5 py-2.5">
                      <div className="font-semibold text-[#161615] dark:text-ivory">{c.creatorName}</div>
                      <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                        {c.payoutMethod === 'stripe_connect' ? (
                          c.stripeConnectOnboarded ? (
                            <span className="text-teal-deep dark:text-teal-muted">{admT.stripeVerified}</span>
                          ) : (
                            <span className="text-[#B45309] dark:text-[#FBBF24]">
                              {admT.stripeIncomplete}
                            </span>
                          )
                        ) : c.payoutDestination ? (
                          <span>
                            {c.payoutMethod.toUpperCase()} · {c.payoutDestination}
                          </span>
                        ) : (
                          <span className="text-[#B45309] dark:text-[#FBBF24]">
                            {admT.missingPayoutDetails}
                          </span>
                        )}
                        {' · '}
                        {c.status}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono font-semibold">
                      <button
                        type="button"
                        onClick={() => onCopyText(`ref_${c.id}`, `${origin}/?ref=${c.referralCode}`)}
                        className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 hover:text-teal-deep dark:hover:text-teal-muted"
                      >
                        <span>{c.referralCode}</span>
                        {copiedKey === `ref_${c.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3 opacity-60" />}
                      </button>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[11px]">
                      {c.compCode ? (
                        <button
                          type="button"
                          onClick={() => onCopyText(`vip_${c.id}`, c.compCode)}
                          className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 hover:text-teal-deep dark:hover:text-teal-muted"
                        >
                          <span>{c.compCode}</span>
                          {copiedKey === `vip_${c.id}` ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3 opacity-60" />
                          )}
                        </button>
                      ) : (
                        <span className="font-sans text-[#6B6A64] dark:text-gray-soft">
                          {admT.selfEnrolled}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                      <div className="font-semibold text-[#161615] dark:text-ivory">
                        {c.payingUsersCount} {admT.ofWord} {c.totalReferrals}
                      </div>
                      <div className="text-[10px] text-[#6B6A64] dark:text-gray-soft">
                        {formatCentsUsd(c.grossRevenueCents)} {admT.grossSuffix}
                        {c.voidedRefundCount > 0 && (
                          <span className="ml-1 text-[#DC2626] dark:text-[#FCA5A5]">
                            (-{c.voidedRefundCount})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-mono tabular-nums">
                      <div className="text-[#B45309] dark:text-[#FBBF24]">{formatCentsUsd(c.pendingHoldCents)}</div>
                      <div className="text-teal-deep dark:text-teal-muted font-semibold">
                        {formatCentsUsd(c.eligibleCents)} / {formatCentsUsd(c.paidCents)}
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {c.status === 'active' && (c.eligibleCents > 0 || c.pendingHoldCents > 0) && (
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() =>
                              onRunMonthlyPayouts({
                                creatorId: c.id,
                                includeHeld: c.eligibleCents === 0 && c.pendingHoldCents > 0,
                              })
                            }
                            className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
                          >
                            <Send className="w-3 h-3" />
                            <span>{admT.payNowBtn}</span>
                          </button>
                        )}
                        {c.status === 'active' ? (
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() => onToggleCreatorStatus(c, 'paused')}
                            className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-[11px] inline-flex items-center gap-1"
                          >
                            <Pause className="w-3 h-3" />
                            <span>{admT.pauseBtn}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() => onToggleCreatorStatus(c, 'active')}
                            className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-teal-deep/50 text-teal-deep dark:border-teal-muted/50 dark:text-teal-muted text-[11px] inline-flex items-center gap-1"
                          >
                            <Play className="w-3 h-3" />
                            <span>{admT.activateBtn}</span>
                          </button>
                        )}
                        {c.status !== 'revoked' && (
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() => onToggleCreatorStatus(c, 'revoked')}
                            className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded-lg border border-[#DC2626]/40 text-[#DC2626] dark:text-[#FCA5A5] text-[11px] inline-flex items-center gap-1"
                          >
                            <ShieldAlert className="w-3 h-3" />
                            <span>{admT.revokeBtn}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div>
          <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
            {admT.conversionsTitle}
          </div>
          <p className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
            {admT.conversionsSubtitle}
          </p>
        </div>

        {adminData.recentCommissions.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4]/60 dark:bg-[#141417]/60 text-xs text-[#6B6A64] dark:text-gray-soft">
            {admT.emptyConversionsDesc}
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#E4E2DC] dark:border-[#27272A] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] dark:bg-[#141417] text-[#6B6A64] dark:text-gray-soft border-b border-[#E4E2DC] dark:border-[#27272A]">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colDatePaid}</th>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colCustomer}</th>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colPaidPlan}</th>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colAffiliate}</th>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colStatus}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{admT.colCommission}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{admT.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                {adminData.recentCommissions.map((rc) => {
                  const statusText =
                    rc.status === 'voided_refunded'
                      ? admT.statusVoidedShort
                      : rc.status === 'paid'
                        ? admT.statusPaidShort
                        : rc.status === 'eligible'
                          ? admT.statusReadyShort
                          : admT.statusHoldUntilShort.replace(
                              '{date}',
                              new Date(rc.holdUntil).toLocaleDateString(intlLocale)
                            );
                  return (
                    <tr key={rc.id}>
                      <td className="px-3.5 py-2.5 tabular-nums whitespace-nowrap">
                        {new Date(rc.occurredAt).toLocaleDateString(intlLocale)}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-medium text-[#161615] dark:text-ivory">
                          {rc.referredUserName || (rc.referredUserId ? `User #${rc.referredUserId}` : 'Customer')}
                        </div>
                        {rc.referredUserEmail && (
                          <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                            {rc.referredUserEmail}
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-[#161615] dark:text-ivory">
                          {formatCentsUsd(rc.grossAmountCents)}
                        </span>
                        <span className="ml-1.5 text-[10px] uppercase text-[#6B6A64] dark:text-gray-soft">
                          · {rc.provider}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-mono font-semibold text-[#161615] dark:text-ivory">
                          {rc.referralCode}
                        </div>
                        <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">{rc.creatorName}</div>
                      </td>
                      <td
                        className={`px-3.5 py-2.5 font-medium whitespace-nowrap ${
                          rc.status === 'voided_refunded'
                            ? 'text-[#DC2626] dark:text-[#FCA5A5]'
                            : rc.status === 'paid' || rc.status === 'eligible'
                              ? 'text-teal-deep dark:text-teal-muted'
                              : 'text-[#B45309] dark:text-[#FBBF24]'
                        }`}
                      >
                        {statusText}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-semibold tabular-nums">
                        {rc.status === 'voided_refunded' ? '$0.00' : formatCentsUsd(rc.commissionCents)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right">
                        {rc.status === 'pending_hold' ? (
                          <button
                            type="button"
                            disabled={adminBusy}
                            onClick={() => onReleaseCommissionHold(rc.id)}
                            className="min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-lg border border-[#B45309]/40 text-[#B45309] hover:bg-[#FEF3C7]/40 dark:border-[#FBBF24]/40 dark:text-[#FBBF24] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
                          >
                            <Unlock className="w-3 h-3" />
                            <span>{admT.releaseHoldBtn}</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#6B6A64] dark:text-gray-soft">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {adminData.payoutBatches.length > 0 && (
        <div className="space-y-3">
          <div>
            <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
              {admT.batchesTitle}
            </div>
            <p className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {admT.batchesSubtitle}
            </p>
          </div>
          <div className="overflow-x-auto border border-[#E4E2DC] dark:border-[#27272A] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F4] dark:bg-[#141417] text-[#6B6A64] dark:text-gray-soft border-b border-[#E4E2DC] dark:border-[#27272A]">
                <tr>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colMonth}</th>
                  <th className="px-3.5 py-2.5 font-medium">{admT.colPartnerDest}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{admT.colSales}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{admT.colTotalUsd}</th>
                  <th className="px-3.5 py-2.5 font-medium text-right">{admT.colPayAffiliate}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                {adminData.payoutBatches.map((b) => {
                  const creatorMatch = adminData.creators.find((cr) => cr.id === b.creatorId);
                  const recipient = (b.payoutDestination || creatorMatch?.payoutDestination || creatorMatch?.email || '').trim();
                  const amountPlain = (b.totalCents / 100).toFixed(2);
                  const paypalTransferUrl =
                    adminData.paypalMode === 'sandbox'
                      ? 'https://www.sandbox.paypal.com/myaccount/transfer/homepage'
                      : 'https://www.paypal.com/myaccount/transfer/homepage';

                  return (
                    <tr key={b.id}>
                      <td className="px-3.5 py-3 font-mono tabular-nums align-top">
                        <div>{b.payoutMonth}</div>
                        <div className="text-[10px] text-[#6B6A64] dark:text-gray-soft uppercase">{b.method}</div>
                      </td>
                      <td className="px-3.5 py-3 align-top">
                        <div className="font-semibold text-[#161615] dark:text-ivory">
                          {b.creatorName || creatorMatch?.creatorName || `#${b.creatorId}`}
                        </div>
                        {recipient ? (
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#6B6A64] dark:text-gray-soft">
                            <span className="font-mono">{recipient}</span>
                            <button
                              type="button"
                              onClick={() => onCopyText(`batch_email_${b.id}`, recipient)}
                              className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center text-[10px] underline hover:text-[#161615] dark:hover:text-ivory"
                            >
                              {copiedKey === `batch_email_${b.id}` ? admT.copied : admT.copyEmail}
                            </button>
                          </div>
                        ) : (
                          <div className="text-[11px] text-[#B45309] dark:text-[#FBBF24]">
                            {admT.noPayoutDest}
                          </div>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-right font-mono tabular-nums align-top">
                        {b.commissionCount}
                      </td>
                      <td className="px-3.5 py-3 text-right font-mono font-semibold tabular-nums align-top">
                        <div>{formatCentsUsd(b.totalCents)}</div>
                        {b.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => onCopyText(`batch_amt_${b.id}`, amountPlain)}
                            className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center text-[10px] font-sans font-normal underline text-[#6B6A64] dark:text-gray-soft"
                          >
                            {copiedKey === `batch_amt_${b.id}` ? admT.copied : admT.copyUsd}
                          </button>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-right align-top">
                        {b.status === 'paid' ? (
                          <div className="text-teal-deep dark:text-teal-muted font-semibold">
                            <div>
                              {admT.statusPaidShort}
                              {b.externalTransferId ? ` · ${b.externalTransferId}` : ''}
                            </div>
                            {b.paidAt && (
                              <div className="text-[10px] font-normal text-[#6B6A64] dark:text-gray-soft">
                                {new Date(b.paidAt).toLocaleDateString(intlLocale)}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {adminData.paypalPayoutsReady && (
                                <button
                                  type="button"
                                  disabled={adminBusy}
                                  onClick={() => onSendBatchViaPayPal(b.id)}
                                  className="min-h-[44px] sm:min-h-[34px] px-3 py-1 rounded-lg bg-[#0070BA] text-white hover:bg-[#005EA6] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>{admT.sendPaypalApi}</span>
                                </button>
                              )}
                              {adminData.stripeConnectReady && creatorMatch?.stripeConnectOnboarded && (
                                <button
                                  type="button"
                                  disabled={adminBusy}
                                  onClick={() => onSendBatchViaStripe(b.id)}
                                  className="min-h-[44px] sm:min-h-[34px] px-3 py-1 rounded-lg bg-[#635BFF] text-white hover:bg-[#524AE3] text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>{admT.sendStripeConnect}</span>
                                </button>
                              )}
                              <a
                                href={paypalTransferUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-[11px] font-medium text-[#161615] dark:text-ivory inline-flex items-center gap-1 whitespace-nowrap hover:bg-[#F8F7F4] dark:hover:bg-[#1E1E24]"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>{admT.openPaypalWeb}</span>
                              </a>
                            </div>
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              <input
                                type="text"
                                value={transferRefByBatch[b.id] || ''}
                                onChange={(e) => onTransferRefChange(b.id, e.target.value)}
                                placeholder={admT.transferRefPlaceholder}
                                className="min-h-[44px] sm:min-h-[34px] w-44 px-2.5 py-1 text-[11px] font-mono border border-[#E4E2DC] dark:border-[#27272A] rounded-lg bg-white dark:bg-[#141417]"
                              />
                              <button
                                type="button"
                                disabled={adminBusy}
                                onClick={() => onMarkBatchPaid(b.id)}
                                className="min-h-[44px] sm:min-h-[34px] px-3 py-1 rounded-lg bg-[#161615] text-white dark:bg-ivory dark:text-navy text-[11px] font-semibold whitespace-nowrap disabled:opacity-50"
                              >
                                {admT.confirmPaidBtn}
                              </button>
                            </div>
                            {b.notes && b.status === 'failed' && (
                              <div className="text-[10px] text-[#DC2626] dark:text-[#FCA5A5] max-w-xs text-right">
                                {b.notes}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
