import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Crown, Lock, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useAppPreferences } from '../../contexts/AppPreferencesContext.tsx';
import { useBilling } from '../../contexts/BillingContext.tsx';
import {
  type ContributionFrequency,
  type ContributionTiming,
  simulateFinancialIndependence,
  simulateInvestment,
  simulateScenarios,
} from '../../lib/calculations/investment.ts';
import { formatCents, formatCompactCents } from '../../lib/utils/format.ts';
import { centsToInputValue, parseMoneyToCents } from '../../lib/utils/money.ts';
import { Panel } from '../ui/Primitives.tsx';

interface InvestmentSimulatorProps {
  currency?: string;
  compact?: boolean;
  defaultNetWorthCents?: number;
  defaultMonthlyInvestmentCents?: number;
}

const ASSET_PRESETS: Array<{
  assetType: string;
  illustrativeReturn: number;
  fee: number;
}> = [
  { assetType: 'ETF', illustrativeReturn: 8.0, fee: 0.03 },
  { assetType: 'Index Fund', illustrativeReturn: 7.2, fee: 0.12 },
  { assetType: 'Stock', illustrativeReturn: 9.0, fee: 0.0 },
  { assetType: 'Bond', illustrativeReturn: 4.5, fee: 0.08 },
  { assetType: 'Cash', illustrativeReturn: 3.5, fee: 0.0 },
  { assetType: 'Other', illustrativeReturn: 6.5, fee: 0.2 },
];

export const InvestmentSimulator: React.FC<InvestmentSimulatorProps> = ({
  currency = 'USD',
  compact = false,
  defaultNetWorthCents = 2500000,
  defaultMonthlyInvestmentCents = 50000,
}) => {
  const { data } = useAuth();
  const { language, t } = useAppPreferences();
  const { openPaywall } = useBilling();
  const s = t.economic.simulator;
  const isPro = compact || data?.profile.planTier === 'pro';
  const [mode, setMode] = useState<'projection' | 'scenarios' | 'fi'>('projection');

  const [selectedPreset, setSelectedPreset] = useState(0);
  const [initialInvestmentInput, setInitialInvestmentInput] = useState('0');
  const [monthlyContributionInput, setMonthlyContributionInput] = useState(() =>
    centsToInputValue(defaultMonthlyInvestmentCents)
  );
  const [years, setYears] = useState(30);
  const [annualReturnPct, setAnnualReturnPct] = useState(8);
  const [annualFeePct, setAnnualFeePct] = useState(0.03);
  const [inflationPct, setInflationPct] = useState(2.5);
  const [taxOnGainsPct, setTaxOnGainsPct] = useState(0);
  const [frequency, setFrequency] = useState<ContributionFrequency>('monthly');
  const [timing, setTiming] = useState<ContributionTiming>('end');

  // Custom scenario offsets
  const [conservativeReturn, setConservativeReturn] = useState(5.5);
  const [optimisticReturn, setOptimisticReturn] = useState(10.5);

  // FI Simulator inputs (string boundary values converted to cents before simulation)
  const [fiNetWorthInput, setFiNetWorthInput] = useState(() =>
    centsToInputValue(defaultNetWorthCents)
  );
  const [fiAnnualSpendingInput, setFiAnnualSpendingInput] = useState('42000');
  const [fiMonthlyInvestInput, setFiMonthlyInvestInput] = useState('1200');
  const [fiCurrentAge, setFiCurrentAge] = useState(28);
  const [fiTargetAge, setFiTargetAge] = useState(50);
  const [fiSwr, setFiSwr] = useState(4.0);

  const initialInvestmentCents = Math.max(0, parseMoneyToCents(initialInvestmentInput));
  const monthlyContributionCents = Math.max(0, parseMoneyToCents(monthlyContributionInput));
  const fiNetWorthCents = Math.max(0, parseMoneyToCents(fiNetWorthInput));
  const fiAnnualSpendingCents = Math.max(0, parseMoneyToCents(fiAnnualSpendingInput));
  const fiMonthlyInvestCents = Math.max(0, parseMoneyToCents(fiMonthlyInvestInput));

  const handlePresetChange = (idx: number) => {
    setSelectedPreset(idx);
    const preset = ASSET_PRESETS[idx] ?? ASSET_PRESETS[0];
    if (!preset) return;
    setAnnualReturnPct(preset.illustrativeReturn);
    setAnnualFeePct(preset.fee);
    setConservativeReturn(Math.max(-10, Number((preset.illustrativeReturn - 2.5).toFixed(1))));
    setOptimisticReturn(Number((preset.illustrativeReturn + 2.5).toFixed(1)));
  };

  const result = useMemo(
    () =>
      simulateInvestment({
        initialInvestmentCents,
        monthlyContributionCents,
        years,
        annualReturnPct,
        annualFeePct,
        inflationPct,
        taxOnGainsPct,
        contributionFrequency: frequency,
        contributionTiming: timing,
      }),
    [initialInvestmentCents, monthlyContributionCents, years, annualReturnPct, annualFeePct, inflationPct, taxOnGainsPct, frequency, timing]
  );

  const scenarios = useMemo(
    () =>
      simulateScenarios(
        {
          initialInvestmentCents,
          monthlyContributionCents,
          years,
          annualReturnPct,
          annualFeePct,
          inflationPct,
          taxOnGainsPct,
          contributionFrequency: frequency,
          contributionTiming: timing,
        },
        conservativeReturn,
        optimisticReturn
      ),
    [initialInvestmentCents, monthlyContributionCents, years, annualReturnPct, annualFeePct, inflationPct, taxOnGainsPct, frequency, timing, conservativeReturn, optimisticReturn]
  );

  const fiResult = useMemo(
    () =>
      simulateFinancialIndependence({
        currentNetWorthCents: fiNetWorthCents,
        annualSpendingCents: fiAnnualSpendingCents,
        monthlyInvestmentCents: fiMonthlyInvestCents,
        expectedAnnualReturnPct: annualReturnPct,
        inflationPct,
        safeWithdrawalRatePct: fiSwr,
        currentAge: fiCurrentAge,
        targetFiAge: fiTargetAge,
      }),
    [fiNetWorthCents, fiAnnualSpendingCents, fiMonthlyInvestCents, annualReturnPct, inflationPct, fiSwr, fiCurrentAge, fiTargetAge]
  );

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#161615] dark:text-ivory">
              {s.heading}
            </h3>
            <p className="text-sm text-[#6B6A64] dark:text-gray-soft">
              {s.subheading}
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#202024] dark:border-[#27272A] rounded-lg overflow-x-auto scrollbar-hide max-w-full">
            <button
              type="button"
              onClick={() => setMode('projection')}
              className={`px-3.5 py-2 min-h-[44px] sm:min-h-[40px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'projection'
                  ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy shadow-xs'
                  : 'text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {s.modeCompound}
            </button>
            <button
              type="button"
              onClick={() => setMode('scenarios')}
              className={`px-3.5 py-2 min-h-[44px] sm:min-h-[40px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                mode === 'scenarios'
                  ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy shadow-xs'
                  : 'text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {!isPro && <Lock className="w-3 h-3 opacity-80" />}
              <span>{s.modeScenarios}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('fi')}
              className={`px-3.5 py-2 min-h-[44px] sm:min-h-[40px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                mode === 'fi'
                  ? 'bg-[#161615] text-white dark:bg-ivory dark:text-navy shadow-xs'
                  : 'text-[#6B6A64] hover:text-[#161615] dark:text-gray-soft dark:hover:text-ivory'
              }`}
            >
              {!isPro && <Lock className="w-3 h-3 opacity-80" />}
              <span>{s.modeFi}</span>
            </button>
          </div>
        </div>
      )}

      {!compact && !isPro && (mode === 'scenarios' || mode === 'fi') ? (
        <Panel className="p-6 sm:p-8 border border-teal-deep/30 dark:border-teal-muted/30 bg-gradient-to-br from-[#F8F7F4] to-[#E8F5F0]/55 dark:from-[#18181B] dark:to-[#13251E]/60">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <Crown className="w-4 h-4" />
              <span>{s.proLabel}</span>
            </div>
            <h4 className="font-display text-lg sm:text-xl font-bold text-[#161615] dark:text-ivory">
              {mode === 'fi' ? s.fiGateTitle : s.scenariosGateTitle}
            </h4>
            <p className="text-xs sm:text-sm text-[#5C5B56] dark:text-[#A1A1AA] leading-relaxed">
              {mode === 'fi' ? s.fiGateDesc : s.scenariosGateDesc}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => openPaywall('analytics')}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-deep text-white hover:bg-[#0A634D] dark:bg-teal-muted dark:text-navy dark:hover:bg-[#22AA81] text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>{s.unlockCta}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('projection')}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E4E2DC] bg-white text-[#454542] hover:text-[#161615] dark:border-[#27272A] dark:bg-[#141417] dark:text-graphite text-xs font-medium whitespace-nowrap"
              >
                {s.backToCompound}
              </button>
            </div>
          </div>
        </Panel>
      ) : mode === 'fi' && !compact ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Panel className="lg:col-span-4 p-5 space-y-4">
            <h4 className="font-display text-sm font-semibold text-[#161615] dark:text-ivory">
              {s.fiInputsTitle}
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.currentNetWorth}
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={fiNetWorthInput}
                  onChange={(e) => setFiNetWorthInput(e.target.value)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.annualSpending}
                </span>
                <input
                  type="number"
                  min={1000}
                  step="0.01"
                  value={fiAnnualSpendingInput}
                  onChange={(e) => setFiAnnualSpendingInput(e.target.value)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.monthlyInvested}
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={fiMonthlyInvestInput}
                  onChange={(e) => setFiMonthlyInvestInput(e.target.value)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.withdrawalRatePct}
                </span>
                <input
                  type="number"
                  step="0.25"
                  min={2}
                  max={8}
                  value={fiSwr}
                  onChange={(e) => setFiSwr(Number(e.target.value) || 4)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.currentAge}
                </span>
                <input
                  type="number"
                  min={16}
                  max={80}
                  value={fiCurrentAge}
                  onChange={(e) => setFiCurrentAge(Number(e.target.value) || 25)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.targetFiAge}
                </span>
                <input
                  type="number"
                  min={fiCurrentAge + 1}
                  max={90}
                  value={fiTargetAge}
                  onChange={(e) => setFiTargetAge(Number(e.target.value) || 50)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
            </div>
            <div className="pt-2 border-t border-[#E4E2DC] dark:border-[#27272A] text-xs text-[#6B6A64] dark:text-gray-soft space-y-1">
              <div>
                {s.assumedNominalReturn}{' '}
                <span className="font-mono text-[#161615] dark:text-ivory">{annualReturnPct}%</span> ·{' '}
                {s.inflationLabel}{' '}
                <span className="font-mono text-[#161615] dark:text-ivory">{inflationPct}%</span>
              </div>
              <div>
                {s.realReturnLabel}{' '}
                <span className="font-mono text-[#161615] dark:text-ivory">
                  {fiResult.realAnnualReturnPct}%/{s.yearShort}
                </span>
              </div>
            </div>
          </Panel>

          <Panel className="lg:col-span-8 p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#E4E2DC] dark:border-[#27272A] pb-4">
              <div>
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.estimatedFiTarget}
                </div>
                <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums mt-1">
                  {formatCents(fiResult.fiTargetNumberCents, currency, language)}
                </div>
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft mt-0.5">
                  {s.basedOnWithdrawalPrefix} {fiSwr}{s.basedOnWithdrawalSuffix}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.projectedFiTimeline}
                </div>
                <div className="font-display text-xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums mt-1">
                  {fiResult.projectedYearsToFi !== null
                    ? `${fiResult.projectedYearsToFi} ${s.yearsWord} (${s.ageWord} ${fiResult.projectedFiAge})`
                    : s.beyond65}
                </div>
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft mt-0.5">
                  {s.todayPurchasingPower}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.monthlyNeededForAge} {fiTargetAge})
                </div>
                <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums mt-1">
                  {formatCents(fiResult.monthlyRequiredForTargetAgeCents, currency, language)}/{s.monthShort}
                </div>
                <div className="text-xs text-[#6B6A64] dark:text-gray-soft mt-0.5">
                  {fiResult.onTrackForTargetAge ? s.onTrackPace : s.aboveCurrentContribution}
                </div>
              </div>
            </div>

            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={fiResult.yearlyPath} margin={{ top: 10, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                  <XAxis
                    dataKey="age"
                    tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                    tickFormatter={(v) => `${s.ageWord} ${v}`}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                    tickFormatter={(v) => formatCompactCents(Number(v), currency, language)}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--pe-chart-tooltip-bg)',
                      borderColor: 'var(--pe-chart-tooltip-border)',
                      color: 'var(--pe-chart-tooltip-text)',
                      borderRadius: '12px',
                    }}
                    formatter={(val: any) => formatCents(Number(val), currency, language)}
                    labelFormatter={(label) => `${s.ageWord} ${label}`}
                  />
                  <Area
                    type="monotone"
                    dataKey="projectedRealNetWorthCents"
                    name={s.projectedRealNetWorth}
                    stroke="var(--pe-accent-emerald)"
                    fill="var(--pe-accent-emerald)"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="fiTargetCents"
                    name={s.targetPortfolioSize}
                    stroke="var(--pe-accent-amber)"
                    fill="none"
                    strokeDasharray="4 4"
                    strokeWidth={1.75}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-[#6B6A64] dark:text-gray-soft">
              {s.fiDisclaimer}
            </p>
          </Panel>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Panel className="lg:col-span-4 p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#6B6A64] dark:text-gray-soft">
                {s.assetClassLabel}
              </label>
              <select
                value={selectedPreset}
                onChange={(e) => handlePresetChange(Number(e.target.value))}
                className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg"
              >
                {ASSET_PRESETS.map((p, idx) => (
                  <option key={p.assetType} value={idx}>
                    {s.presetLabels[idx] ?? p.assetType}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.initialInvestment}
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={initialInvestmentInput}
                  onChange={(e) => setInitialInvestmentInput(e.target.value)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.monthlyContribution}
                </span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={monthlyContributionInput}
                  onChange={(e) => setMonthlyContributionInput(e.target.value)}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6B6A64] dark:text-gray-soft">{s.horizon}</span>
                <span className="font-mono font-medium text-[#161615] dark:text-ivory tabular-nums">
                  {years} {s.yearsFull}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={45}
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="mt-1.5 w-full min-h-[44px] sm:min-h-0 accent-teal-deep dark:accent-teal-muted"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-[#6B6A64] dark:text-gray-soft">
                  {s.hypotheticalAnnualReturn}
                </span>
                <span className="font-mono font-medium text-[#161615] dark:text-ivory tabular-nums">{annualReturnPct.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min={-5}
                max={15}
                step={0.5}
                value={annualReturnPct}
                onChange={(e) => setAnnualReturnPct(Number(e.target.value))}
                className="mt-1.5 w-full min-h-[44px] sm:min-h-0 accent-teal-deep dark:accent-teal-muted"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.annualFeePct}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  max={5}
                  value={annualFeePct}
                  onChange={(e) => setAnnualFeePct(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                  {s.inflationPct}
                </span>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={15}
                  value={inflationPct}
                  onChange={(e) => setInflationPct(Math.max(0, Number(e.target.value) || 0))}
                  className="mt-1 w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 text-sm border rounded-lg tabular-nums"
                />
              </label>
            </div>

            {!compact && (
              <div className="grid grid-cols-3 gap-2 pt-1">
                <label className="block">
                  <span className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                    {s.frequencyLabel}
                  </span>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as ContributionFrequency)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[36px] px-2 py-1.5 text-xs border rounded-lg"
                  >
                    <option value="monthly">{s.freqMonthly}</option>
                    <option value="quarterly">{s.freqQuarterly}</option>
                    <option value="annual">{s.freqAnnual}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                    {s.timingLabel}
                  </span>
                  <select
                    value={timing}
                    onChange={(e) => setTiming(e.target.value as ContributionTiming)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[36px] px-2 py-1.5 text-xs border rounded-lg"
                  >
                    <option value="end">{s.timingEnd}</option>
                    <option value="beginning">{s.timingBeginning}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                    {s.gainsTaxPct}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={45}
                    value={taxOnGainsPct}
                    onChange={(e) => setTaxOnGainsPct(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[36px] px-2 py-1.5 text-xs border rounded-lg tabular-nums"
                  />
                </label>
              </div>
            )}

            {mode === 'scenarios' && !compact && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E4E2DC] dark:border-[#27272A]">
                <label className="block">
                  <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                    {s.conservativePct}
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={conservativeReturn}
                    onChange={(e) => setConservativeReturn(Number(e.target.value) || 0)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-[#6B6A64] dark:text-gray-soft">
                    {s.optimisticPct}
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={optimisticReturn}
                    onChange={(e) => setOptimisticReturn(Number(e.target.value) || 0)}
                    className="mt-1 w-full min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 text-xs border rounded-lg tabular-nums"
                  />
                </label>
              </div>
            )}
          </Panel>

          <Panel className="lg:col-span-8 p-5 space-y-5">
            {mode === 'scenarios' && !compact ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-[#E4E2DC] dark:border-[#27272A] pb-4">
                  <div className="p-3 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A]">
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                      {s.conservativeLabel} ({conservativeReturn}%)
                    </div>
                    <div className="font-display text-xl font-bold text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums mt-1">
                      {formatCents(scenarios.conservative.finalNominalValueCents, currency, language)}
                    </div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft tabular-nums mt-0.5">
                      {s.realPrefix} {formatCents(scenarios.conservative.finalRealValueCents, currency, language)}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#EFF6FF] border border-[#2563EB] dark:bg-[#202024] dark:border-[#60A5FA]">
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">{s.baseLabel} ({annualReturnPct}%)</div>
                    <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums mt-1">
                      {formatCents(scenarios.base.finalNominalValueCents, currency, language)}
                    </div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft tabular-nums mt-0.5">
                      {s.realPrefix} {formatCents(scenarios.base.finalRealValueCents, currency, language)}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F2F0EB] border border-[#E4E2DC] dark:bg-[#141417] dark:border-[#27272A]">
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                      {s.optimisticLabel} ({optimisticReturn}%)
                    </div>
                    <div className="font-display text-xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums mt-1">
                      {formatCents(scenarios.optimistic.finalNominalValueCents, currency, language)}
                    </div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft tabular-nums mt-0.5">
                      {s.realPrefix} {formatCents(scenarios.optimistic.finalRealValueCents, currency, language)}
                    </div>
                  </div>
                </div>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={scenarios.base.yearlySeries.map((pt, i) => ({
                        year: pt.year,
                        conservativeCents: scenarios.conservative.yearlySeries[i]?.nominalPortfolioValueCents ?? 0,
                        baseCents: pt.nominalPortfolioValueCents,
                        optimisticCents: scenarios.optimistic.yearlySeries[i]?.nominalPortfolioValueCents ?? 0,
                      }))}
                      margin={{ top: 10, right: 16, left: 8, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                        tickFormatter={(v) => `${s.yrShort} ${v}`}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                        tickFormatter={(v) => formatCompactCents(Number(v), currency, language)}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--pe-chart-tooltip-bg)',
                          borderColor: 'var(--pe-chart-tooltip-border)',
                          color: 'var(--pe-chart-tooltip-text)',
                          borderRadius: '12px',
                        }}
                        formatter={(v: any) => formatCents(Number(v), currency, language)}
                        labelFormatter={(l) => `${s.yearAxis} ${l}`}
                      />
                      <Legend wrapperStyle={{ fontSize: 12, color: 'var(--pe-text-secondary)' }} />
                      <Area
                        type="monotone"
                        dataKey="optimisticCents"
                        name={s.optimisticNominal}
                        stroke="var(--pe-accent-emerald)"
                        fill="var(--pe-accent-emerald)"
                        fillOpacity={0.14}
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="baseCents"
                        name={s.baseNominal}
                        stroke="var(--pe-text)"
                        fill="var(--pe-accent-blue)"
                        fillOpacity={0.12}
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="conservativeCents"
                        name={s.conservativeNominal}
                        stroke="var(--pe-text-muted)"
                        fill="none"
                        strokeDasharray="4 4"
                        strokeWidth={1.75}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-[#E4E2DC] dark:border-[#27272A] pb-4">
                  <div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                      {s.projectedNominalValue}
                    </div>
                    <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums mt-1">
                      {formatCents(result.finalNominalValueCents, currency, language)}
                    </div>
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                      {s.futureNominalValue}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                      {s.inflationAdjustedRealValue}
                    </div>
                    <div className="font-display text-xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums mt-1">
                      {formatCents(result.finalRealValueCents, currency, language)}
                    </div>
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                      {s.todayPurchasingPower}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                      {s.totalContributions}
                    </div>
                    <div className="font-display text-xl font-bold text-[#5C5B56] dark:text-[#A1A1AA] tabular-nums mt-1">
                      {formatCents(result.totalContributionsCents, currency, language)}
                    </div>
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                      {s.principalDeposited}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#6B6A64] dark:text-gray-soft">
                      {s.estimatedNominalGains}
                    </div>
                    <div className="font-display text-xl font-bold text-[#161615] dark:text-ivory tabular-nums mt-1">
                      {formatCents(result.estimatedNominalGainsCents, currency, language)}
                    </div>
                    <div className="text-[11px] text-[#6B6A64] dark:text-gray-soft">
                      {s.feeDragEst}{' '}
                      {formatCents(result.estimatedFeesDragCents, currency, language)}
                    </div>
                  </div>
                </div>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.yearlySeries} margin={{ top: 10, right: 16, left: 8, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--pe-chart-grid)" />
                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                        tickFormatter={(v) => `${s.yrShort} ${v}`}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: 'var(--pe-chart-tick)' }}
                        tickFormatter={(v) => formatCompactCents(Number(v), currency, language)}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--pe-chart-tooltip-bg)',
                          borderColor: 'var(--pe-chart-tooltip-border)',
                          color: 'var(--pe-chart-tooltip-text)',
                          borderRadius: '12px',
                        }}
                        formatter={(val: any) => formatCents(Number(val), currency, language)}
                        labelFormatter={(label) => `${s.yearAxis} ${label}`}
                      />
                      <Legend wrapperStyle={{ fontSize: 12, color: 'var(--pe-text-secondary)' }} />
                      <Area
                        type="monotone"
                        dataKey="nominalPortfolioValueCents"
                        name={s.nominalPortfolioSeries}
                        stroke="var(--pe-text)"
                        fill="var(--pe-accent-blue)"
                        fillOpacity={0.14}
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="realPortfolioValueCents"
                        name={s.realPurchasingPowerSeries}
                        stroke="var(--pe-accent-emerald)"
                        fill="var(--pe-accent-emerald)"
                        fillOpacity={0.14}
                        strokeWidth={2}
                      />
                      <Area
                        type="monotone"
                        dataKey="totalContributionsCents"
                        name={s.totalContributionsSeries}
                        stroke="var(--pe-accent-amber)"
                        fill="var(--pe-accent-amber)"
                        fillOpacity={0.1}
                        strokeDasharray="4 4"
                        strokeWidth={1.75}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            <p className="text-xs text-[#6B6A64] dark:text-gray-soft">
              {s.projectionDisclaimer}
            </p>
          </Panel>
        </div>
      )}
    </div>
  );
};
