import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useConfetti } from '../../contexts/ConfettiContext.tsx';
import { apiRequest, authorizedFetch } from '../../lib/api.ts';
import { buildAffiliateMonthlyBreakdown } from '../../lib/billing/affiliates.ts';
import { safeExternalHttpUrl } from '../../lib/security/http.ts';
import { Panel, SectionTitle } from '../ui/Primitives.tsx';
import type {
  AdminAffiliatesResponse,
  AffiliateCommissionStatus,
  AffiliateCreatorSummary,
  AffiliatePayoutMethod,
  AffiliatePortalResponse,
  WorkspacePatch,
} from '../../types/domain.ts';
import { AffiliateEnrollmentPanel } from './affiliate/AffiliateEnrollmentPanel.tsx';
import { AffiliatePartnerDashboard } from './affiliate/AffiliatePartnerDashboard.tsx';
import { AffiliateAdminConsole } from './affiliate/AffiliateAdminConsole.tsx';
import { EmailVerificationNotice } from '../auth/EmailVerificationNotice.tsx';

export const AffiliateProgram: React.FC = () => {
  const { data, applyWorkspacePatch } = useAuth();
  const { t } = useAppPreferences();
  const { celebrate } = useConfetti();
  const affT = t.growthSettings.affiliates;

  const [portal, setPortal] = useState<AffiliatePortalResponse | null>(null);
  const [adminData, setAdminData] = useState<AdminAffiliatesResponse | null>(null);
  const [loadingPortal, setLoadingPortal] = useState(true);

  const [preferredCode, setPreferredCode] = useState('');
  const [enrollPayoutMethod, setEnrollPayoutMethod] = useState<AffiliatePayoutMethod>('paypal');
  const [enrollPayoutDestination, setEnrollPayoutDestination] = useState(data?.user?.email || '');
  const [enrollBusy, setEnrollBusy] = useState(false);

  const [showVipForm, setShowVipForm] = useState(false);
  const [vipCodeInput, setVipCodeInput] = useState('');
  const [redeemBusy, setRedeemBusy] = useState(false);

  const [activeView, setActiveView] = useState<'partner' | 'admin'>('partner');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AffiliateCommissionStatus>('all');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [payoutMethod, setPayoutMethod] = useState<AffiliatePayoutMethod>('paypal');
  const [payoutDestination, setPayoutDestination] = useState('');
  const [payoutSaving, setPayoutSaving] = useState(false);

  const [newCreatorName, setNewCreatorName] = useState('');
  const [newCreatorEmail, setNewCreatorEmail] = useState('');
  const [newReferralCode, setNewReferralCode] = useState('');
  const [newHoldDays, setNewHoldDays] = useState(30);
  const [createStripePromo, setCreateStripePromo] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);
  const [lastCreatedCreator, setLastCreatedCreator] = useState<AffiliateCreatorSummary | null>(null);
  const [includeHeldOnRun, setIncludeHeldOnRun] = useState(false);
  const [transferRefByBatch, setTransferRefByBatch] = useState<Record<number, string>>({});

  const isAdmin = Boolean(data?.isAdmin);

  useEffect(() => {
    if (data?.user?.email && !enrollPayoutDestination) {
      setEnrollPayoutDestination(data.user.email);
    }
  }, [data?.user?.email, enrollPayoutDestination]);

  const loadAffiliateData = useCallback(async () => {
    setLoadingPortal(true);
    try {
      const portalRes = await apiRequest<AffiliatePortalResponse>('/api/affiliates/me');
      setPortal(portalRes);
      if (portalRes.creator) {
        setPayoutMethod(portalRes.creator.payoutMethod);
        setPayoutDestination(portalRes.creator.payoutDestination || portalRes.creator.email || '');
      }
      if (isAdmin) {
        const adminRes = await apiRequest<AdminAffiliatesResponse>('/api/admin/affiliates');
        setAdminData(adminRes);
      }
    } catch {
      // Keep UI resilient
    } finally {
      setLoadingPortal(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!data?.user?.id) return;

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      const connectState = url.searchParams.get('affiliate_connect');
      if (connectState) {
        url.searchParams.delete('affiliate_connect');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        if (connectState === 'return') {
          apiRequest<AffiliatePortalResponse>('/api/affiliates/me/stripe-connect/verify', {
            method: 'POST',
          })
            .then((updated) => {
              setPortal(updated);
              setNotice(affT.stripeConnectVerifiedNotice);
            })
            .catch(() => {});
        }
      }
    }

    loadAffiliateData();
  }, [data?.user?.id, loadAffiliateData, affT.stripeConnectVerifiedNotice]);

  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleGenerateReferralCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{
        portal: AffiliatePortalResponse;
        alreadyEnrolled: boolean;
      }>('/api/affiliates/enroll', {
        method: 'POST',
        body: JSON.stringify({
          preferredCode: preferredCode.trim(),
          payoutMethod: enrollPayoutMethod,
          payoutDestination: enrollPayoutDestination.trim(),
        }),
      });
      setPortal(res.portal);
      if (res.portal.creator) {
        setPayoutMethod(res.portal.creator.payoutMethod);
        setPayoutDestination(res.portal.creator.payoutDestination || res.portal.creator.email || '');
      }
      setPreferredCode('');
      if (!res.alreadyEnrolled) {
        celebrate({
          xp: 25,
          confetti: true,
          confettiPalette: 'default',
          sound: 'goal',
          label: affT.celebrateEnrollTitle,
          sublabel: affT.celebrateEnrollSub,
        });
      }
      setNotice(
        affT.enrollSuccessNotice.replace('{code}', res.portal.creator?.referralCode || '')
      );
      if (isAdmin) loadAffiliateData();
    } catch (err: any) {
      setError(err?.message || affT.enrollError);
    } finally {
      setEnrollBusy(false);
    }
  };

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vipCodeInput.trim()) return;
    setRedeemBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{
        portal: AffiliatePortalResponse;
        workspacePatch: WorkspacePatch;
        alreadyLinkedToUser: boolean;
      }>('/api/affiliates/redeem', {
        method: 'POST',
        body: JSON.stringify({ code: vipCodeInput.trim() }),
      });
      setPortal(res.portal);
      applyWorkspacePatch(res.workspacePatch);
      setVipCodeInput('');
      celebrate({
        xp: 50,
        confetti: true,
        confettiPalette: 'gold',
        sound: 'goal',
        mood: 'crown',
        label: affT.celebrateRedeemTitle,
        sublabel: affT.celebrateRedeemSub,
      });
      setNotice(affT.redeemSuccessNotice);
      if (isAdmin) loadAffiliateData();
    } catch (err: any) {
      setError(err?.message || affT.redeemError);
    } finally {
      setRedeemBusy(false);
    }
  };

  const handleSavePayoutPreference = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayoutSaving(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await apiRequest<AffiliatePortalResponse>('/api/affiliates/me/payout-method', {
        method: 'PATCH',
        body: JSON.stringify({
          payoutMethod,
          payoutDestination: payoutDestination.trim(),
        }),
      });
      setPortal(updated);
      setNotice(affT.payoutSavedNotice);
    } catch (err: any) {
      setError(err?.message || affT.payoutSaveError);
    } finally {
      setPayoutSaving(false);
    }
  };

  const handleStartStripeConnect = async () => {
    setPayoutSaving(true);
    setError(null);
    try {
      const res = await apiRequest<{ url: string }>('/api/affiliates/me/stripe-connect', {
        method: 'POST',
      });
      const safeUrl = safeExternalHttpUrl(res.url);
      if (!safeUrl) {
        throw new Error('Invalid Stripe Connect onboarding URL.');
      }
      window.location.href = safeUrl;
    } catch (err: any) {
      setError(err?.message || affT.stripeConnectStartError);
      setPayoutSaving(false);
    }
  };

  const handleCreateCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCreatorName.trim()) return;
    setAdminBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{
        created: AffiliateCreatorSummary;
        workspace: AdminAffiliatesResponse;
      }>('/api/admin/affiliates', {
        method: 'POST',
        body: JSON.stringify({
          creatorName: newCreatorName.trim(),
          email: newCreatorEmail.trim(),
          referralCode: newReferralCode.trim(),
          refundHoldDays: Number(newHoldDays) || 30,
          commissionCents: 1000,
          payoutMethod: 'paypal',
          payoutDestination: newCreatorEmail.trim(),
          createStripePromo,
        }),
      });
      setAdminData(res.workspace);
      setLastCreatedCreator(res.created);
      setNewCreatorName('');
      setNewCreatorEmail('');
      setNewReferralCode('');
      setNotice(
        affT.creatorCreatedNotice
          .replace('{name}', res.created.creatorName)
          .replace('{code}', res.created.referralCode)
          .replace('{vip}', res.created.compCode || '')
      );
    } catch (err: any) {
      setError(err?.message || affT.creatorCreateError);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleToggleCreatorStatus = async (
    creatorRow: AffiliateCreatorSummary,
    nextStatus: 'active' | 'paused' | 'revoked'
  ) => {
    setAdminBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ workspace: AdminAffiliatesResponse }>(`/api/admin/affiliates/${creatorRow.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setAdminData(res.workspace);
      setNotice(
        affT.creatorStatusUpdatedNotice
          .replace('{name}', creatorRow.creatorName)
          .replace('{status}', nextStatus)
      );
    } catch (err: any) {
      setError(err?.message || affT.creatorStatusError);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleRunMonthlyPayouts = async (options?: { creatorId?: number; includeHeld?: boolean }) => {
    setAdminBusy(true);
    setError(null);
    setNotice(null);
    const shouldIncludeHeld = options?.includeHeld ?? includeHeldOnRun;
    try {
      const res = await apiRequest<{
        runResult: { payoutMonth: string; batchesCreated: number };
        workspace: AdminAffiliatesResponse;
      }>('/api/admin/affiliates/payouts/run', {
        method: 'POST',
        body: JSON.stringify({
          includeHeld: shouldIncludeHeld,
          ...(options?.creatorId ? { creatorId: options.creatorId } : {}),
        }),
      });
      setAdminData(res.workspace);
      setNotice(
        res.runResult.batchesCreated > 0
          ? affT.batchCreatedNotice
              .replace('{month}', res.runResult.payoutMonth)
              .replace('{count}', String(res.runResult.batchesCreated))
          : affT.batchNoEligibleNotice
      );
    } catch (err: any) {
      setError(err?.message || affT.batchRunError);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleReleaseCommissionHold = async (commissionId: number) => {
    setAdminBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ workspace: AdminAffiliatesResponse }>(
        `/api/admin/affiliates/commissions/${commissionId}/release`,
        { method: 'POST', body: JSON.stringify({}) }
      );
      setAdminData(res.workspace);
      setNotice(affT.commissionReleasedNotice.replace('{id}', String(commissionId)));
    } catch (err: any) {
      setError(err?.message || affT.commissionReleaseError);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleSendBatchViaPayPal = async (batchId: number) => {
    setAdminBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ workspace: AdminAffiliatesResponse }>(
        `/api/admin/affiliates/payouts/${batchId}/send-paypal`,
        { method: 'POST', body: JSON.stringify({}) }
      );
      setAdminData(res.workspace);
      setNotice(affT.paypalBatchSentNotice.replace('{id}', String(batchId)));
    } catch (err: any) {
      setError(err?.message || affT.paypalBatchError);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleSendBatchViaStripe = async (batchId: number) => {
    setAdminBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ workspace: AdminAffiliatesResponse }>(
        `/api/admin/affiliates/payouts/${batchId}/send-stripe`,
        { method: 'POST', body: JSON.stringify({}) }
      );
      setAdminData(res.workspace);
      setNotice(affT.stripeBatchSentNotice.replace('{id}', String(batchId)));
    } catch (err: any) {
      setError(err?.message || affT.stripeBatchError);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleMarkBatchPaid = async (batchId: number) => {
    setAdminBusy(true);
    setError(null);
    setNotice(null);
    const refText = (transferRefByBatch[batchId] || '').trim();
    try {
      const res = await apiRequest<{ workspace: AdminAffiliatesResponse }>(
        `/api/admin/affiliates/payouts/${batchId}/mark-paid`,
        {
          method: 'POST',
          body: JSON.stringify(refText ? { externalTransferId: refText } : {}),
        }
      );
      setAdminData(res.workspace);
      setTransferRefByBatch((prev) => {
        const next = { ...prev };
        delete next[batchId];
        return next;
      });
      setNotice(affT.batchMarkedPaidNotice.replace('{id}', String(batchId)));
    } catch (err: any) {
      setError(err?.message || affT.batchMarkPaidError);
    } finally {
      setAdminBusy(false);
    }
  };

  const handleDownloadPayoutsCsv = async () => {
    try {
      const resp = await authorizedFetch('/api/admin/affiliates/payouts/export');
      if (!resp.ok) throw new Error(`Export failed (${resp.status})`);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kairos-affiliate-payouts.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err?.message || affT.exportCsvError);
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const creator = portal?.creator ?? null;
  const referralUrl = creator ? `${origin}/?ref=${encodeURIComponent(creator.referralCode)}` : '';
  const monthlyBreakdown = portal?.monthlyBreakdown ?? [];

  const filteredMonthlyRows = useMemo(() => {
    if (selectedMonth === 'all') return monthlyBreakdown;
    return monthlyBreakdown.filter((m) => m.monthKey === selectedMonth);
  }, [monthlyBreakdown, selectedMonth]);

  const filteredCommissions = useMemo(() => {
    if (!portal?.commissions) return [];
    return portal.commissions.filter((c) => {
      if (selectedMonth !== 'all' && c.payoutMonth !== selectedMonth) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      return true;
    });
  }, [portal?.commissions, selectedMonth, statusFilter]);

  const adminMonthlyBreakdown = useMemo(() => {
    if (!adminData) return [];
    return buildAffiliateMonthlyBreakdown(adminData.recentCommissions, adminData.payoutBatches);
  }, [adminData]);

  return (
    <Panel className="p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Link2 className="w-5 h-5 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
          <SectionTitle title={affT.programTitle} subtitle={affT.programSubtitle} />
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {isAdmin && (
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F2F0EB] dark:bg-[#202024] border border-[#E4E2DC] dark:border-[#27272A]">
              <button
                type="button"
                onClick={() => setActiveView('partner')}
                className={`min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  activeView === 'partner'
                    ? 'bg-white text-[#161615] dark:bg-[#141417] dark:text-ivory'
                    : 'text-[#6B6A64] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-ivory'
                }`}
              >
                {affT.viewPartner}
              </button>
              <button
                type="button"
                onClick={() => setActiveView('admin')}
                className={`min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  activeView === 'admin'
                    ? 'bg-white text-[#161615] dark:bg-[#141417] dark:text-ivory'
                    : 'text-[#6B6A64] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-ivory'
                }`}
              >
                {affT.viewAdmin}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={loadAffiliateData}
            disabled={loadingPortal}
            className="min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] hover:text-[#161615] dark:hover:text-ivory inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingPortal ? 'animate-spin' : ''}`} />
            <span>{affT.refreshBtn}</span>
          </button>
        </div>
      </div>

      <EmailVerificationNotice />

      {(notice || error) && (
        <div
          className={`p-3 rounded-xl border text-xs font-medium ${
            error
              ? 'border-[#DC2626]/40 bg-[#FEF2F2] text-[#B91C1C] dark:border-[#DC2626]/40 dark:bg-[#2A1215] dark:text-[#FCA5A5]'
              : 'border-teal-deep/40 bg-[#E8F5F0] text-teal-deep dark:border-teal-muted/40 dark:bg-[#132620] dark:text-teal-muted'
          }`}
        >
          {error || notice}
        </div>
      )}

      {loadingPortal && !portal && (
        <div className="space-y-3 border-t border-[#E4E2DC] dark:border-[#27272A] pt-5" aria-busy="true">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-[74px] rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] animate-pulse"
              />
            ))}
          </div>
          <div className="h-[112px] rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#141417] animate-pulse" />
        </div>
      )}

      {(!isAdmin || activeView === 'partner') && portal && (
        <>
          {!creator ? (
            <AffiliateEnrollmentPanel
              preferredCode={preferredCode}
              enrollPayoutMethod={enrollPayoutMethod}
              enrollPayoutDestination={enrollPayoutDestination}
              enrollBusy={enrollBusy}
              showVipForm={showVipForm}
              vipCodeInput={vipCodeInput}
              redeemBusy={redeemBusy}
              onPreferredCodeChange={setPreferredCode}
              onEnrollPayoutMethodChange={setEnrollPayoutMethod}
              onEnrollPayoutDestinationChange={setEnrollPayoutDestination}
              onSubmitEnrollment={handleGenerateReferralCode}
              onToggleVipForm={() => setShowVipForm((prev) => !prev)}
              onVipCodeInputChange={setVipCodeInput}
              onSubmitRedeemVip={handleRedeemCode}
            />
          ) : (
            <AffiliatePartnerDashboard
              portal={portal}
              creator={creator}
              referralUrl={referralUrl}
              monthlyBreakdown={monthlyBreakdown}
              filteredMonthlyRows={filteredMonthlyRows}
              filteredCommissions={filteredCommissions}
              selectedMonth={selectedMonth}
              statusFilter={statusFilter}
              payoutMethod={payoutMethod}
              payoutDestination={payoutDestination}
              payoutSaving={payoutSaving}
              copiedKey={copiedKey}
              onSelectMonth={setSelectedMonth}
              onSelectStatusFilter={setStatusFilter}
              onPayoutMethodChange={setPayoutMethod}
              onPayoutDestinationChange={setPayoutDestination}
              onSavePayoutPreference={handleSavePayoutPreference}
              onStartStripeConnect={handleStartStripeConnect}
              onCopyText={copyText}
            />
          )}
        </>
      )}

      {isAdmin && activeView === 'admin' && adminData && (
        <AffiliateAdminConsole
          origin={origin}
          adminData={adminData}
          adminMonthlyBreakdown={adminMonthlyBreakdown}
          adminBusy={adminBusy}
          includeHeldOnRun={includeHeldOnRun}
          newCreatorName={newCreatorName}
          newCreatorEmail={newCreatorEmail}
          newReferralCode={newReferralCode}
          newHoldDays={newHoldDays}
          createStripePromo={createStripePromo}
          lastCreatedCreator={lastCreatedCreator}
          transferRefByBatch={transferRefByBatch}
          copiedKey={copiedKey}
          onToggleIncludeHeld={setIncludeHeldOnRun}
          onDownloadPayoutsCsv={handleDownloadPayoutsCsv}
          onRunMonthlyPayouts={handleRunMonthlyPayouts}
          onNewCreatorNameChange={setNewCreatorName}
          onNewCreatorEmailChange={setNewCreatorEmail}
          onNewReferralCodeChange={setNewReferralCode}
          onNewHoldDaysChange={setNewHoldDays}
          onCreateStripePromoChange={setCreateStripePromo}
          onCreateCreator={handleCreateCreator}
          onToggleCreatorStatus={handleToggleCreatorStatus}
          onReleaseCommissionHold={handleReleaseCommissionHold}
          onSendBatchViaPayPal={handleSendBatchViaPayPal}
          onSendBatchViaStripe={handleSendBatchViaStripe}
          onTransferRefChange={(batchId, val) =>
            setTransferRefByBatch((prev) => ({
              ...prev,
              [batchId]: val,
            }))
          }
          onMarkBatchPaid={handleMarkBatchPaid}
          onCopyText={copyText}
        />
      )}
    </Panel>
  );
};

export default AffiliateProgram;
