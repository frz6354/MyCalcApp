"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Minus, Pencil, Plus, RotateCcw, X } from "lucide-react";
import {
  CUSTOM_AREA_STEP,
  DEFAULT_CUSTOM_AREA,
  DEFAULT_UNIT,
  DEFAULT_UNIT_ID,
  LAND_UNITS,
  MAX_CUSTOM_AREA,
  MIN_CUSTOM_AREA,
  QUICK_AREA_PRESETS,
  buildPriceComparisonRows,
  clamp,
  formatAmount,
  formatArea,
  formatDiffLabel,
  formatRatePerSqft,
  formatShortScale,
  formatSliderBound,
  getLandUnit,
  type LandUnitId,
} from "@/lib/landMath";

const STORAGE_KEY = "land-price-calculator:unit-rate:v5";

interface SavedUnitRate {
  unitId: LandUnitId;
  price: number;
}

export function LandPriceCalculator() {
  // Mounted gate prevents browser-extension hydration mismatches on inputs/buttons
  const [hasMounted, setHasMounted] = useState<boolean>(false);

  // Active (applied) unit and price per unit
  const [activeUnitId, setActiveUnitId] = useState<LandUnitId>(DEFAULT_UNIT_ID);
  const [activeUnitPrice, setActiveUnitPrice] = useState<number>(
    DEFAULT_UNIT.defaultPrice
  );

  // Readonly by default; toggled open with small Edit button
  const [isEditingBase, setIsEditingBase] = useState<boolean>(false);
  const [draftUnitId, setDraftUnitId] = useState<LandUnitId>(DEFAULT_UNIT_ID);
  const [draftPriceInput, setDraftPriceInput] = useState<string>(
    String(DEFAULT_UNIT.defaultPrice)
  );
  const [justUpdated, setJustUpdated] = useState<boolean>(false);

  // Custom land area state
  const [customAreaInput, setCustomAreaInput] = useState<string>(
    String(DEFAULT_CUSTOM_AREA)
  );
  const [copiedQuote, setCopiedQuote] = useState<boolean>(false);
  const [copiedRowPrice, setCopiedRowPrice] = useState<number | null>(null);
  const baseRowRef = useRef<HTMLTableRowElement | null>(null);

  // Restore saved unit & price from localStorage on client mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedUnitRate>;
        const validUnit = LAND_UNITS.find((u) => u.id === parsed.unitId);
        if (
          validUnit &&
          typeof parsed.price === "number" &&
          Number.isFinite(parsed.price) &&
          parsed.price > 0
        ) {
          setActiveUnitId(validUnit.id);
          setActiveUnitPrice(parsed.price);
          setDraftUnitId(validUnit.id);
          setDraftPriceInput(String(parsed.price));
        }
      }
    } catch {
      // Ignore storage errors
    }
    setHasMounted(true);
  }, []);

  const activeUnit = getLandUnit(activeUnitId);
  const draftUnit = getLandUnit(draftUnitId);

  const parsedDraftPrice = Number(draftPriceInput.replace(/,/g, "").trim());
  const isDraftValid =
    draftPriceInput.trim() !== "" &&
    Number.isFinite(parsedDraftPrice) &&
    parsedDraftPrice > 0;

  const activeRatePerSqft = activeUnitPrice / activeUnit.sqftPerUnit;
  const draftRatePerSqft = isDraftValid
    ? parsedDraftPrice / draftUnit.sqftPerUnit
    : null;

  const sliderBasePriceValue = clamp(
    Number.isFinite(parsedDraftPrice) && parsedDraftPrice > 0
      ? parsedDraftPrice
      : draftUnit.minPrice,
    draftUnit.minPrice,
    draftUnit.maxPrice
  );
  const basePricePercent =
    ((sliderBasePriceValue - draftUnit.minPrice) /
      (draftUnit.maxPrice - draftUnit.minPrice)) *
    100;
  const midPriceValue = (draftUnit.minPrice + draftUnit.maxPrice) / 2;

  const parsedCustomArea = Number(customAreaInput.replace(/,/g, "").trim());
  const validCustomArea =
    customAreaInput.trim() !== "" &&
    Number.isFinite(parsedCustomArea) &&
    parsedCustomArea > 0
      ? parsedCustomArea
      : 0;

  const sliderCustomAreaValue = clamp(
    validCustomArea > 0 ? validCustomArea : MIN_CUSTOM_AREA,
    MIN_CUSTOM_AREA,
    MAX_CUSTOM_AREA
  );
  const customAreaPercent =
    ((sliderCustomAreaValue - MIN_CUSTOM_AREA) /
      (MAX_CUSTOM_AREA - MIN_CUSTOM_AREA)) *
    100;

  const estimatedTotalPrice = validCustomArea * activeRatePerSqft;
  const customAreaInActiveUnit = validCustomArea / activeUnit.sqftPerUnit;

  const { rows: comparisonRows, rangeLabel } = buildPriceComparisonRows(
    activeUnit,
    activeUnitPrice,
    validCustomArea
  );
  const useLakhDiffLabel = activeUnit.sqftPerUnit >= 100;

  const isNotDefault =
    activeUnitId !== DEFAULT_UNIT_ID ||
    activeUnitPrice !== DEFAULT_UNIT.defaultPrice ||
    draftUnitId !== DEFAULT_UNIT_ID ||
    parsedDraftPrice !== DEFAULT_UNIT.defaultPrice;

  function openEditMode() {
    setDraftUnitId(activeUnitId);
    setDraftPriceInput(String(activeUnitPrice));
    setIsEditingBase(true);
    setJustUpdated(false);
  }

  function cancelEditMode() {
    setDraftUnitId(activeUnitId);
    setDraftPriceInput(String(activeUnitPrice));
    setIsEditingBase(false);
  }

  function handleSelectDraftUnit(nextUnitId: LandUnitId) {
    if (nextUnitId === draftUnitId) return;
    const nextUnit = getLandUnit(nextUnitId);

    // Convert current draft per-sq-ft rate smoothly into the newly chosen unit
    const currentRate =
      isDraftValid && parsedDraftPrice > 0
        ? parsedDraftPrice / draftUnit.sqftPerUnit
        : activeRatePerSqft;
    const rawConverted = currentRate * nextUnit.sqftPerUnit;
    const snapped =
      Math.round(rawConverted / nextUnit.priceStep) * nextUnit.priceStep;
    const nextPrice =
      snapped > 0 ? snapped : nextUnit.defaultPrice;

    setDraftUnitId(nextUnitId);
    setDraftPriceInput(String(nextPrice));
  }

  function stepDraftPrice(delta: number) {
    const current =
      Number.isFinite(parsedDraftPrice) && parsedDraftPrice > 0
        ? parsedDraftPrice
        : draftUnit.defaultPrice;
    const next = clamp(
      Math.round((current + delta) / draftUnit.priceStep) * draftUnit.priceStep,
      draftUnit.minPrice,
      draftUnit.maxPrice
    );
    setDraftPriceInput(String(next));
  }

  function handleUpdateBaseRate() {
    if (!isDraftValid) return;
    setActiveUnitId(draftUnitId);
    setActiveUnitPrice(parsedDraftPrice);
    setIsEditingBase(false);
    setJustUpdated(true);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ unitId: draftUnitId, price: parsedDraftPrice })
      );
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => setJustUpdated(false), 2200);
  }

  function handleResetBaseRate() {
    setDraftUnitId(DEFAULT_UNIT_ID);
    setDraftPriceInput(String(DEFAULT_UNIT.defaultPrice));
    setActiveUnitId(DEFAULT_UNIT_ID);
    setActiveUnitPrice(DEFAULT_UNIT.defaultPrice);
    setIsEditingBase(false);
    setJustUpdated(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  function stepCustomArea(delta: number) {
    const current = validCustomArea > 0 ? validCustomArea : DEFAULT_CUSTOM_AREA;
    const next = clamp(
      Math.round((current + delta) / CUSTOM_AREA_STEP) * CUSTOM_AREA_STEP,
      MIN_CUSTOM_AREA,
      MAX_CUSTOM_AREA
    );
    setCustomAreaInput(String(next));
  }

  async function handleCopyQuote() {
    if (validCustomArea <= 0) return;
    const unitConversionLine =
      activeUnit.id === "sqft"
        ? `${formatArea(validCustomArea)} sq ft`
        : `${formatArea(validCustomArea)} sq ft (${customAreaInActiveUnit.toFixed(2)} ${activeUnit.shortLabel})`;
    const summary = `Land Price Estimate: ${unitConversionLine} = ${formatAmount(estimatedTotalPrice)} (${formatShortScale(estimatedTotalPrice)}) | Rate: ${formatRatePerSqft(activeRatePerSqft)} / sq ft (${formatAmount(activeUnitPrice)} per ${activeUnit.shortLabel})`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2000);
    } catch {
      setCopiedQuote(false);
    }
  }

  async function handleCopyRow(
    rowUnitPrice: number,
    rowRatePerSqft: number,
    rowTotalPrice: number
  ) {
    if (validCustomArea <= 0) return;
    const summary = `Land Price (${formatAmount(rowUnitPrice)} / ${activeUnit.shortLabel}): ${formatArea(validCustomArea)} sq ft = ${formatAmount(rowTotalPrice)} (${formatShortScale(rowTotalPrice)}) | Rate: ${formatRatePerSqft(rowRatePerSqft)} / sq ft`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedRowPrice(rowUnitPrice);
      window.setTimeout(() => setCopiedRowPrice(null), 1800);
    } catch {
      setCopiedRowPrice(null);
    }
  }

  function scrollToBaseRow() {
    baseRowRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  if (!hasMounted) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 lg:space-y-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-4">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                Price per Biswa
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                1 Biswa = 1,360 sq ft
              </p>
            </div>
            <div className="h-10 w-44 rounded-xl bg-slate-100" />
            <div className="h-4 w-28 rounded-lg bg-slate-100" />
          </section>

          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-6">
            <div className="pb-6 border-b border-slate-200 space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950">
                Custom Land Price
              </h2>
              <div className="h-12 w-56 rounded-xl bg-slate-100" />
              <div className="h-4 w-48 rounded-lg bg-slate-100" />
            </div>
            <div className="h-14 w-full rounded-2xl bg-slate-100" />
            <div className="h-10 w-full rounded-xl bg-slate-100" />
          </section>
        </div>

        <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-4">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">
            Rate Comparison Table
          </h2>
          <div className="h-64 w-full rounded-2xl bg-slate-100" />
        </section>
      </div>
    );
  }

  const displayedUnit = isEditingBase ? draftUnit : activeUnit;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 lg:space-y-7">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* SECTION 1: Price per Unit (Default: Biswa, Readonly by default, small Edit option) */}
        <section
          aria-labelledby="base-unit-rate-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2
                id="base-unit-rate-heading"
                className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-950"
              >
                Price per {displayedUnit.shortLabel}
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5 tabular-nums">
                {displayedUnit.id === "sqft"
                  ? "Direct rate per square foot"
                  : `1 ${displayedUnit.shortLabel} = ${formatArea(displayedUnit.sqftPerUnit)} sq ft`}
              </p>
            </div>

            {!isEditingBase ? (
              <button
                type="button"
                onClick={openEditMode}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 text-sm font-semibold text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={cancelEditMode}
                aria-label="Cancel editing base price"
                className="inline-flex items-center gap-1 min-h-[44px] px-3 text-sm font-medium text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          {!isEditingBase ? (
            /* Readonly Display State */
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 tabular-nums leading-none">
                  {formatAmount(activeUnitPrice)}
                </p>
                <span className="text-sm sm:text-base font-semibold text-slate-500 tabular-nums">
                  ({formatShortScale(activeUnitPrice)})
                </span>
              </div>

              <p className="font-mono text-xs sm:text-sm text-slate-600 tabular-nums">
                {formatRatePerSqft(activeRatePerSqft)} / sq ft
              </p>

              {justUpdated && (
                <p
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 pt-1"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Base rate updated</span>
                </p>
              )}
            </div>
          ) : (
            /* Edit Mode — Select Standard Unit + Price Slider */
            <div className="space-y-6 pt-1">
              {/* Standard Land Unit Selector */}
              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-slate-900">
                  Select Standard Unit
                </p>
                <div
                  role="radiogroup"
                  aria-label="Select standard land unit"
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                >
                  {LAND_UNITS.map((unit) => {
                    const isSelected = unit.id === draftUnitId;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectDraftUnit(unit.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? "bg-emerald-700 text-white"
                            : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                        }`}
                      >
                        {unit.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price per Selected Unit Input + Slider */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="base-price-input"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Amount per {draftUnit.shortLabel}
                  </label>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {Number.isFinite(parsedDraftPrice) && parsedDraftPrice > 0
                      ? formatShortScale(parsedDraftPrice)
                      : "Enter amount"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepDraftPrice(-draftUnit.priceStep)}
                    aria-label={`Decrease price by ${formatAmount(draftUnit.priceStep)}`}
                    className="w-14 h-14 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95 transition-all shrink-0 cursor-pointer"
                  >
                    <Minus className="w-5 h-5" aria-hidden="true" />
                  </button>

                  <input
                    id="base-price-input"
                    type="text"
                    inputMode="numeric"
                    value={draftPriceInput}
                    onChange={(event) => {
                      const cleaned = event.target.value.replace(/[^0-9]/g, "");
                      setDraftPriceInput(cleaned);
                    }}
                    placeholder={String(draftUnit.defaultPrice)}
                    className="w-full h-14 px-4 text-center font-display text-2xl font-bold text-slate-950 bg-slate-50 border border-slate-300 rounded-2xl focus:outline-none focus:bg-white focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 tabular-nums transition-colors"
                  />

                  <button
                    type="button"
                    onClick={() => stepDraftPrice(draftUnit.priceStep)}
                    aria-label={`Increase price by ${formatAmount(draftUnit.priceStep)}`}
                    className="w-14 h-14 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95 transition-all shrink-0 cursor-pointer"
                  >
                    <Plus className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="pt-1 space-y-2">
                  <div className="relative flex items-center h-9">
                    <div className="absolute inset-x-0 h-3 rounded-full bg-slate-200 overflow-hidden pointer-events-none">
                      <div
                        className="h-full bg-emerald-700 rounded-full"
                        style={{ width: `${Math.round(basePricePercent)}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      aria-label={`Price per ${draftUnit.shortLabel} slider`}
                      min={draftUnit.minPrice}
                      max={draftUnit.maxPrice}
                      step={draftUnit.priceStep}
                      value={sliderBasePriceValue}
                      onChange={(event) =>
                        setDraftPriceInput(event.target.value)
                      }
                      className="touch-slider relative z-10 w-full bg-transparent"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
                    <span>
                      {formatSliderBound(draftUnit.minPrice, draftUnit.id)}
                    </span>
                    <span>
                      {formatSliderBound(midPriceValue, draftUnit.id)}
                    </span>
                    <span>
                      {formatSliderBound(draftUnit.maxPrice, draftUnit.id)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rate Preview & Update CTA */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm text-slate-600">Rate per sq ft</span>
                  <span className="font-mono text-lg font-bold text-slate-950 tabular-nums">
                    {draftRatePerSqft !== null
                      ? formatRatePerSqft(draftRatePerSqft)
                      : "—"}
                  </span>
                </div>

                {!isDraftValid && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    Please enter a valid price greater than 0.
                  </p>
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={!isDraftValid}
                    onClick={handleUpdateBaseRate}
                    className="flex-1 h-14 px-6 rounded-2xl font-semibold text-base bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Update Base Rate</span>
                  </button>

                  {isNotDefault && (
                    <button
                      type="button"
                      onClick={handleResetBaseRate}
                      aria-label="Reset to default 50 Lakh per Biswa"
                      className="h-14 px-4 rounded-2xl font-semibold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* SECTION 2: Custom Land Area Calculator & Live Result */}
        <section
          aria-labelledby="custom-area-heading"
          className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-6"
        >
          {/* Prominent Live Result */}
          <div className="pb-6 border-b border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="custom-area-heading"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950"
              >
                Custom Land Price
              </h2>
              <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                {formatRatePerSqft(activeRatePerSqft)} / sq ft
              </span>
            </div>

            <div className="pt-2">
              <p className="text-xs font-medium text-slate-500 mb-1">
                Estimated Total Price
              </p>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p
                  aria-live="polite"
                  className="font-display text-[clamp(2.5rem,6vw,3.75rem)] font-bold tracking-tight text-emerald-800 tabular-nums leading-none"
                >
                  {formatAmount(estimatedTotalPrice)}
                </p>
                <span className="text-base sm:text-lg font-semibold text-slate-600 tabular-nums">
                  ({formatShortScale(estimatedTotalPrice)})
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 tabular-nums pt-1">
              <span>{formatArea(validCustomArea)} sq ft</span>
              {activeUnit.id !== "sqft" && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {customAreaInActiveUnit.toFixed(2)} {activeUnit.shortLabel}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {formatShortScale(activeUnitPrice)} / {activeUnit.shortLabel}
              </span>
            </div>
          </div>

          {/* Custom Land Area Input + Slider (500 to 5000 sq ft, step 10) */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="custom-area-input"
                className="text-sm font-semibold text-slate-900"
              >
                Custom Land Area (sq ft)
              </label>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                Range: 500 – 5,000 sq ft
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepCustomArea(-CUSTOM_AREA_STEP)}
                aria-label="Decrease custom area by 10 sq ft"
                className="w-14 h-14 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <Minus className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="relative flex-1">
                <input
                  id="custom-area-input"
                  type="text"
                  inputMode="numeric"
                  value={customAreaInput}
                  onChange={(event) => {
                    const cleaned = event.target.value.replace(/[^0-9]/g, "");
                    setCustomAreaInput(cleaned);
                  }}
                  placeholder="1360"
                  className="w-full h-14 pl-4 pr-14 text-center font-display text-2xl font-bold text-slate-950 bg-slate-50 border border-slate-300 rounded-2xl focus:outline-none focus:bg-white focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 tabular-nums transition-colors"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                  sq ft
                </span>
              </div>

              <button
                type="button"
                onClick={() => stepCustomArea(CUSTOM_AREA_STEP)}
                aria-label="Increase custom area by 10 sq ft"
                className="w-14 h-14 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="pt-1 space-y-2">
              <div className="relative flex items-center h-9">
                <div className="absolute inset-x-0 h-3 rounded-full bg-slate-200 overflow-hidden pointer-events-none">
                  <div
                    className="h-full bg-emerald-700 rounded-full"
                    style={{ width: `${Math.round(customAreaPercent)}%` }}
                  />
                </div>
                <input
                  type="range"
                  aria-label="Custom land area slider"
                  min={MIN_CUSTOM_AREA}
                  max={MAX_CUSTOM_AREA}
                  step={CUSTOM_AREA_STEP}
                  value={sliderCustomAreaValue}
                  onChange={(event) => setCustomAreaInput(event.target.value)}
                  className="touch-slider relative z-10 w-full bg-transparent"
                />
              </div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
                <span>500 sq ft</span>
                <span>2,500 sq ft</span>
                <span>5,000 sq ft</span>
              </div>
            </div>
          </div>

          {/* Quick-Tap Area Presets */}
          <div className="space-y-2.5 pt-2">
            <p className="text-xs font-semibold text-slate-600">
              Quick Area Select (sq ft)
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {QUICK_AREA_PRESETS.map((preset) => {
                const isSelected = validCustomArea === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCustomAreaInput(String(preset))}
                    className={`min-h-[44px] px-2 py-2 rounded-xl text-sm font-semibold tabular-nums transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                    }`}
                  >
                    {formatArea(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Share / Copy Estimate Action */}
          <div className="pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={validCustomArea <= 0}
              onClick={handleCopyQuote}
              className="w-full h-14 px-6 rounded-2xl font-semibold text-base bg-slate-100 hover:bg-slate-200 text-slate-950 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {copiedQuote ? (
                <>
                  <Check
                    className="w-5 h-5 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span>Estimate Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5 text-slate-600" aria-hidden="true" />
                  <span>Copy Price Estimate</span>
                </>
              )}
            </button>
          </div>
        </section>
      </div>

      {/* SECTION 3: Rate Comparison Table (±15 Lakh / 31 rows for selected area) */}
      <section
        aria-labelledby="rate-table-heading"
        className="bg-white border border-slate-200 rounded-3xl overflow-hidden"
      >
        <div className="p-5 sm:p-7 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="rate-table-heading"
              className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950"
            >
              Rate Comparison Table
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600 tabular-nums">
              <span>Area: {formatArea(validCustomArea)} sq ft</span>
              {activeUnit.id !== "sqft" && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {customAreaInActiveUnit.toFixed(2)} {activeUnit.shortLabel}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{rangeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{comparisonRows.length} rows</span>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToBaseRow}
            className="self-start sm:self-auto min-h-[44px] px-4 py-2 text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Jump to Base Rate
          </button>
        </div>

        <div className="max-h-[540px] overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
              <tr className="text-xs font-semibold text-slate-600">
                <th scope="col" className="py-3.5 pl-5 pr-2 sm:pl-7 sm:pr-4">
                  Rate / {activeUnit.shortLabel}
                </th>
                <th scope="col" className="py-3.5 px-2 sm:px-4 text-right">
                  Per sq ft
                </th>
                <th
                  scope="col"
                  className="py-3.5 pl-2 pr-5 sm:pl-4 sm:pr-7 text-right"
                >
                  Total ({formatArea(validCustomArea)} sq ft)
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {comparisonRows.map((row) => {
                const isCopied = copiedRowPrice === row.unitPrice;
                return (
                  <tr
                    key={row.unitPrice}
                    ref={row.isBase ? baseRowRef : undefined}
                    onClick={() =>
                      handleCopyRow(
                        row.unitPrice,
                        row.ratePerSqft,
                        row.totalPrice
                      )
                    }
                    className={`transition-colors cursor-pointer ${
                      row.isBase
                        ? "bg-emerald-50/90 hover:bg-emerald-100/70"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-2 sm:pl-7 sm:pr-4 align-middle">
                      <div className="font-mono text-sm sm:text-base font-semibold text-slate-950 tabular-nums">
                        {formatAmount(row.unitPrice)}
                      </div>
                      <div
                        className={`text-xs mt-0.5 tabular-nums ${
                          row.isBase
                            ? "font-semibold text-emerald-800"
                            : "text-slate-500"
                        }`}
                      >
                        {formatDiffLabel(row.diffFromBase, useLakhDiffLabel)}
                      </div>
                    </td>

                    <td className="py-3.5 px-2 sm:px-4 text-right align-middle font-mono text-xs sm:text-sm text-slate-700 tabular-nums">
                      {formatRatePerSqft(row.ratePerSqft)}
                    </td>

                    <td className="py-3.5 pl-2 pr-5 sm:pl-4 sm:pr-7 text-right align-middle">
                      <div
                        className={`font-display text-sm sm:text-base font-bold tabular-nums ${
                          row.isBase ? "text-emerald-800" : "text-slate-950"
                        }`}
                      >
                        {formatAmount(row.totalPrice)}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                        {isCopied ? (
                          <span className="font-semibold text-emerald-700">
                            Copied
                          </span>
                        ) : (
                          formatShortScale(row.totalPrice)
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 sm:px-7 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
          Tap any row to copy that price estimate.
        </div>
      </section>
    </div>
  );
}
