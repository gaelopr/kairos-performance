import React, { useMemo, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import {
  NET_WORTH_STARTER_ITEMS,
  type TemplateLang,
} from '../../lib/economic/financeTemplates.ts';
import {
  computeNetWorthOverview,
  type NetWorthBreakdownRow,
  type NetWorthMixSlice,
} from '../../lib/economic/netWorth.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import { formatCents } from '../../lib/utils/format.ts';
import { centsToInputValue, tryParseMoneyToCents } from '../../lib/utils/money.ts';
import type { NetWorthItem } from '../../types/domain.ts';
import { EmptyBlock, Panel } from '../ui/Primitives.tsx';

interface NetWorthTrackerSectionProps {
  c: EconomicTranslations;
  lang: TemplateLang;
  currency: string;
  monthlyExpensesCents: number;
  onOpenPortfolio: () => void;
  onOpenSavings: () => void;
  onNotice?: (msg: string | null) => void;
  onError: (msg: string | null) => void;
}

type TypeFilter = 'all' | 'asset' | 'liability';
type SortMode = 'value' | 'name';

export const NetWorthTrackerSection: React.FC<NetWorthTrackerSectionProps> = ({
  c,
  lang,
  currency,
  monthlyExpensesCents,
  onOpenPortfolio,
  onOpenSavings,
  onNotice,
  onError,
}) => {
  const { data, setData } = useAuth();
  const { language } = useAppPreferences();
  const nw = c.netWorthTracker;

  const [showAddForm, setShowAddForm] = useState(false);
  const [showStarters, setShowStarters] = useState(false);
  const [nwType, setNwType] = useState<'asset' | 'liability'>('asset');
  const [nwName, setNwName] = useState('');
  const [nwCategory, setNwCategory] = useState('Cash & Checking');
  const [nwAmount, setNwAmount] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('value');
  const [selectedMixKey, setSelectedMixKey] = useState<string | null>(null);
  const [hoveredMixKey, setHoveredMixKey] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const netWorthItems = data?.netWorthItems ?? [];
  const holdings = data?.holdings ?? [];
  const savingsGoals = data?.savingsGoals ?? [];

  const overview = useMemo(
    () =>
      computeNetWorthOverview({
        netWorthItems,
        holdings,
        savingsGoals,
        monthlyExpensesCents,
        portfolioCategoryLabel: c.stats.portfolio,
        savingsCategoryLabel: c.tabs.savings,
      }),
    [
      netWorthItems,
      holdings,
      savingsGoals,
      monthlyExpensesCents,
      c.stats.portfolio,
      c.tabs.savings,
    ]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = overview.rows.filter((row) => {
      if (typeFilter !== 'all' && row.itemType !== typeFilter) return false;
      if (selectedMixKey && row.itemType === 'asset' && row.category !== selectedMixKey) {
        return false;
      }
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
      );
    });

    if (sortMode === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...list].sort((a, b) => {
      if (typeFilter === 'all' && a.itemType !== b.itemType) {
        return a.itemType === 'asset' ? -1 : 1;
      }
      return b.amountCents - a.amountCents;
    });
  }, [overview.rows, typeFilter, selectedMixKey, searchQuery, sortMode]);

  if (!data) return null;

  const focusedMixKey = hoveredMixKey ?? selectedMixKey;
  const focusedMixSlice: NetWorthMixSlice | null = focusedMixKey
    ? overview.assetMix.find((m) => m.key === focusedMixKey) ?? null
    : null;

  const handleAddNetWorth = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountCents = tryParseMoneyToCents(nwAmount);
    if (!nwName.trim() || !nwCategory.trim() || amountCents === null || amountCents < 0) {
      return;
    }
    setSavingNew(true);
    onError(null);
    try {
      const created = await apiRequest<NetWorthItem>('/api/economic/net-worth', {
        method: 'POST',
        body: JSON.stringify({
          itemType: nwType,
          name: nwName.trim(),
          category: nwCategory.trim(),
          amountCents,
        }),
      });
      setData((prev) =>
        prev ? { ...prev, netWorthItems: [created, ...prev.netWorthItems] } : prev
      );
      onNotice?.(`${created.name}: ${formatCents(created.amountCents, currency, language)}`);
      setNwName('');
      setNwAmount('');
      setShowAddForm(false);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || nw.saveError);
    } finally {
      setSavingNew(false);
    }
  };

  const beginEditRow = (row: NetWorthBreakdownRow) => {
    setEditingId(row.id);
    setEditName(row.name);
    setEditCategory(row.category);
    setEditAmount(centsToInputValue(row.amountCents));
  };

  const handleSaveEdit = async (id: number) => {
    const amountCents = tryParseMoneyToCents(editAmount);
    if (!editName.trim() || !editCategory.trim() || amountCents === null || amountCents < 0) {
      return;
    }
    setSavingEdit(true);
    onError(null);
    try {
      const updated = await apiRequest<NetWorthItem>(`/api/economic/net-worth/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name: editName.trim(),
          category: editCategory.trim(),
          amountCents,
        }),
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              netWorthItems: prev.netWorthItems.map((item) =>
                item.id === updated.id ? updated : item
              ),
            }
          : prev
      );
      setEditingId(null);
      onNotice?.(`${updated.name}: ${formatCents(updated.amountCents, currency, language)}`);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || nw.updateError);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteNetWorth = async (id: number) => {
    onError(null);
    try {
      await apiRequest(`/api/economic/net-worth/${id}`, { method: 'DELETE' });
      setData((prev) =>
        prev
          ? { ...prev, netWorthItems: prev.netWorthItems.filter((i) => i.id !== id) }
          : prev
      );
      if (editingId === id) setEditingId(null);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || c.balanceSheet.deleteError);
    }
  };

  const sourceLabel = (source: NetWorthBreakdownRow['source']): string => {
    if (source === 'portfolio') return nw.sourcePortfolio;
    if (source === 'savings') return nw.sourceSavings;
    return nw.sourceManual;
  };

  const isNegativeNetWorth = overview.netWorthCents < 0;

  return (
    <Panel className="p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--pe-text)]">
            {nw.title}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--pe-text-muted)] mt-0.5">
            {nw.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setShowStarters((v) => !v);
              setShowAddForm(true);
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg border border-[var(--pe-border-strong)] bg-[var(--pe-inset)] hover:bg-[var(--pe-control)] text-xs font-medium text-[var(--pe-text)] transition-colors whitespace-nowrap"
          >
            {c.templatesBtn}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showStarters ? 'rotate-180' : ''}`}
            />
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy dark:hover:bg-[#E4E4E7] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {nw.addItemBtn}
          </button>
        </div>
      </div>

      {/* Collapsible Starter Templates & Add Form */}
      {showAddForm && (
        <div className="pt-4 border-t border-[var(--pe-border)] space-y-3">
          {showStarters && (
            <div className="flex flex-wrap gap-1.5">
              {NET_WORTH_STARTER_ITEMS.map((starter) => (
                <button
                  key={starter.names.en}
                  type="button"
                  onClick={() => {
                    setNwType(starter.itemType);
                    setNwCategory(starter.category);
                    setNwName(starter.names[lang]);
                    setNwAmount(centsToInputValue(starter.defaultAmountCents));
                    setShowStarters(false);
                  }}
                  className="min-h-[44px] sm:min-h-[34px] px-2.5 py-1 rounded-lg border border-[var(--pe-border)] bg-[var(--pe-inset)] text-xs font-medium text-[var(--pe-text)] hover:border-[var(--pe-accent-teal)] transition-colors whitespace-nowrap"
                >
                  + {starter.names[lang]}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleAddNetWorth} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <select
              value={nwType}
              onChange={(e) => {
                const nextType = e.target.value as 'asset' | 'liability';
                setNwType(nextType);
                if (nextType === 'liability' && nwCategory === 'Cash & Checking') {
                  setNwCategory('Credit Card');
                } else if (nextType === 'asset' && nwCategory === 'Credit Card') {
                  setNwCategory('Cash & Checking');
                }
              }}
              aria-label={nw.colType}
              className="sm:col-span-2 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
            >
              <option value="asset">{c.balanceSheet.asset}</option>
              <option value="liability">{c.balanceSheet.liability}</option>
            </select>

            <input
              type="text"
              list="kairos-networth-categories"
              value={nwCategory}
              onChange={(e) => setNwCategory(e.target.value)}
              placeholder={c.balanceSheet.categoryPh}
              className="sm:col-span-3 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              required
            />
            <datalist id="kairos-networth-categories">
              <option value="Cash & Checking" />
              <option value="High-Yield Savings" />
              <option value="Real Estate" />
              <option value="Retirement" />
              <option value="Vehicle" />
              <option value="Credit Card" />
              <option value="Installment Loan" />
              <option value="Mortgage" />
            </datalist>

            <input
              type="text"
              value={nwName}
              onChange={(e) => setNwName(e.target.value)}
              placeholder={c.balanceSheet.namePh}
              className="sm:col-span-4 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              required
            />

            <div className="sm:col-span-3 flex gap-2">
              <input
                type="number"
                min={0}
                step="0.01"
                value={nwAmount}
                onChange={(e) => setNwAmount(e.target.value)}
                placeholder={c.balanceSheet.amountPh}
                className="flex-1 min-w-0 min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                required
              />
              <button
                type="submit"
                disabled={savingNew}
                className="min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7] disabled:opacity-50 whitespace-nowrap"
              >
                {c.balanceSheet.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {overview.rows.length === 0 ? (
        <EmptyBlock
          title={nw.emptyTitle}
          description={nw.emptyDesc}
          actionLabel={nw.emptyCta}
          onAction={() => {
            setShowAddForm(true);
            setShowStarters(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-[var(--pe-border)] items-start">
          {/* Left: Net Worth Tracking Widget */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[var(--pe-text-muted)]">
                    {nw.netWorthLabel}
                  </div>
                  <div
                    className={`mt-1 font-display text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight ${
                      isNegativeNetWorth
                        ? 'text-[#B45309] dark:text-[#E5B45D]'
                        : 'text-[var(--pe-text)]'
                    }`}
                  >
                    {formatCents(overview.netWorthCents, currency, language)}
                  </div>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-medium shrink-0 pt-1 ${
                    isNegativeNetWorth
                      ? 'text-[#B45309] dark:text-[#E5B45D]'
                      : 'text-[var(--pe-accent-teal)]'
                  }`}
                >
                  {isNegativeNetWorth ? (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  )}
                  <span className="font-mono tabular-nums">
                    {overview.equityPct}% {nw.netEquityLabel}
                  </span>
                </div>
              </div>

              {/* Dual-segment Assets vs Liabilities proportion bar */}
              <div className="space-y-1.5">
                <div className="w-full h-2.5 rounded-full bg-[var(--pe-track)] overflow-hidden flex">
                  {overview.assetShareOfGrossPct > 0 && (
                    <div
                      style={{
                        width: `${overview.assetShareOfGrossPct}%`,
                        backgroundColor: 'var(--pe-accent-teal)',
                      }}
                      className="h-full transition-all duration-300"
                    />
                  )}
                  {overview.liabilityShareOfGrossPct > 0 && (
                    <div
                      style={{
                        width: `${overview.liabilityShareOfGrossPct}%`,
                        backgroundColor: 'var(--pe-accent-amber)',
                      }}
                      className="h-full transition-all duration-300"
                    />
                  )}
                </div>

                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[var(--pe-accent-teal)] font-medium">
                    {nw.totalAssets}: +{formatCents(overview.totalAssetsCents, currency, language)}
                  </span>
                  <span className="text-[#B45309] dark:text-[#E5B45D] font-medium">
                    {nw.totalLiabilities}: -{formatCents(overview.totalLiabilitiesCents, currency, language)}
                  </span>
                </div>
              </div>
            </div>

            {/* 2x2 Hairline Sub-Metrics */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-4 border-t border-[var(--pe-border)]">
              <div className="min-w-0">
                <div className="text-xs text-[var(--pe-text-muted)] truncate">
                  {nw.accountsAndProperty}
                </div>
                <div className="font-mono text-sm font-semibold text-[var(--pe-text)] tabular-nums mt-0.5">
                  {formatCents(overview.manualAssetsCents, currency, language)}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-xs text-[var(--pe-text-muted)] truncate">
                  {nw.investmentsAndSavings}
                </div>
                <div className="font-mono text-sm font-semibold text-[var(--pe-text)] tabular-nums mt-0.5">
                  {formatCents(
                    overview.portfolioValueCents + overview.savingsValueCents,
                    currency,
                    language
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-xs text-[var(--pe-text-muted)] truncate">
                  {nw.debtToAssetRatio}
                </div>
                <div
                  className={`font-mono text-sm font-semibold tabular-nums mt-0.5 ${
                    overview.debtToAssetPct > 50
                      ? 'text-[#B45309] dark:text-[#E5B45D]'
                      : 'text-[var(--pe-text)]'
                  }`}
                >
                  {overview.debtToAssetPct}%
                </div>
              </div>

              <div className="min-w-0">
                <div className="text-xs text-[var(--pe-text-muted)] truncate">
                  {nw.liquidBufferLabel}
                </div>
                <div className="font-mono text-sm font-semibold text-[var(--pe-text)] tabular-nums mt-0.5">
                  {formatCents(overview.liquidBufferCents, currency, language)}
                  {overview.runwayMonths !== null && (
                    <span className="font-sans font-normal text-xs text-[var(--pe-text-muted)]">
                      {' '}
                      · {overview.runwayMonths} {c.stats.months}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Asset Composition Donut */}
            {overview.assetMix.length > 0 && (
              <div className="pt-4 border-t border-[var(--pe-border)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[var(--pe-text)]">
                    {nw.assetComposition}
                  </div>
                  {selectedMixKey && (
                    <button
                      type="button"
                      onClick={() => setSelectedMixKey(null)}
                      className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center text-xs font-medium text-[var(--pe-accent-teal)] hover:underline whitespace-nowrap"
                    >
                      {nw.clearFilter}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-5 relative h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={overview.assetMix}
                          dataKey="amountCents"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          innerRadius="58%"
                          outerRadius="86%"
                          paddingAngle={2}
                          stroke="var(--pe-surface)"
                          strokeWidth={2}
                          onMouseEnter={(_, idx) => {
                            const slice = overview.assetMix[idx];
                            if (slice) setHoveredMixKey(slice.key);
                          }}
                          onMouseLeave={() => setHoveredMixKey(null)}
                          onClick={(_, idx) => {
                            const slice = overview.assetMix[idx];
                            if (!slice) return;
                            setSelectedMixKey((prev) =>
                              prev === slice.key ? null : slice.key
                            );
                          }}
                        >
                          {overview.assetMix.map((slice) => {
                            const dimmed =
                              focusedMixKey !== null && focusedMixKey !== slice.key;
                            return (
                              <Cell
                                key={slice.key}
                                fill={slice.colorHex}
                                fillOpacity={dimmed ? 0.35 : 1}
                                className="cursor-pointer transition-opacity duration-150 outline-none"
                              />
                            );
                          })}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const slice = payload[0]?.payload as NetWorthMixSlice | undefined;
                            if (!slice) return null;
                            return (
                              <div
                                style={{
                                  backgroundColor: 'var(--pe-chart-tooltip-bg)',
                                  borderColor: 'var(--pe-chart-tooltip-border)',
                                  color: 'var(--pe-chart-tooltip-text)',
                                }}
                                className="rounded-xl border px-3 py-2 text-xs shadow-md space-y-0.5"
                              >
                                <div className="font-semibold flex items-center gap-1.5">
                                  <span
                                    className="w-2 h-2 rounded-xs inline-block shrink-0"
                                    style={{ backgroundColor: slice.colorHex }}
                                  />
                                  {slice.label}
                                </div>
                                <div className="font-mono tabular-nums">
                                  {formatCents(slice.amountCents, currency, language)} ·{' '}
                                  {slice.sharePct}%
                                </div>
                              </div>
                            );
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6">
                      <span className="text-[11px] text-[var(--pe-text-muted)] truncate max-w-full">
                        {focusedMixSlice ? focusedMixSlice.label : nw.totalAssets}
                      </span>
                      <span className="font-display text-sm font-semibold text-[var(--pe-text)] tabular-nums">
                        {formatCents(
                          focusedMixSlice
                            ? focusedMixSlice.amountCents
                            : overview.totalAssetsCents,
                          currency,
                          language
                        )}
                      </span>
                      {focusedMixSlice && (
                        <span className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                          {focusedMixSlice.sharePct}%
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-7 space-y-1 text-xs">
                    {overview.assetMix.map((slice) => {
                      const active = selectedMixKey === slice.key;
                      return (
                        <button
                          key={slice.key}
                          type="button"
                          onClick={() =>
                            setSelectedMixKey((prev) =>
                              prev === slice.key ? null : slice.key
                            )
                          }
                          onMouseEnter={() => setHoveredMixKey(slice.key)}
                          onMouseLeave={() => setHoveredMixKey(null)}
                          className={`min-h-[44px] sm:min-h-0 w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-md text-left transition-colors ${
                            active
                              ? 'bg-[var(--pe-inset)] text-[var(--pe-text)] font-semibold'
                              : 'text-[var(--pe-text-secondary)] hover:bg-[var(--pe-inset)]/60'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-xs shrink-0"
                              style={{ backgroundColor: slice.colorHex }}
                            />
                            <span className="truncate">{slice.label}</span>
                          </span>
                          <span className="font-mono tabular-nums shrink-0 text-[11px] text-[var(--pe-text-muted)]">
                            {formatCents(slice.amountCents, currency, language)} · {slice.sharePct}%
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Comprehensive Asset & Liability Breakdown Table */}
          <div className="lg:col-span-7 space-y-4">
            {/* Table Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="w-3.5 h-3.5 text-[var(--pe-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={nw.searchPh}
                  className="w-full min-h-[44px] sm:min-h-[38px] pl-8 pr-3 py-1.5 text-xs border rounded-lg"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--pe-inset)] border border-[var(--pe-border)]">
                  {(
                    [
                      { id: 'all', label: `${nw.filterAll} (${overview.rows.length})` },
                      { id: 'asset', label: `${nw.filterAssets} (${overview.assetCount})` },
                      {
                        id: 'liability',
                        label: `${nw.filterLiabilities} (${overview.liabilityCount})`,
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setTypeFilter(opt.id);
                        if (opt.id === 'liability') setSelectedMixKey(null);
                      }}
                      className={`min-h-[44px] sm:min-h-[30px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                        typeFilter === opt.id
                          ? 'bg-[var(--pe-surface)] text-[var(--pe-text)] shadow-xs'
                          : 'text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  aria-label={nw.sortLabel}
                  className="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 text-xs border rounded-lg cursor-pointer"
                >
                  <option value="value">{nw.sortValue}</option>
                  <option value="name">{nw.sortName}</option>
                </select>
              </div>
            </div>

            {filteredRows.length === 0 ? (
              <p className="py-8 text-xs text-center text-[var(--pe-text-muted)]">
                {nw.noMatches}
              </p>
            ) : (
              <>
                {/* Desktop Breakdown Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[var(--pe-border)] text-left text-xs text-[var(--pe-text-muted)]">
                        <th className="py-2 pr-3 font-medium">{nw.colItem}</th>
                        <th className="py-2 px-3 font-medium">{nw.colType}</th>
                        <th className="py-2 px-3 font-medium">{nw.colCategory}</th>
                        <th className="py-2 px-3 font-medium text-right">{nw.colShare}</th>
                        <th className="py-2 pl-3 font-medium text-right">{nw.colBalance}</th>
                        <th className="py-2 pl-2 w-20 text-right">
                          <span className="sr-only">{nw.colActions}</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--pe-border)]">
                      {filteredRows.map((row) => {
                        const isLiability = row.itemType === 'liability';
                        const isEditing = row.editable && editingId === row.id;

                        if (isEditing) {
                          return (
                            <tr key={row.key} className="bg-[var(--pe-inset)]/70">
                              <td colSpan={6} className="py-2.5 px-2">
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    void handleSaveEdit(row.id);
                                  }}
                                  className="flex flex-wrap items-center gap-2"
                                >
                                  <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    placeholder={c.balanceSheet.namePh}
                                    className="flex-1 min-w-[140px] min-h-[36px] px-2.5 py-1 text-xs border rounded-lg"
                                    required
                                  />
                                  <input
                                    type="text"
                                    list="kairos-networth-categories"
                                    value={editCategory}
                                    onChange={(e) => setEditCategory(e.target.value)}
                                    placeholder={c.balanceSheet.categoryPh}
                                    className="w-36 min-h-[36px] px-2.5 py-1 text-xs border rounded-lg"
                                    required
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={editAmount}
                                    onChange={(e) => setEditAmount(e.target.value)}
                                    className="w-28 min-h-[36px] px-2.5 py-1 text-xs border rounded-lg tabular-nums"
                                    required
                                  />
                                  <button
                                    type="submit"
                                    disabled={savingEdit}
                                    className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold disabled:opacity-50"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    {c.balanceSheet.save}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    aria-label={nw.cancelEdit}
                                    className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg border border-[var(--pe-border)] text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </form>
                              </td>
                            </tr>
                          );
                        }

                        return (
                          <tr
                            key={row.key}
                            className="hover:bg-[var(--pe-inset)]/60 transition-colors"
                          >
                            <td className="py-2.5 pr-3 min-w-0">
                              <div className="font-medium text-[var(--pe-text)] truncate max-w-[220px]">
                                {row.name}
                              </div>
                              <div className="text-[11px] text-[var(--pe-text-muted)]">
                                {sourceLabel(row.source)}
                              </div>
                            </td>

                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-medium ${
                                  isLiability
                                    ? 'text-[#B45309] dark:text-[#E5B45D]'
                                    : 'text-[var(--pe-accent-teal)]'
                                }`}
                              >
                                {isLiability ? (
                                  <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                                )}
                                {isLiability ? c.balanceSheet.liability : c.balanceSheet.asset}
                              </span>
                            </td>

                            <td className="py-2.5 px-3 text-xs text-[var(--pe-text-secondary)]">
                              {row.category}
                            </td>

                            <td className="py-2.5 px-3 text-right font-mono text-xs text-[var(--pe-text-muted)] tabular-nums">
                              {row.shareOfSidePct}%
                            </td>

                            <td
                              className={`py-2.5 pl-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                                isLiability
                                  ? 'text-[#B45309] dark:text-[#E5B45D]'
                                  : 'text-[var(--pe-text)]'
                              }`}
                            >
                              {isLiability ? '-' : ''}
                              {formatCents(row.amountCents, currency, language)}
                            </td>

                            <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                              {row.editable ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => beginEditRow(row)}
                                    title={nw.editItemAria}
                                    aria-label={nw.editItemAria}
                                    className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[var(--pe-text)] hover:bg-[var(--pe-control)] transition-colors"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteNetWorth(row.id)}
                                    title={c.balanceSheet.deleteItemAria}
                                    aria-label={c.balanceSheet.deleteItemAria}
                                    className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[#B45309] hover:bg-[var(--pe-control)] transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={
                                    row.source === 'portfolio' ? onOpenPortfolio : onOpenSavings
                                  }
                                  title={
                                    row.source === 'portfolio'
                                      ? nw.openPortfolioAria
                                      : nw.openSavingsAria
                                  }
                                  aria-label={
                                    row.source === 'portfolio'
                                      ? nw.openPortfolioAria
                                      : nw.openSavingsAria
                                  }
                                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-md text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)] hover:bg-[var(--pe-control)] transition-colors"
                                >
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-[var(--pe-border-strong)] text-xs font-semibold">
                        <td colSpan={4} className="py-3 pr-3 text-[var(--pe-text)]">
                          {nw.netWorthLabel} ({nw.totalAssets} − {nw.totalLiabilities})
                        </td>
                        <td
                          className={`py-3 pl-3 text-right font-mono text-sm tabular-nums ${
                            isNegativeNetWorth
                              ? 'text-[#B45309] dark:text-[#E5B45D]'
                              : 'text-[var(--pe-accent-teal)]'
                          }`}
                        >
                          {formatCents(overview.netWorthCents, currency, language)}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Mobile Breakdown List */}
                <div className="md:hidden divide-y divide-[var(--pe-border)]">
                  {filteredRows.map((row) => {
                    const isLiability = row.itemType === 'liability';
                    const isEditing = row.editable && editingId === row.id;

                    return (
                      <div key={row.key} className="py-3 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-medium text-sm text-[var(--pe-text)] truncate">
                              {row.name}
                            </div>
                            <div className="text-xs text-[var(--pe-text-muted)] mt-0.5">
                              {isLiability ? c.balanceSheet.liability : c.balanceSheet.asset} ·{' '}
                              {row.category} · {sourceLabel(row.source)}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <div className="text-right mr-1">
                              <div
                                className={`font-mono text-sm font-semibold tabular-nums ${
                                  isLiability
                                    ? 'text-[#B45309] dark:text-[#E5B45D]'
                                    : 'text-[var(--pe-text)]'
                                }`}
                              >
                                {isLiability ? '-' : ''}
                                {formatCents(row.amountCents, currency, language)}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-[var(--pe-text-muted)]">
                                {row.shareOfSidePct}%
                              </div>
                            </div>

                            {row.editable ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    isEditing ? setEditingId(null) : beginEditRow(row)
                                  }
                                  aria-label={nw.editItemAria}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-text)]"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteNetWorth(row.id)}
                                  aria-label={c.balanceSheet.deleteItemAria}
                                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[#B45309]"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={
                                  row.source === 'portfolio' ? onOpenPortfolio : onOpenSavings
                                }
                                aria-label={
                                  row.source === 'portfolio'
                                    ? nw.openPortfolioAria
                                    : nw.openSavingsAria
                                }
                                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--pe-text-muted)] hover:text-[var(--pe-accent-teal)]"
                              >
                                <ArrowUpRight className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        {isEditing && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              void handleSaveEdit(row.id);
                            }}
                            className="flex flex-wrap items-center gap-2 pt-1"
                          >
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="flex-1 min-w-[140px] min-h-[44px] px-2.5 py-1.5 text-xs border rounded-lg"
                              required
                            />
                            <input
                              type="number"
                              min={0}
                              step="0.01"
                              value={editAmount}
                              onChange={(e) => setEditAmount(e.target.value)}
                              className="w-28 min-h-[44px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
                              required
                            />
                            <button
                              type="submit"
                              disabled={savingEdit}
                              className="min-h-[44px] px-3 py-1.5 rounded-lg bg-[#161615] text-white dark:bg-ivory dark:text-navy text-xs font-semibold"
                            >
                              {c.balanceSheet.save}
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </Panel>
  );
};
