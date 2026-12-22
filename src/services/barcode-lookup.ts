import type { BarcodeProductInfo } from '../types/domain.ts';

const sanitizeNumber = (value: unknown): number => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 10) / 10;
};

function parseServingGrams(servingSize: string | undefined, servingQty: unknown): number {
  const numericQty = Number(servingQty);
  if (Number.isFinite(numericQty) && numericQty > 0 && numericQty <= 2000) {
    return Math.round(numericQty);
  }
  if (servingSize) {
    const match = servingSize.match(/(\d+(?:\.\d+)?)\s*(?:g|gr|ml)\b/i);
    if (match) {
      const val = Number(match[1]);
      if (Number.isFinite(val) && val > 0 && val <= 2000) {
        return Math.round(val);
      }
    }
  }
  return 100;
}

export function isValidBarcode(code: string): boolean {
  return /^\d{8,14}$/.test(code.trim());
}

export async function lookupOpenFoodFactsBarcode(rawCode: string): Promise<BarcodeProductInfo | null> {
  const barcode = rawCode.trim().replace(/\D+/g, '');
  if (!isValidBarcode(barcode)) {
    throw new Error('Barcode must contain 8 to 14 numeric digits.');
  }

  const response = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`,
    {
      method: 'GET',
      headers: {
        'User-Agent': 'KairosPerformance/1.0 (https://kairos.studio)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(6500),
    }
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`OpenFoodFacts lookup failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as {
    status?: number;
    product?: {
      product_name?: string;
      product_name_es?: string;
      product_name_en?: string;
      generic_name?: string;
      brands?: string;
      serving_size?: string;
      serving_quantity?: number | string;
      image_front_small_url?: string;
      image_url?: string;
      nutriments?: Record<string, unknown>;
    };
  };

  if (payload.status !== 1 || !payload.product) {
    return null;
  }

  const p = payload.product;
  const n = p.nutriments ?? {};
  const productName =
    (p.product_name_es || p.product_name || p.product_name_en || p.generic_name || '').trim() ||
    `Product ${barcode}`;
  const brand = (p.brands || '').split(',')[0]?.trim() || '';
  const servingGrams = parseServingGrams(p.serving_size, p.serving_quantity);
  const servingLabel = (p.serving_size || '').trim() || `${servingGrams}g`;

  const kcalDirect = Number(n['energy-kcal_100g'] ?? n['energy-kcal']);
  const kjFallback = Number(n['energy-kj_100g'] ?? n['energy_100g']);
  const caloriesPer100g = Number.isFinite(kcalDirect) && kcalDirect >= 0
    ? Math.round(kcalDirect)
    : Number.isFinite(kjFallback) && kjFallback > 0
      ? Math.round(kjFallback / 4.184)
      : 0;

  const proteinPer100g = sanitizeNumber(n.proteins_100g ?? n.proteins);
  const carbsPer100g = sanitizeNumber(n.carbohydrates_100g ?? n.carbohydrates);
  const fatPer100g = sanitizeNumber(n.fat_100g ?? n.fat);
  const fiberPer100g = sanitizeNumber(n.fiber_100g ?? n.fiber);
  const sugarPer100g = sanitizeNumber(n.sugars_100g ?? n.sugars);
  const saturatedFatPer100g = sanitizeNumber(n['saturated-fat_100g'] ?? n['saturated-fat']);

  const sodiumG = Number(n.sodium_100g ?? n.sodium);
  const saltG = Number(n.salt_100g ?? n.salt);
  const sodiumMgPer100g = Number.isFinite(sodiumG) && sodiumG >= 0
    ? Math.round(sodiumG * 1000)
    : Number.isFinite(saltG) && saltG >= 0
      ? Math.round(saltG * 400)
      : 0;

  return {
    barcode,
    productName: productName.slice(0, 140),
    brand: brand.slice(0, 80),
    servingLabel: servingLabel.slice(0, 80),
    servingGrams,
    caloriesPer100g,
    proteinPer100g,
    carbsPer100g,
    fatPer100g,
    fiberPer100g,
    sugarPer100g,
    saturatedFatPer100g,
    sodiumMgPer100g,
    imageUrl: p.image_front_small_url || p.image_url || null,
  };
}
