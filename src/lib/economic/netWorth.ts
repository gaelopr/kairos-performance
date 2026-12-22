import type {
  InvestmentHoldingItem,
  NetWorthItem,
  SavingsGoalItem,
} from '../../types/domain.ts';
import { addCents, multiplyCentsByFactor, sumCents } from '../utils/money.ts';

export type NetWorthItemSource = 'manual' | 'portfolio' | 'savings';

export interface NetWorthBreakdownRow {
  key: string;
  id: number;
  source: NetWorthItemSource;
  itemType: 'asset' | 'liability';
  name: string;
  category: string;
  amountCents: number;
  shareOfSidePct: number;
  editable: boolean;
}

export interface NetWorthMixSlice {
  key: string;
  label: string;
  amountCents: number;
  sharePct: number;
  itemCount: number;
  colorHex: string;
}

export interface NetWorthOverview {
  totalAssetsCents: number;
  totalLiabilitiesCents: number;
  netWorthCents: number;
  manualAssetsCents: number;
  manualLiabilitiesCents: number;
  portfolioValueCents: number;
  savingsValueCents: number;
  liquidBufferCents: number;
  runwayMonths: number | null;
  debtToAssetPct: number;
  equityPct: number;
  assetShareOfGrossPct: number;
  liabilityShareOfGrossPct: number;
  assetCount: number;
  liabilityCount: number;
  rows: NetWorthBreakdownRow[];
  assetMix: NetWorthMixSlice[];
  liabilityMix: NetWorthMixSlice[];
}

const ASSET_MIX_PALETTE = [
  '#0D7A5F',
  '#2563EB',
  '#16A34A',
  '#0891B2',
  '#7C3AED',
  '#64748B',
  '#0284C7',
];

const LIABILITY_MIX_PALETTE = [
  '#D97706',
  '#DC2626',
  '#EA580C',
  '#B45309',
  '#64748B',
];

const LIQUID_CATEGORY_RE = /cash|checking|saving|efectivo|corriente|ahorro|liquid|tagesgeld|livret|conta|conto/i;

export function isLiquidNetWorthItem(item: Pick<NetWorthItem, 'itemType' | 'category' | 'name'>): boolean {
  return item.itemType === 'asset' && LIQUID_CATEGORY_RE.test(`${item.category} ${item.name}`);
}

export function computeNetWorthOverview(params: {
  netWorthItems: ReadonlyArray<NetWorthItem>;
  holdings: ReadonlyArray<InvestmentHoldingItem>;
  savingsGoals: ReadonlyArray<SavingsGoalItem>;
  monthlyExpensesCents?: number;
  portfolioCategoryLabel: string;
  savingsCategoryLabel: string;
}): NetWorthOverview {
  const {
    netWorthItems,
    holdings,
    savingsGoals,
    monthlyExpensesCents = 0,
    portfolioCategoryLabel,
    savingsCategoryLabel,
  } = params;

  const manualAssets = netWorthItems.filter((i) => i.itemType === 'asset');
  const manualLiabilities = netWorthItems.filter((i) => i.itemType === 'liability');

  const manualAssetsCents = sumCents(manualAssets.map((i) => i.amountCents));
  const manualLiabilitiesCents = sumCents(manualLiabilities.map((i) => i.amountCents));

  const holdingRows: Array<Omit<NetWorthBreakdownRow, 'shareOfSidePct'>> = holdings
    .map((h) => ({
      key: `portfolio-${h.id}`,
      id: h.id,
      source: 'portfolio' as const,
      itemType: 'asset' as const,
      name: h.ticker ? `${h.assetName} (${h.ticker})` : h.assetName,
      category: portfolioCategoryLabel,
      amountCents: multiplyCentsByFactor(h.currentPriceCents, h.quantity),
      editable: false,
    }))
    .filter((row) => row.amountCents > 0);

  const savingsRows: Array<Omit<NetWorthBreakdownRow, 'shareOfSidePct'>> = savingsGoals
    .map((g) => ({
      key: `savings-${g.id}`,
      id: g.id,
      source: 'savings' as const,
      itemType: 'asset' as const,
      name: g.name,
      category: savingsCategoryLabel,
      amountCents: g.currentAmountCents,
      editable: false,
    }))
    .filter((row) => row.amountCents > 0);

  const manualRows: Array<Omit<NetWorthBreakdownRow, 'shareOfSidePct'>> = netWorthItems.map((i) => ({
    key: `manual-${i.id}`,
    id: i.id,
    source: 'manual' as const,
    itemType: i.itemType,
    name: i.name,
    category: i.category,
    amountCents: i.amountCents,
    editable: true,
  }));

  const portfolioValueCents = sumCents(
    holdings.map((h) => multiplyCentsByFactor(h.currentPriceCents, h.quantity))
  );
  const savingsValueCents = sumCents(savingsGoals.map((g) => g.currentAmountCents));

  const totalAssetsCents = addCents(
    addCents(manualAssetsCents, portfolioValueCents),
    savingsValueCents
  );
  const totalLiabilitiesCents = manualLiabilitiesCents;
  const netWorthCents = totalAssetsCents - totalLiabilitiesCents;

  const liquidManualCents = sumCents(
    netWorthItems.filter(isLiquidNetWorthItem).map((i) => i.amountCents)
  );
  const liquidBufferCents = addCents(liquidManualCents, savingsValueCents);
  const runwayMonths =
    monthlyExpensesCents > 0
      ? Math.round((liquidBufferCents / monthlyExpensesCents) * 10) / 10
      : null;

  const debtToAssetPct =
    totalAssetsCents > 0 ? Math.round((totalLiabilitiesCents / totalAssetsCents) * 100) : 0;
  const equityPct =
    totalAssetsCents > 0
      ? Math.round((netWorthCents / totalAssetsCents) * 100)
      : totalLiabilitiesCents > 0
        ? -100
        : 0;

  const grossVolumeCents = addCents(totalAssetsCents, totalLiabilitiesCents);
  const assetShareOfGrossPct =
    grossVolumeCents > 0 ? Math.round((totalAssetsCents / grossVolumeCents) * 100) : 0;
  const liabilityShareOfGrossPct =
    grossVolumeCents > 0 ? Math.max(0, 100 - assetShareOfGrossPct) : 0;

  const combinedRows = [...manualRows, ...holdingRows, ...savingsRows].sort((a, b) => {
    if (a.itemType !== b.itemType) return a.itemType === 'asset' ? -1 : 1;
    return b.amountCents - a.amountCents;
  });

  const rows: NetWorthBreakdownRow[] = combinedRows.map((row) => {
    const denom = row.itemType === 'asset' ? totalAssetsCents : totalLiabilitiesCents;
    const shareOfSidePct =
      denom > 0 ? Math.round((row.amountCents / denom) * 1000) / 10 : 0;
    return {
      ...row,
      shareOfSidePct,
    };
  });

  // Group Asset Mix by category
  const assetGroupMap = new Map<string, { amountCents: number; itemCount: number }>();
  for (const row of rows) {
    if (row.itemType !== 'asset' || row.amountCents <= 0) continue;
    const key = row.category.trim() || 'Other';
    const prev = assetGroupMap.get(key) ?? { amountCents: 0, itemCount: 0 };
    assetGroupMap.set(key, {
      amountCents: addCents(prev.amountCents, row.amountCents),
      itemCount: prev.itemCount + 1,
    });
  }

  const assetMix: NetWorthMixSlice[] = Array.from(assetGroupMap.entries())
    .sort((a, b) => b[1].amountCents - a[1].amountCents)
    .map(([label, info], idx) => ({
      key: label,
      label,
      amountCents: info.amountCents,
      sharePct:
        totalAssetsCents > 0
          ? Math.round((info.amountCents / totalAssetsCents) * 1000) / 10
          : 0,
      itemCount: info.itemCount,
      colorHex: ASSET_MIX_PALETTE[idx % ASSET_MIX_PALETTE.length] ?? '#0D7A5F',
    }));

  // Group Liability Mix by category
  const liabilityGroupMap = new Map<string, { amountCents: number; itemCount: number }>();
  for (const row of rows) {
    if (row.itemType !== 'liability' || row.amountCents <= 0) continue;
    const key = row.category.trim() || 'Other';
    const prev = liabilityGroupMap.get(key) ?? { amountCents: 0, itemCount: 0 };
    liabilityGroupMap.set(key, {
      amountCents: addCents(prev.amountCents, row.amountCents),
      itemCount: prev.itemCount + 1,
    });
  }

  const liabilityMix: NetWorthMixSlice[] = Array.from(liabilityGroupMap.entries())
    .sort((a, b) => b[1].amountCents - a[1].amountCents)
    .map(([label, info], idx) => ({
      key: label,
      label,
      amountCents: info.amountCents,
      sharePct:
        totalLiabilitiesCents > 0
          ? Math.round((info.amountCents / totalLiabilitiesCents) * 1000) / 10
          : 0,
      itemCount: info.itemCount,
      colorHex: LIABILITY_MIX_PALETTE[idx % LIABILITY_MIX_PALETTE.length] ?? '#D97706',
    }));

  return {
    totalAssetsCents,
    totalLiabilitiesCents,
    netWorthCents,
    manualAssetsCents,
    manualLiabilitiesCents,
    portfolioValueCents,
    savingsValueCents,
    liquidBufferCents,
    runwayMonths,
    debtToAssetPct,
    equityPct,
    assetShareOfGrossPct,
    liabilityShareOfGrossPct,
    assetCount: rows.filter((r) => r.itemType === 'asset').length,
    liabilityCount: rows.filter((r) => r.itemType === 'liability').length,
    rows,
    assetMix,
    liabilityMix,
  };
}
