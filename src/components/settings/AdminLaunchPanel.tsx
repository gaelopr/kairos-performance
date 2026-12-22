import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, Shield, Star } from 'lucide-react';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { LAUNCH_COPY } from '../../lib/launch/launchCopy.ts';
import { Panel, SectionTitle } from '../ui/Primitives.tsx';

interface LaunchReadinessPayload {
  checks: {
    dbConnected: boolean;
    geminiConfigured: boolean;
    paddleMode: 'live' | 'sandbox' | 'missing';
    paypalMode: 'live' | 'sandbox' | 'missing';
    appUrlHttps: boolean;
    canonicalOrigin: string;
    adminEmailsConfigured: boolean;
    aiDailyLimits: { freeLimit: number; proLimit: number };
  };
  summary: {
    openFeedbackCount: number;
    errorCount24h: number;
    eventCount24h: number;
    topEvents24h: Array<{ name: string; count: number }>;
  };
}

interface FeedbackItem {
  id: number;
  category: string;
  message: string;
  rating: number | null;
  pagePath: string;
  contactEmail: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

interface TelemetryPayload {
  errors: Array<{
    id: number;
    name: string;
    message: string;
    path: string;
    createdAt: string;
  }>;
  events24h: Array<{ name: string; count: number }>;
}

type AdminTab = 'checklist' | 'health' | 'inbox';

export const AdminLaunchPanel: React.FC = () => {
  const { language } = useAppPreferences();
  const copy = LAUNCH_COPY[language]?.admin ?? LAUNCH_COPY.en.admin;

  const [tab, setTab] = useState<AdminTab>('checklist');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [readiness, setReadiness] = useState<LaunchReadinessPayload | null>(null);
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>([]);
  const [telemetry, setTelemetry] = useState<TelemetryPayload | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [r, f, t] = await Promise.all([
        apiRequest<LaunchReadinessPayload>('/api/admin/launch-readiness'),
        apiRequest<{ items: FeedbackItem[] }>('/api/admin/feedback'),
        apiRequest<TelemetryPayload>('/api/admin/telemetry'),
      ]);
      setReadiness(r);
      setFeedbackItems(f.items || []);
      setTelemetry(t);
    } catch {
      setError(copy.errorLoad);
    } finally {
      setLoading(false);
    }
  }, [copy.errorLoad]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const toggleFeedbackStatus = async (item: FeedbackItem) => {
    const nextStatus = item.status === 'open' ? 'resolved' : 'open';
    setUpdatingId(item.id);
    try {
      await apiRequest(`/api/admin/feedback/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setFeedbackItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, status: nextStatus } : row))
      );
      setReadiness((prev) =>
        prev
          ? {
              ...prev,
              summary: {
                ...prev.summary,
                openFeedbackCount: Math.max(
                  0,
                  prev.summary.openFeedbackCount + (nextStatus === 'resolved' ? -1 : 1)
                ),
              },
            }
          : prev
      );
    } catch {
      // Leave current state unchanged if update fails
    } finally {
      setUpdatingId(null);
    }
  };

  const renderStatus = (tone: 'ok' | 'warn' | 'miss', label: string) => {
    const cls =
      tone === 'ok'
        ? 'text-[#15803D] dark:text-[#4ADE80]'
        : tone === 'warn'
          ? 'text-[#B45309] dark:text-[#FBBF24]'
          : 'text-[#B91C1C] dark:text-[#FCA5A5]';
    const Icon = tone === 'ok' ? CheckCircle2 : AlertCircle;
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${cls}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  };

  const checks = readiness?.checks;
  const rows = checks
    ? [
        {
          label: copy.checks.database,
          detail: '',
          status: renderStatus(checks.dbConnected ? 'ok' : 'miss', checks.dbConnected ? copy.statusOk : copy.statusMissing),
        },
        {
          label: copy.checks.gemini,
          detail: '',
          status: renderStatus(checks.geminiConfigured ? 'ok' : 'miss', checks.geminiConfigured ? copy.statusOk : copy.statusMissing),
        },
        {
          label: copy.checks.paddle,
          detail: '',
          status: renderStatus(
            checks.paddleMode === 'live' ? 'ok' : checks.paddleMode === 'sandbox' ? 'warn' : 'miss',
            checks.paddleMode === 'live' ? copy.statusOk : checks.paddleMode === 'sandbox' ? copy.statusSandbox : copy.statusMissing
          ),
        },
        {
          label: copy.checks.paypal,
          detail: '',
          status: renderStatus(
            checks.paypalMode === 'live' ? 'ok' : checks.paypalMode === 'sandbox' ? 'warn' : 'miss',
            checks.paypalMode === 'live' ? copy.statusOk : checks.paypalMode === 'sandbox' ? copy.statusSandbox : copy.statusMissing
          ),
        },
        {
          label: copy.checks.canonicalHttps,
          detail: checks.canonicalOrigin,
          status: renderStatus(checks.appUrlHttps ? 'ok' : 'warn', checks.appUrlHttps ? copy.statusOk : copy.statusSandbox),
        },
        {
          label: copy.checks.adminEmails,
          detail: '',
          status: renderStatus(checks.adminEmailsConfigured ? 'ok' : 'miss', checks.adminEmailsConfigured ? copy.statusOk : copy.statusMissing),
        },
        {
          label: copy.checks.aiQuota,
          detail: copy.aiQuotaDetail
            .replace('{free}', String(checks.aiDailyLimits.freeLimit))
            .replace('{pro}', String(checks.aiDailyLimits.proLimit)),
          status: renderStatus('ok', copy.statusActive),
        },
      ]
    : [];

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#E6F4EF] dark:bg-[#0D7A5F]/20 text-[#0D7A5F] dark:text-[#2CC295] flex items-center justify-center shrink-0 mt-0.5">
            <Shield className="w-4 h-4" aria-hidden="true" />
          </div>
          <SectionTitle title={copy.title} subtitle={copy.subtitle} />
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-lg border border-[#E4E2DC] bg-[#F2F0EB] text-[#161615] hover:bg-[#E7E4DC] dark:border-[#27272A] dark:bg-[#202024] dark:text-[#F4F4F5] dark:hover:bg-[#29292E] text-xs font-medium disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? copy.refreshing : copy.refresh}</span>
        </button>
      </div>

      {readiness && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113] p-3">
            <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{copy.openFeedback}</div>
            <div className="mt-1 font-display text-xl font-semibold tabular-nums text-[#161615] dark:text-[#F4F4F5]">
              {readiness.summary.openFeedbackCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113] p-3">
            <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{copy.errors24h}</div>
            <div className="mt-1 font-display text-xl font-semibold tabular-nums text-[#161615] dark:text-[#F4F4F5]">
              {readiness.summary.errorCount24h}
            </div>
          </div>
          <div className="rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113] p-3">
            <div className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">{copy.events24h}</div>
            <div className="mt-1 font-display text-xl font-semibold tabular-nums text-[#161615] dark:text-[#F4F4F5]">
              {readiness.summary.eventCount24h}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F2F0EB] dark:bg-[#111113] border border-[#E4E2DC] dark:border-[#27272A]">
        {(
          [
            { id: 'checklist', label: copy.tabChecklist },
            { id: 'health', label: copy.tabHealth },
            { id: 'inbox', label: copy.tabInbox },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[36px] px-2 rounded-lg text-xs font-medium transition-colors ${
              tab === item.id
                ? 'bg-white dark:bg-[#202024] text-[#161615] dark:text-[#F4F4F5] border border-[#E4E2DC] dark:border-[#2E2E34]'
                : 'text-[#6B6A64] dark:text-[#8E8E98] hover:text-[#161615] dark:hover:text-[#F4F4F5]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-[#B91C1C] dark:text-[#FCA5A5]">{error}</p>}

      {tab === 'checklist' && (
        <div className="space-y-3">
          <div className="divide-y divide-[#E4E2DC] dark:divide-[#27272A] rounded-xl border border-[#E4E2DC] dark:border-[#27272A] overflow-hidden">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-[#141417]"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#161615] dark:text-[#F4F4F5]">{row.label}</div>
                  {row.detail && (
                    <div className="text-[11px] font-mono text-[#6B6A64] dark:text-[#8E8E98] truncate">
                      {row.detail}
                    </div>
                  )}
                </div>
                {row.status}
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#6B6A64] dark:text-[#8E8E98] leading-relaxed">
            {copy.externalNote}
          </p>
        </div>
      )}

      {tab === 'health' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#5C5B56] dark:text-[#A1A1AA]">{copy.topEvents}</h3>
            {telemetry && telemetry.events24h.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {telemetry.events24h.map((ev) => (
                  <div
                    key={ev.name}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113]"
                  >
                    <span className="text-xs font-mono text-[#161615] dark:text-[#F4F4F5] truncate">{ev.name}</span>
                    <span className="text-xs font-semibold tabular-nums text-[#0D7A5F] dark:text-[#2CC295]">
                      {ev.count}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6B6A64] dark:text-[#8E8E98]">—</p>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[#5C5B56] dark:text-[#A1A1AA]">{copy.recentErrors}</h3>
            {telemetry && telemetry.errors.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {telemetry.errors.map((err) => (
                  <div
                    key={err.id}
                    className="p-3 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-[#B91C1C] dark:text-[#FCA5A5] truncate">
                        {err.name}
                      </span>
                      <span className="text-[#6B6A64] dark:text-[#8E8E98] shrink-0">
                        {new Date(err.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#3F3E3A] dark:text-[#D4D4D8] break-words">{err.message}</p>
                    <div className="text-[11px] font-mono text-[#6B6A64] dark:text-[#8E8E98] truncate">{err.path}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6B6A64] dark:text-[#8E8E98]">{copy.noErrors}</p>
            )}
          </div>
        </div>
      )}

      {tab === 'inbox' && (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {feedbackItems.length === 0 ? (
            <p className="text-xs text-[#6B6A64] dark:text-[#8E8E98]">{copy.noFeedback}</p>
          ) : (
            feedbackItems.map((item) => (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border border-[#E4E2DC] dark:border-[#27272A] bg-[#F8F7F4] dark:bg-[#111113] space-y-2 ${
                  item.status === 'resolved' ? 'opacity-70' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-[11px] text-[#5C5B56] dark:text-[#A1A1AA]">
                    <span className="font-semibold uppercase tracking-wide text-[#161615] dark:text-[#F4F4F5]">
                      {item.category}
                    </span>
                    {item.rating !== null && (
                      <span className="inline-flex items-center gap-0.5 text-[#B45309] dark:text-[#FBBF24] tabular-nums">
                        <Star className="w-3 h-3 fill-current" />
                        {item.rating}
                      </span>
                    )}
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                  <button
                    type="button"
                    disabled={updatingId === item.id}
                    onClick={() => void toggleFeedbackStatus(item)}
                    className="min-h-[30px] px-2.5 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] bg-white dark:bg-[#202024] text-[11px] font-medium text-[#161615] dark:text-[#F4F4F5] hover:bg-[#F2F0EB] dark:hover:bg-[#29292E] disabled:opacity-50"
                  >
                    {item.status === 'open' ? copy.markResolved : copy.reopen}
                  </button>
                </div>
                <p className="text-xs text-[#161615] dark:text-[#F4F4F5] leading-relaxed whitespace-pre-wrap">
                  {item.message}
                </p>
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B6A64] dark:text-[#8E8E98]">
                  <span className="font-mono truncate">{item.pagePath}</span>
                  {item.contactEmail && <span className="truncate">{item.contactEmail}</span>}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </Panel>
  );
};
