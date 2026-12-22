import React, { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Check, ChevronDown, Pencil, Trash2, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { apiRequest } from '../../lib/api.ts';
import { PORTFOLIO_STARTER_TEMPLATES, type TemplateLang } from '../../lib/economic/financeTemplates.ts';
import type { EconomicTranslations } from '../../lib/i18n/bundles/economic.ts';
import { formatCents, todayIso } from '../../lib/utils/format.ts';
import {
  centsToInputValue,
  multiplyCentsByFactor,
  percentageOfCents,
  tryParseMoneyToCents,
} from '../../lib/utils/money.ts';
import type { InvestmentHoldingItem } from '../../types/domain.ts';
import { EmptyBlock, Panel, SectionTitle } from '../ui/Primitives.tsx';

interface EconomicPortfolioTabProps {
  c: EconomicTranslations;
  lang: TemplateLang;
  currency: string;
  portfolioValueCents: number;
  assetTypeLabels: Record<string, string>;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
}

const ALLOCATION_COLORS = [
  'var(--pe-accent-blue)',
  'var(--pe-accent-emerald)',
  'var(--pe-accent-teal)',
  'var(--pe-accent-amber)',
  'var(--pe-text-secondary)',
  'var(--pe-text-muted)',
];

export const EconomicPortfolioTab: React.FC<EconomicPortfolioTabProps> = ({
  c,
  lang,
  currency,
  portfolioValueCents,
  assetTypeLabels,
  onNotice,
  onError,
}) => {
  const { data, setData } = useAuth();
  const { language } = useAppPreferences();

  const [showPortfolioTemplates, setShowPortfolioTemplates] = useState(false);
  const [hName, setHName] = useState('');
  const [hTicker, setHTicker] = useState('');
  const [hType, setHType] = useState<'ETF' | 'Index Fund' | 'Stock' | 'Bond' | 'Cash' | 'Other'>('ETF');
  const [hQty, setHQty] = useState('');
  const [hAvgPrice, setHAvgPrice] = useState('');
  const [hCurrentPrice, setHCurrentPrice] = useState('');
  const [hDate, setHDate] = useState(todayIso());
  const [selectedPortfolioTplId, setSelectedPortfolioTplId] = useState<string>(PORTFOLIO_STARTER_TEMPLATES[0]!.id);
  const [portfolioCapitalInput, setPortfolioCapitalInput] = useState<string>('10000');
  const [applyingPortfolioTpl, setApplyingPortfolioTpl] = useState(false);
  const [editingHoldingId, setEditingHoldingId] = useState<number | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState<string>('');

  if (!data) return null;

  const activePortfolioTemplate =
    PORTFOLIO_STARTER_TEMPLATES.find((tpl) => tpl.id === selectedPortfolioTplId) ?? PORTFOLIO_STARTER_TEMPLATES[0]!;

  const effectivePortfolioCapitalCents = (() => {
    const parsed = tryParseMoneyToCents(portfolioCapitalInput);
    return Math.max(10000, parsed && parsed > 0 ? parsed : 1000000);
  })();

  const handleAddHolding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hName.trim() || !hTicker.trim() || !hQty || Number(hQty) <= 0) return;
    const avgPurchasePriceCents = Math.max(0, tryParseMoneyToCents(hAvgPrice) ?? 0);
    const currentPriceCents = Math.max(0, tryParseMoneyToCents(hCurrentPrice) ?? 0);
    onError(null);
    try {
      const created = await apiRequest<InvestmentHoldingItem>('/api/economic/holdings', {
        method: 'POST',
        body: JSON.stringify({
          assetName: hName.trim(),
          ticker: hTicker.trim().toUpperCase(),
          assetType: hType,
          quantity: Number(hQty),
          avgPurchasePriceCents,
          currentPriceCents,
          purchaseDate: hDate,
        }),
      });
      setData((prev) => (prev ? { ...prev, holdings: [created, ...prev.holdings] } : prev));
      setHName('');
      setHTicker('');
      setHQty('');
      setHAvgPrice('');
      setHCurrentPrice('');
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || c.portfolio.addError);
    }
  };

  const handleApplyPortfolioTemplate = async () => {
    setApplyingPortfolioTpl(true);
    onError(null);
    onNotice(null);
    try {
      const createdList = await Promise.all(
        activePortfolioTemplate.holdings.map((pos) => {
          const allocatedCents = percentageOfCents(effectivePortfolioCapitalCents, pos.weightPct);
          const shares =
            pos.referencePriceCents > 0
              ? Math.max(0.01, Math.round((allocatedCents / pos.referencePriceCents) * 1000) / 1000)
              : 0;
          return apiRequest<InvestmentHoldingItem>('/api/economic/holdings', {
            method: 'POST',
            body: JSON.stringify({
              assetName: pos.assetName,
              ticker: pos.ticker,
              assetType: pos.assetType,
              quantity: shares,
              avgPurchasePriceCents: pos.referencePriceCents,
              currentPriceCents: pos.referencePriceCents,
              purchaseDate: todayIso(),
            }),
          });
        })
      );
      setData((prev) => (prev ? { ...prev, holdings: [...createdList, ...prev.holdings] } : prev));
      onNotice(`${c.portfolio.appliedTemplate}: ${activePortfolioTemplate.names[lang]}`);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || 'Error');
    } finally {
      setApplyingPortfolioTpl(false);
    }
  };

  const handleSaveHoldingPrice = async (holding: InvestmentHoldingItem) => {
    const nextPriceCents = tryParseMoneyToCents(editingPriceValue);
    if (nextPriceCents === null || nextPriceCents < 0) {
      setEditingHoldingId(null);
      return;
    }
    onError(null);
    try {
      const updated = await apiRequest<InvestmentHoldingItem>(`/api/economic/holdings/${holding.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ currentPriceCents: nextPriceCents }),
      });
      setData((prev) =>
        prev ? { ...prev, holdings: prev.holdings.map((h) => (h.id === updated.id ? updated : h)) } : prev
      );
      setEditingHoldingId(null);
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || c.portfolio.updatePriceError);
    }
  };

  const handleDeleteHolding = async (id: number) => {
    onError(null);
    try {
      await apiRequest(`/api/economic/holdings/${id}`, { method: 'DELETE' });
      setData((prev) => (prev ? { ...prev, holdings: prev.holdings.filter((x) => x.id !== id) } : prev));
    } catch (err: unknown) {
      onError((err as { message?: string })?.message || c.portfolio.deleteError);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <Panel className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#161615] dark:text-ivory">
                {c.portfolio.registerTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowPortfolioTemplates((v) => !v)}
                className="min-h-[44px] sm:min-h-0 px-2 sm:px-0 inline-flex items-center gap-1 text-xs font-medium text-teal-deep dark:text-teal-muted hover:underline whitespace-nowrap"
              >
                {c.templatesBtn}
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${showPortfolioTemplates ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {showPortfolioTemplates && (
              <div className="p-3.5 rounded-xl border border-[#E4E2DC] bg-[#F2F0EB] dark:border-[#27272A] dark:bg-[#131316] space-y-3">
                <div className="space-y-1.5">
                  {PORTFOLIO_STARTER_TEMPLATES.map((tpl) => {
                    const active = tpl.id === activePortfolioTemplate.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedPortfolioTplId(tpl.id)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors ${
                          active
                            ? 'bg-teal-deep text-white border-teal-deep dark:bg-teal-muted dark:text-navy dark:border-teal-muted'
                            : 'bg-white border-[#E4E2DC] text-[#161615] dark:bg-[#202024] dark:border-[#27272A] dark:text-ivory'
                        }`}
                      >
                        <div className="text-xs font-semibold">{tpl.names[lang]}</div>
                        <div
                          className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                            active ? 'opacity-90' : 'text-[#5C5B56] dark:text-gray-soft'
                          }`}
                        >
                          {tpl.holdings.map((h) => `${h.ticker} ${h.weightPct}%`).join(' · ')}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#5C5B56] dark:text-gray-soft">
                  {activePortfolioTemplate.descriptions[lang]}
                </p>
                <div className="flex items-end gap-2">
                  <label className="flex-1 block">
                    <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{c.portfolio.investBase}</span>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={portfolioCapitalInput}
                      onChange={(e) => setPortfolioCapitalInput(e.target.value)}
                      className="mt-1 w-full min-h-[44px] sm:min-h-[38px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={applyingPortfolioTpl}
                    onClick={handleApplyPortfolioTemplate}
                    className="min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg bg-teal-deep text-white hover:bg-[#0A624C] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#24A982] text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50"
                  >
                    {applyingPortfolioTpl ? '...' : c.portfolio.applyTemplate}
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleAddHolding} className="space-y-3">
              <input
                type="text"
                required
                value={hName}
                onChange={(e) => setHName(e.target.value)}
                placeholder={c.portfolio.assetNamePh}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={hTicker}
                  onChange={(e) => setHTicker(e.target.value)}
                  placeholder={c.portfolio.tickerPh}
                  className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg uppercase"
                />
                <select
                  value={hType}
                  onChange={(e) =>
                    setHType(e.target.value as 'ETF' | 'Index Fund' | 'Stock' | 'Bond' | 'Cash' | 'Other')
                  }
                  className="min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
                >
                  <option value="ETF">{assetTypeLabels['ETF']}</option>
                  <option value="Index Fund">{assetTypeLabels['Index Fund']}</option>
                  <option value="Stock">{assetTypeLabels['Stock']}</option>
                  <option value="Bond">{assetTypeLabels['Bond']}</option>
                  <option value="Cash">{assetTypeLabels['Cash']}</option>
                  <option value="Other">{assetTypeLabels['Other']}</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="block">
                  <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{c.portfolio.shares}</span>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={hQty}
                    onChange={(e) => setHQty(e.target.value)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-2.5 py-2 text-sm border rounded-lg tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{c.portfolio.avgCost}</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={hAvgPrice}
                    onChange={(e) => setHAvgPrice(e.target.value)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-2.5 py-2 text-sm border rounded-lg tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5C5B56] dark:text-gray-soft">{c.portfolio.currentPrice}</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={hCurrentPrice}
                    onChange={(e) => setHCurrentPrice(e.target.value)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-2.5 py-2 text-sm border rounded-lg tabular-nums"
                  />
                </label>
              </div>
              <input
                type="date"
                value={hDate}
                onChange={(e) => setHDate(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] py-2.5 rounded-lg bg-[#161615] text-white hover:bg-[#2D2C2A] dark:bg-ivory dark:text-navy text-xs font-semibold dark:hover:bg-[#E4E4E7]"
              >
                {c.portfolio.addBtn}
              </button>
            </form>
            <p className="text-[11px] text-[#8E8B82] dark:text-[#71717A] leading-relaxed">
              {c.portfolio.eduNote}
            </p>
          </Panel>
        </div>

        <Panel className="lg:col-span-8 p-6 space-y-5">
          <SectionTitle
            title={c.portfolio.holdingsTitle}
            subtitle={`${c.portfolio.totalValue}: ${formatCents(portfolioValueCents, currency, language)}`}
          />

          {data.holdings.length === 0 ? (
            <EmptyBlock title={c.portfolio.emptyTitle} description={c.portfolio.emptyDesc} />
          ) : (
            <>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.holdings.map((h) => ({
                        name: `${h.ticker} (${assetTypeLabels[h.assetType] || h.assetType})`,
                        valueCents: multiplyCentsByFactor(h.currentPriceCents, h.quantity),
                      }))}
                      dataKey="valueCents"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                    >
                      {data.holdings.map((h, i) => (
                        <Cell key={h.id} fill={ALLOCATION_COLORS[i % ALLOCATION_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--pe-chart-tooltip-bg)',
                        borderColor: 'var(--pe-chart-tooltip-border)',
                        color: 'var(--pe-chart-tooltip-text)',
                        borderRadius: '10px',
                      }}
                      itemStyle={{ color: 'var(--pe-chart-tooltip-text)' }}
                      formatter={(v: unknown) => formatCents(Number(v ?? 0), currency, language)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="md:hidden divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                {data.holdings.map((h) => {
                  const valCents = multiplyCentsByFactor(h.currentPriceCents, h.quantity);
                  const costCents = multiplyCentsByFactor(h.avgPurchasePriceCents, h.quantity);
                  const plCents = valCents - costCents;
                  const weight = portfolioValueCents > 0 ? (valCents / portfolioValueCents) * 100 : 0;
                  const isEditing = editingHoldingId === h.id;
                  return (
                    <div key={h.id} className="py-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-medium text-sm text-[#161615] dark:text-ivory">
                            {h.ticker}{' '}
                            <span className="text-xs font-normal text-[#5C5B56] dark:text-gray-soft">
                              · {weight.toFixed(1)}%
                            </span>
                          </div>
                          <div className="text-xs text-[#5C5B56] dark:text-gray-soft truncate">
                            {h.assetName} · {h.quantity} @ {formatCents(h.currentPriceCents, currency, language)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <div className="text-right font-mono tabular-nums">
                            <div className="text-sm font-semibold text-[#161615] dark:text-ivory">
                              {formatCents(valCents, currency, language)}
                            </div>
                            <div
                              className={`text-xs ${
                                plCents >= 0
                                  ? 'text-[#15803D] dark:text-[#3DD68C]'
                                  : 'text-[#B45309] dark:text-amber-accent'
                              }`}
                            >
                              {plCents >= 0 ? '+' : ''}
                              {formatCents(plCents, currency, language)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingHoldingId(h.id);
                              setEditingPriceValue(centsToInputValue(h.currentPriceCents));
                            }}
                            aria-label={c.portfolio.editPrice}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5C5B56] hover:text-teal-deep dark:text-gray-soft dark:hover:text-teal-muted"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHolding(h.id)}
                            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                            aria-label={c.portfolio.deleteHoldingAria}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {isEditing && (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={editingPriceValue}
                            onChange={(e) => setEditingPriceValue(e.target.value)}
                            className="flex-1 min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 text-xs font-mono border rounded-lg tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveHoldingPrice(h)}
                            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] px-3 py-1.5 rounded-lg bg-teal-deep text-white text-xs font-semibold inline-flex items-center justify-center"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingHoldingId(null)}
                            className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] px-2.5 py-1.5 rounded-lg border border-[#E4E2DC] dark:border-[#27272A] text-xs inline-flex items-center justify-center"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E2DC] dark:border-[#27272A] text-left text-xs text-[#5C5B56] dark:text-gray-soft">
                      <th className="py-2 font-medium">{c.portfolio.asset}</th>
                      <th className="py-2 font-medium text-right">{c.portfolio.qty}</th>
                      <th className="py-2 font-medium text-right">{c.portfolio.currentPrice}</th>
                      <th className="py-2 font-medium text-right">{c.portfolio.marketValue}</th>
                      <th className="py-2 font-medium text-right">{c.portfolio.weight}</th>
                      <th className="py-2 font-medium text-right">{c.portfolio.unrealizedPl}</th>
                      <th className="py-2 w-14"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E2DC] dark:divide-[#27272A]">
                    {data.holdings.map((h) => {
                      const valCents = multiplyCentsByFactor(h.currentPriceCents, h.quantity);
                      const costCents = multiplyCentsByFactor(h.avgPurchasePriceCents, h.quantity);
                      const plCents = valCents - costCents;
                      const weight = portfolioValueCents > 0 ? (valCents / portfolioValueCents) * 100 : 0;
                      const isEditing = editingHoldingId === h.id;
                      return (
                        <tr key={h.id} className="hover:bg-[#F2F0EB] dark:hover:bg-[#202024]">
                          <td className="py-2.5">
                            <div className="font-medium text-[#161615] dark:text-ivory">{h.ticker}</div>
                            <div className="text-xs text-[#5C5B56] dark:text-gray-soft">
                              {h.assetName} · {assetTypeLabels[h.assetType] || h.assetType}
                            </div>
                          </td>
                          <td className="py-2.5 text-right font-mono tabular-nums text-[#5C5B56] dark:text-[#A1A1AA]">
                            {h.quantity}
                          </td>
                          <td className="py-2.5 text-right font-mono tabular-nums text-[#5C5B56] dark:text-[#A1A1AA]">
                            {isEditing ? (
                              <div className="inline-flex items-center gap-1 justify-end">
                                <input
                                  type="number"
                                  step="0.01"
                                  min={0}
                                  value={editingPriceValue}
                                  onChange={(e) => setEditingPriceValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveHoldingPrice(h);
                                    if (e.key === 'Escape') setEditingHoldingId(null);
                                  }}
                                  autoFocus
                                  className="w-20 px-2 py-1 text-xs font-mono border border-teal-deep dark:border-teal-muted rounded tabular-nums text-right"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveHoldingPrice(h)}
                                  className="text-[#15803D] dark:text-[#3DD68C]"
                                  aria-label={c.portfolio.savePriceAria}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingHoldingId(h.id);
                                  setEditingPriceValue(centsToInputValue(h.currentPriceCents));
                                }}
                                title={c.portfolio.editPrice}
                                className="hover:text-teal-deep dark:hover:text-teal-muted underline decoration-dotted underline-offset-2"
                              >
                                {formatCents(h.currentPriceCents, currency, language)}
                              </button>
                            )}
                          </td>
                          <td className="py-2.5 text-right font-mono font-medium tabular-nums text-[#161615] dark:text-ivory">
                            {formatCents(valCents, currency, language)}
                          </td>
                          <td className="py-2.5 text-right font-mono text-xs tabular-nums text-[#5C5B56] dark:text-[#A1A1AA]">
                            {weight.toFixed(1)}%
                          </td>
                          <td
                            className={`py-2.5 text-right font-mono tabular-nums ${
                              plCents >= 0 ? 'text-[#15803D] dark:text-[#3DD68C]' : 'text-[#B45309] dark:text-amber-accent'
                            }`}
                          >
                            {plCents >= 0 ? '+' : ''}
                            {formatCents(plCents, currency, language)}
                          </td>
                          <td className="py-2.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingHoldingId(h.id);
                                  setEditingPriceValue(centsToInputValue(h.currentPriceCents));
                                }}
                                title={c.portfolio.editPrice}
                                aria-label={c.portfolio.editPrice}
                                className="text-[#5C5B56] hover:text-teal-deep dark:text-gray-soft dark:hover:text-teal-muted"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteHolding(h.id)}
                                className="text-[#5C5B56] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory"
                                aria-label={c.portfolio.deleteHoldingAria}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
};
