export const DEFAULT_BASE_PRICE = 5_000_000;
export const MIN_BASE_PRICE = 5_000_000;
export const MAX_BASE_PRICE = 10_000_000;
export const BASE_PRICE_STEP = 50_000;

export const DEFAULT_BASE_AREA = 1_350;

export const DEFAULT_CUSTOM_AREA = 1_350;
export const MIN_CUSTOM_AREA = 500;
export const MAX_CUSTOM_AREA = 5_000;
export const CUSTOM_AREA_STEP = 10;

export const QUICK_AREA_PRESETS = [500, 1_000, 1_350, 2_000, 2_700, 5_000] as const;

/**
 * Deterministic Indian / South Asian grouping (e.g. 500000 -> "5,00,000").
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
  return groupIndianDigits(String(Math.round(value)));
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
    return `${Number(crores.toFixed(2))} Crore`;
  }
  if (value >= 100_000) {
    const lakhs = value / 100_000;
    return `${Number(lakhs.toFixed(2))} Lakh`;
  }
  if (value >= 1_000) {
    const thousands = value / 1_000;
    return `${Number(thousands.toFixed(1))} Thousand`;
  }
  return formatAmount(value);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
