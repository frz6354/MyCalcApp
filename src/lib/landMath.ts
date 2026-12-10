export type LandUnitId =
  | "biswa"
  | "bigha"
  | "acre"
  | "katha"
  | "sqyd"
  | "sqm"
  | "sqft";

export interface LandUnit {
  id: LandUnitId;
  label: string;
  shortLabel: string;
  sqftPerUnit: number;
  defaultPrice: number;
  minPrice: number;
  maxPrice: number;
  priceStep: number;
}

export const LAND_UNITS: readonly LandUnit[] = [
  {
    id: "biswa",
    label: "Biswa",
    shortLabel: "Biswa",
    sqftPerUnit: 1_360,
    defaultPrice: 5_000_000,
    minPrice: 5_000_000,
    maxPrice: 10_000_000,
    priceStep: 50_000,
  },
  {
    id: "bigha",
    label: "Bigha",
    shortLabel: "Bigha",
    sqftPerUnit: 27_200,
    defaultPrice: 100_000_000,
    minPrice: 10_000_000,
    maxPrice: 200_000_000,
    priceStep: 1_000_000,
  },
  {
    id: "acre",
    label: "Acre",
    shortLabel: "Acre",
    sqftPerUnit: 43_560,
    defaultPrice: 160_000_000,
    minPrice: 10_000_000,
    maxPrice: 350_000_000,
    priceStep: 1_000_000,
  },
  {
    id: "katha",
    label: "Katha",
    shortLabel: "Katha",
    sqftPerUnit: 1_361,
    defaultPrice: 5_000_000,
    minPrice: 5_000_000,
    maxPrice: 10_000_000,
    priceStep: 50_000,
  },
  {
    id: "sqyd",
    label: "Sq Yard (Gaj)",
    shortLabel: "Sq Yard",
    sqftPerUnit: 9,
    defaultPrice: 33_000,
    minPrice: 5_000,
    maxPrice: 100_000,
    priceStep: 1_000,
  },
  {
    id: "sqm",
    label: "Sq Meter",
    shortLabel: "Sq Meter",
    sqftPerUnit: 10.7639,
    defaultPrice: 40_000,
    minPrice: 5_000,
    maxPrice: 120_000,
    priceStep: 1_000,
  },
  {
    id: "sqft",
    label: "Sq Ft",
    shortLabel: "Sq Ft",
    sqftPerUnit: 1,
    defaultPrice: 3_700,
    minPrice: 500,
    maxPrice: 10_000,
    priceStep: 50,
  },
] as const;

export const DEFAULT_UNIT_ID: LandUnitId = "biswa";
export const DEFAULT_UNIT = LAND_UNITS[0];

export const DEFAULT_CUSTOM_AREA = 1_360;
export const MIN_CUSTOM_AREA = 500;
export const MAX_CUSTOM_AREA = 5_000;
export const CUSTOM_AREA_STEP = 10;

export const QUICK_AREA_PRESETS = [
  500, 1_000, 1_360, 2_000, 2_720, 5_000,
] as const;

export function getLandUnit(id: LandUnitId): LandUnit {
  return LAND_UNITS.find((u) => u.id === id) ?? DEFAULT_UNIT;
}

/**
 * Deterministic Indian / South Asian grouping (e.g. 5000000 -> "50,00,000").
 * Avoids any SSR vs browser Intl.NumberFormat ICU discrepancies.
 */
function groupIndianDigits(intString: string): string {
  if (intString.length <= 3) return intString;
  const lastThree = intString.slice(-3);
  const rest = intString.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${groupedRest},${lastThree}`;
}

export function formatAmount(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  return groupIndianDigits(String(Math.round(value)));
}

export function formatArea(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  if (Number.isInteger(value)) {
    return groupIndianDigits(String(value));
  }
  const [intPart, decPart] = value.toFixed(2).split(".");
  const trimmedDec = decPart.replace(/0+$/, "");
  return trimmedDec
    ? `${groupIndianDigits(intPart)}.${trimmedDec}`
    : groupIndianDigits(intPart);
}

export function formatRatePerSqft(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0.00";
  const [intPart, decPart] = value.toFixed(2).split(".");
  return `${groupIndianDigits(intPart)}.${decPart}`;
}

export function formatShortScale(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value >= 10_000_000) {
    const crores = value / 10_000_000;
    return `${Number(crores.toFixed(2))} Cr`;
  }
  if (value >= 100_000) {
    const lakhs = value / 100_000;
    return `${Number(lakhs.toFixed(2))} Lakh`;
  }
  if (value >= 1_000) {
    const thousands = value / 1_000;
    return `${Number(thousands.toFixed(1))}K`;
  }
  return formatAmount(value);
}

export function formatSliderBound(value: number, unitId: LandUnitId): string {
  if (unitId === "biswa" || unitId === "katha") {
    const lakhs = value / 100_000;
    return `${Number(lakhs.toFixed(1))} Lakh`;
  }
  if (value >= 10_000_000) {
    const crores = value / 10_000_000;
    return `${Number(crores.toFixed(1))} Cr`;
  }
  if (value >= 100_000) {
    const lakhs = value / 100_000;
    return `${Number(lakhs.toFixed(1))} Lakh`;
  }
  return formatAmount(value);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface PriceComparisonRow {
  unitPrice: number;
  diffFromBase: number;
  ratePerSqft: number;
  totalPrice: number;
  isBase: boolean;
}

const ONE_LAKH = 100_000;
const HALF_ROW_COUNT = 15; // 15 below + Base + 15 above = 31 rows

export function buildPriceComparisonRows(
  activeUnit: LandUnit,
  activeUnitPrice: number,
  customAreaSqft: number
): { rows: PriceComparisonRow[]; stepSize: number; rangeLabel: string } {
  // Use exact 1 Lakh steps (±15 Lakh = 31 rows) for Biswa, Katha, Bigha, Acre
  const useLakhStep = activeUnit.sqftPerUnit >= 100;
  const stepSize = useLakhStep ? ONE_LAKH : activeUnit.priceStep;

  const minAllowedPrice = stepSize;
  const idealStart = activeUnitPrice - HALF_ROW_COUNT * stepSize;
  const startPrice = Math.max(minAllowedPrice, idealStart);

  // Build 31 evenly stepped positive rows (at least 30 rows)
  const priceSet = new Set<number>();
  for (let i = 0; i <= HALF_ROW_COUNT * 2; i += 1) {
    priceSet.add(startPrice + i * stepSize);
  }
  // Always include the exact active base price row
  priceSet.add(activeUnitPrice);

  const sortedPrices = Array.from(priceSet).sort((a, b) => a - b);

  const rows: PriceComparisonRow[] = sortedPrices.map((unitPrice) => {
    const ratePerSqft = unitPrice / activeUnit.sqftPerUnit;
    return {
      unitPrice,
      diffFromBase: unitPrice - activeUnitPrice,
      ratePerSqft,
      totalPrice: customAreaSqft * ratePerSqft,
      isBase: unitPrice === activeUnitPrice,
    };
  });

  const rangeLabel = useLakhStep
    ? "±15 Lakh from base rate"
    : `±${formatAmount(HALF_ROW_COUNT * stepSize)} from base rate`;

  return { rows, stepSize, rangeLabel };
}

export function formatDiffLabel(diff: number, useLakhStep: boolean): string {
  if (diff === 0) return "Base Rate";
  const sign = diff > 0 ? "+" : "−";
  const abs = Math.abs(diff);
  if (useLakhStep) {
    const lakhs = abs / ONE_LAKH;
    return `${sign}${Number(lakhs.toFixed(2))} Lakh`;
  }
  return `${sign}${formatAmount(abs)}`;
}

