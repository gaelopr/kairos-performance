import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  KeyRound,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import type {
  BillingConfigStatus,
  BillingConnectionsTestResponse,
} from '../../types/domain.ts';

interface SandboxCredentialsGuideProps {
  capabilities?: BillingConfigStatus;
}

interface ChecklistRow {
  id: string;
  label: string;
  envKey: string;
  copyKey: string;
  ready: boolean;
  optional?: boolean;
  hint: string;
}

type GuideTab = 'paddle' | 'paypal';

export const SandboxCredentialsGuide: React.FC<SandboxCredentialsGuideProps> = ({
  capabilities,
}) => {
  const { t } = useAppPreferences();
  const sgT = t.monetizationLegal.sandboxGuide;
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<GuideTab>('paddle');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [testingConnections, setTestingConnections] = useState(false);
  const [connectionResult, setConnectionResult] =
    useState<BillingConnectionsTestResponse | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const originBase = (
    capabilities?.appUrl ||
    (typeof window !== 'undefined' ? window.location.origin : '')
  ).replace(/\/$/, '');

  const paddleWebhookUrl = `${originBase}/api/webhooks/paddle`;
  const paypalWebhookUrl = `${originBase}/api/webhooks/paypal`;

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // clipboard blocked in restricted context
    }
  };

  const handleRunConnectionTest = async () => {
    setTestingConnections(true);
    setConnectionError(null);
    try {
      const result = await apiRequest<BillingConnectionsTestResponse>(
        '/api/billing/test-connections',
        { method: 'POST' }
      );
      setConnectionResult(result);
    } catch (err: any) {
      setConnectionError(err?.message || sgT.connectionTestError);
    } finally {
      setTestingConnections(false);
    }
  };

  const paddleMode = capabilities?.paddleMode ?? 'unconfigured';
  const paddleModeLabel =
    paddleMode === 'live'
      ? sgT.liveMode
      : paddleMode === 'sandbox'
        ? sgT.sandboxMode
        : sgT.unconfigured;

  const paddleRows: ChecklistRow[] = [
    {
      id: 'paddle_api',
      label: sgT.rows.paddle_api_label,
      envKey: 'PADDLE_ENVIRONMENT=sandbox · PADDLE_API_KEY',
      copyKey: 'PADDLE_API_KEY',
      ready: Boolean(capabilities?.hasPaddleApiKey),
      hint: sgT.rows.paddle_api_hint,
    },
    {
      id: 'paddle_token',
      label: sgT.rows.paddle_token_label,
      envKey: 'VITE_PADDLE_CLIENT_TOKEN',
      copyKey: 'VITE_PADDLE_CLIENT_TOKEN',
      ready: Boolean(capabilities?.hasPaddleClientToken),
      hint: sgT.rows.paddle_token_hint,
    },
    {
      id: 'paddle_wh',
      label: sgT.rows.paddle_wh_label,
      envKey: 'PADDLE_WEBHOOK_SECRET',
      copyKey: 'PADDLE_WEBHOOK_SECRET',
      ready: Boolean(capabilities?.hasPaddleWebhookSecret),
      hint: sgT.rows.paddle_wh_hint,
    },
  ];

  const paypalMode = capabilities?.paypalMode ?? 'unconfigured';
  const paypalModeLabel =
    paypalMode === 'live'
      ? sgT.liveMode
      : paypalMode === 'sandbox'
        ? sgT.sandboxMode
        : sgT.unconfigured;

  const paypalRows: ChecklistRow[] = [
    {
      id: 'pp_mode',
      label: sgT.rows.pp_mode_label,
      envKey: 'PAYPAL_MODE=sandbox',
      copyKey: 'PAYPAL_MODE',
      ready: paypalMode !== 'unconfigured',
      hint: sgT.rows.pp_mode_hint,
    },
    {
      id: 'pp_client',
      label: sgT.rows.pp_client_label,
      envKey: 'PAYPAL_CLIENT_ID · PAYPAL_CLIENT_SECRET',
      copyKey: 'PAYPAL_CLIENT_ID',
      ready: Boolean(capabilities?.hasPaypalClientId && capabilities?.hasPaypalClientSecret),
      hint: sgT.rows.pp_client_hint,
    },
    {
      id: 'pp_wh',
      label: sgT.rows.pp_wh_label,
      envKey: 'PAYPAL_WEBHOOK_ID',
      copyKey: 'PAYPAL_WEBHOOK_ID',
      ready: Boolean(capabilities?.hasPaypalWebhookId),
      hint: sgT.rows.pp_wh_hint,
    },
  ];

  const totalChecks = paddleRows.length + paypalRows.length;
  const completedChecks = [...paddleRows, ...paypalRows].filter((r) => r.ready).length;

  const renderChecklistRows = (rows: ChecklistRow[]) => (
    <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A] rounded-lg border border-[#E4E2DC] bg-white dark:border-[#27272A] dark:bg-[#18181B]">
      {rows.map((row) => (
        <div
          key={row.id}
          className="px-3.5 py-2.5 flex items-start justify-between gap-3"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-medium text-[#161615] dark:text-ivory">
              {row.label}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-[#5C5B56] dark:text-[#A1A1AA] break-all">
                {row.envKey}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(`env_${row.id}`, row.copyKey)}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-teal-deep dark:text-teal-muted hover:underline whitespace-nowrap"
              >
                {copiedId === `env_${row.id}` ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>{sgT.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>{sgT.copyKey}</span>
                  </>
                )}
              </button>
            </div>
            <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
              {row.hint}
            </div>
          </div>
          <span
            className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
              row.ready
                ? 'text-teal-deep dark:text-teal-muted'
                : row.optional
                  ? 'text-[#6B6A64] dark:text-gray-soft'
                  : 'text-[#B45309] dark:text-[#FBBF24]'
            }`}
          >
            {row.ready ? sgT.ready : row.optional ? sgT.auto : sgT.pending}
          </span>
        </div>
      ))}
    </div>
  );

  const renderEndpointCopyBox = (id: string, label: string, url: string) => (
    <div className="rounded-lg border border-[#E4E2DC] bg-white px-3.5 py-2.5 dark:border-[#27272A] dark:bg-[#18181B] flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[11px] font-medium text-[#6B6A64] dark:text-gray-soft">
          {label}
        </div>
        <div className="text-xs font-mono text-[#161615] dark:text-ivory truncate">
          {url}
        </div>
      </div>
      <button
        type="button"
        onClick={() => handleCopy(id, url)}
        className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg border border-[#E4E2DC] bg-[#F8F7F4] text-[#161615] hover:bg-[#EFECE5] dark:border-[#27272A] dark:bg-[#202024] dark:text-ivory dark:hover:bg-[#2A2A30] text-xs font-medium whitespace-nowrap shrink-0"
      >
        {copiedId === id ? (
          <>
            <Check className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
            <span>{sgT.copied}</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>{sgT.copyUrl}</span>
          </>
        )}
      </button>
    </div>
  );

  return (
    <div className="pt-3 border-t border-[#E4E2DC] dark:border-[#27272A] space-y-3">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 text-left min-h-[44px] py-1"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <KeyRound className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#161615] dark:text-ivory truncate">
              {sgT.guideTitle}
            </div>
            <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft tabular-nums truncate">
              {completedChecks} / {totalChecks} {sgT.readyCountSuffix} · Paddle: {paddleModeLabel} · PayPal: {paypalModeLabel}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5C5B56] dark:text-[#A1A1AA] shrink-0 whitespace-nowrap">
          <span>{expanded ? sgT.hide : sgT.openGuide}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="space-y-4 pt-1">
          <div className="rounded-lg border border-[#E4E2DC] bg-white px-3.5 py-2.5 dark:border-[#27272A] dark:bg-[#18181B] flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-teal-deep dark:text-teal-muted shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-[#5C5B56] dark:text-[#A1A1AA]">
              {sgT.secretsSafetyNote}
            </p>
          </div>

          <div
            className="grid grid-cols-2 gap-2"
            role="tablist"
            aria-label={sgT.providersTabAria}
          >
            {(
              [
                {
                  id: 'paddle',
                  label: sgT.tabPaddle,
                  ready: Boolean(capabilities?.paddleCheckoutEnabled),
                },
                {
                  id: 'paypal',
                  label: 'PayPal (Opcional)',
                  ready: Boolean(capabilities?.paypalCheckoutEnabled),
                },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap truncate transition-colors ${
                    active
                      ? 'bg-[#161615] text-white border-[#161615] dark:bg-ivory dark:text-navy dark:border-ivory'
                      : 'bg-white text-[#5C5B56] border-[#E4E2DC] hover:text-[#161615] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:border-[#27272A] dark:hover:text-ivory'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      tab.ready ? 'bg-teal-muted' : 'bg-[#D97706]'
                    }`}
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'paddle' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#E4E2DC] bg-white px-3.5 py-3 dark:border-[#27272A] dark:bg-[#18181B] space-y-2 text-[11px] text-[#5C5B56] dark:text-[#A1A1AA]">
                <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                  {sgT.paddleStepsTitle}
                </div>
                <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
                  {sgT.paddleSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              {renderEndpointCopyBox(
                'wh_paddle',
                sgT.paddleWebhookUrlLabel,
                paddleWebhookUrl
              )}

              {renderChecklistRows(paddleRows)}
            </div>
          )}

          {activeTab === 'paypal' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#E4E2DC] bg-white px-3.5 py-3 dark:border-[#27272A] dark:bg-[#18181B] space-y-2 text-[11px] text-[#5C5B56] dark:text-[#A1A1AA]">
                <div className="text-xs font-semibold text-[#161615] dark:text-ivory">
                  {sgT.paypalStepsTitle}
                </div>
                <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
                  {sgT.paypalSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              {renderEndpointCopyBox(
                'wh_paypal',
                sgT.paypalWebhookUrlLabel,
                paypalWebhookUrl
              )}

              {renderChecklistRows(paypalRows)}
            </div>
          )}

          <div className="rounded-lg border border-[#E4E2DC] bg-white p-3.5 dark:border-[#27272A] dark:bg-[#18181B] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-semibold text-[#161615] dark:text-ivory flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-teal-deep dark:text-teal-muted" />
                  <span>{sgT.verifyTitle}</span>
                </div>
                <p className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                  {sgT.verifySubtitle}
                </p>
              </div>
              <button
                type="button"
                disabled={testingConnections}
                onClick={handleRunConnectionTest}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${testingConnections ? 'animate-spin' : ''}`}
                />
                <span>
                  {testingConnections ? sgT.testing : sgT.testConnectionsBtn}
                </span>
              </button>
            </div>

            {connectionError && (
              <div className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                {connectionError}
              </div>
            )}

            {connectionResult && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {[
                  { name: 'Paddle (MoR)', data: connectionResult.paddle },
                  { name: 'PayPal', data: connectionResult.paypal },
                ].map((item) => (
                  <div
                    key={item.name}
                    className={`rounded-lg border px-3 py-2.5 space-y-1 text-xs ${
                      item.data.connected
                        ? 'border-teal-deep/40 bg-[#E8F5F0]/55 dark:border-teal-muted/40 dark:bg-[#13251E]'
                        : item.data.configured
                          ? 'border-[#DC2626]/40 bg-red-50/70 dark:border-[#EF4444]/40 dark:bg-[#2A1515]'
                          : 'border-[#E4E2DC] bg-[#F8F7F4] dark:border-[#27272A] dark:bg-[#141417]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#161615] dark:text-ivory">
                        {item.name}
                      </span>
                      <span
                        className={`text-[11px] font-semibold tabular-nums ${
                          item.data.connected
                            ? 'text-teal-deep dark:text-teal-muted'
                            : item.data.configured
                              ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                              : 'text-[#B45309] dark:text-[#FBBF24]'
                        }`}
                      >
                        {item.data.connected
                          ? `${sgT.connectedStatus} (${item.data.mode})`
                          : item.data.configured
                            ? sgT.authFailedStatus
                            : sgT.notConfiguredStatus}
                      </span>
                    </div>
                    <p className="text-[11px] leading-snug text-[#5C5B56] dark:text-[#A1A1AA]">
                      {item.data.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
