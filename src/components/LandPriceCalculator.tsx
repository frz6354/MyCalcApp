"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Minus, Plus, RotateCcw } from "lucide-react";
import {
  BASE_PRICE_STEP,
  CUSTOM_AREA_STEP,
  DEFAULT_BASE_AREA,
  DEFAULT_BASE_PRICE,
  DEFAULT_CUSTOM_AREA,
  MAX_BASE_PRICE,
  MAX_CUSTOM_AREA,
  MIN_BASE_PRICE,
  MIN_CUSTOM_AREA,
  QUICK_AREA_PRESETS,
  clamp,
  formatAmount,
  formatArea,
  formatRatePerSqft,
  formatShortScale,
} from "@/lib/landMath";

const STORAGE_KEY = "land-price-calculator:base-rate:v2";

interface SavedBaseRate {
  price: number;
  area: number;
}

export function LandPriceCalculator() {
  // Active (applied) base rate used for custom area calculation
  const [activeBasePrice, setActiveBasePrice] = useState<number>(DEFAULT_BASE_PRICE);
  const [activeBaseArea, setActiveBaseArea] = useState<number>(DEFAULT_BASE_AREA);

  // Draft inputs in Step 1 before tapping "Update Base Rate"
  const [draftPriceInput, setDraftPriceInput] = useState<string>(String(DEFAULT_BASE_PRICE));
  const [draftAreaInput, setDraftAreaInput] = useState<string>(String(DEFAULT_BASE_AREA));
  const [justUpdated, setJustUpdated] = useState<boolean>(false);

  // Step 2 custom land area state
  const [customAreaInput, setCustomAreaInput] = useState<string>(String(DEFAULT_CUSTOM_AREA));
  const [copiedQuote, setCopiedQuote] = useState<boolean>(false);

  // Restore saved base rate from localStorage if available
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedBaseRate>;
      if (
        typeof parsed.price === "number" &&
        Number.isFinite(parsed.price) &&
        parsed.price > 0 &&
        typeof parsed.area === "number" &&
        Number.isFinite(parsed.area) &&
        parsed.area > 0
      ) {
        setActiveBasePrice(parsed.price);
        setActiveBaseArea(parsed.area);
        setDraftPriceInput(String(parsed.price));
        setDraftAreaInput(String(parsed.area));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const parsedDraftPrice = Number(draftPriceInput.replace(/,/g, "").trim());
  const parsedDraftArea = Number(draftAreaInput.replace(/,/g, "").trim());
  const isDraftValid =
    draftPriceInput.trim() !== "" &&
    draftAreaInput.trim() !== "" &&
    Number.isFinite(parsedDraftPrice) &&
    Number.isFinite(parsedDraftArea) &&
    parsedDraftPrice > 0 &&
    parsedDraftArea > 0;

  const hasUnsavedBaseChanges =
    isDraftValid &&
    (parsedDraftPrice !== activeBasePrice || parsedDraftArea !== activeBaseArea);

  const activeRatePerSqft = activeBasePrice / activeBaseArea;
  const draftRatePerSqft = isDraftValid
    ? parsedDraftPrice / parsedDraftArea
    : null;

  const sliderBasePriceValue = clamp(
    Number.isFinite(parsedDraftPrice) && parsedDraftPrice > 0
      ? parsedDraftPrice
      : MIN_BASE_PRICE,
    MIN_BASE_PRICE,
    MAX_BASE_PRICE
  );
  const basePricePercent =
    ((sliderBasePriceValue - MIN_BASE_PRICE) /
      (MAX_BASE_PRICE - MIN_BASE_PRICE)) *
    100;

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

  const isNotDefault =
    activeBasePrice !== DEFAULT_BASE_PRICE ||
    activeBaseArea !== DEFAULT_BASE_AREA ||
    parsedDraftPrice !== DEFAULT_BASE_PRICE ||
    parsedDraftArea !== DEFAULT_BASE_AREA;

  function stepDraftPrice(delta: number) {
    const current = Number.isFinite(parsedDraftPrice) && parsedDraftPrice > 0
      ? parsedDraftPrice
      : DEFAULT_BASE_PRICE;
    const next = clamp(
      Math.round((current + delta) / BASE_PRICE_STEP) * BASE_PRICE_STEP,
      MIN_BASE_PRICE,
      MAX_BASE_PRICE
    );
    setDraftPriceInput(String(next));
    setJustUpdated(false);
  }

  function stepDraftArea(delta: number) {
    const current = Number.isFinite(parsedDraftArea) && parsedDraftArea > 0
      ? parsedDraftArea
      : DEFAULT_BASE_AREA;
    const next = Math.max(50, Math.round(current + delta));
    setDraftAreaInput(String(next));
    setJustUpdated(false);
  }

  function handleUpdateBaseRate() {
    if (!isDraftValid) return;
    setActiveBasePrice(parsedDraftPrice);
    setActiveBaseArea(parsedDraftArea);
    setJustUpdated(true);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ price: parsedDraftPrice, area: parsedDraftArea })
      );
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => setJustUpdated(false), 2200);
  }

  function handleResetBaseRate() {
    setDraftPriceInput(String(DEFAULT_BASE_PRICE));
    setDraftAreaInput(String(DEFAULT_BASE_AREA));
    setActiveBasePrice(DEFAULT_BASE_PRICE);
    setActiveBaseArea(DEFAULT_BASE_AREA);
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
    const summary = `Land Price Estimate: ${formatArea(validCustomArea)} sq ft = ${formatAmount(estimatedTotalPrice)} (${formatShortScale(estimatedTotalPrice)}) | Rate: ${formatRatePerSqft(activeRatePerSqft)} / sq ft (Base: ${formatAmount(activeBasePrice)} for ${formatArea(activeBaseArea)} sq ft)`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedQuote(true);
      window.setTimeout(() => setCopiedQuote(false), 2000);
    } catch {
      setCopiedQuote(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* STEP 1: Set Base Land Price & Base Area */}
        <section
          aria-labelledby="base-rate-heading"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 space-y-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="base-rate-heading"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950"
              >
                1. Set Base Land Rate
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Set the reference price and plot size, then tap update.
              </p>
            </div>
            {isNotDefault && (
              <button
                type="button"
                onClick={handleResetBaseRate}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-xs font-semibold text-slate-600 hover:text-slate-950 rounded-xl hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Base Land Price Input + Slider */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="base-price-input"
                className="text-sm font-semibold text-slate-900"
              >
                Base Land Price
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
                onClick={() => stepDraftPrice(-BASE_PRICE_STEP)}
                aria-label="Decrease base price by 50,000"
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
                  setJustUpdated(false);
                }}
                placeholder="5000000"
                className="w-full h-14 px-4 text-center font-display text-2xl font-bold text-slate-950 bg-slate-50 border border-slate-300 rounded-2xl focus:outline-none focus:bg-white focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 tabular-nums transition-colors"
              />

              <button
                type="button"
                onClick={() => stepDraftPrice(BASE_PRICE_STEP)}
                aria-label="Increase base price by 50,000"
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
                  aria-label="Base land price slider"
                  min={MIN_BASE_PRICE}
                  max={MAX_BASE_PRICE}
                  step={BASE_PRICE_STEP}
                  value={sliderBasePriceValue}
                  onChange={(event) => {
                    setDraftPriceInput(event.target.value);
                    setJustUpdated(false);
                  }}
                  className="touch-slider relative z-10 w-full bg-transparent"
                />
              </div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
                <span>50 Lakh</span>
                <span>75 Lakh</span>
                <span>100 Lakh</span>
              </div>
            </div>
          </div>

          {/* Base Land Area Input (Default 1350 sq ft) */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="base-area-input"
                className="text-sm font-semibold text-slate-900"
              >
                Base Land Area (sq ft)
              </label>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                Default: 1,350 sq ft
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepDraftArea(-50)}
                aria-label="Decrease base area by 50 sq ft"
                className="w-14 h-14 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <Minus className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="relative flex-1">
                <input
                  id="base-area-input"
                  type="text"
                  inputMode="numeric"
                  value={draftAreaInput}
                  onChange={(event) => {
                    const cleaned = event.target.value.replace(/[^0-9.]/g, "");
                    setDraftAreaInput(cleaned);
                    setJustUpdated(false);
                  }}
                  placeholder="1350"
                  className="w-full h-14 pl-4 pr-14 text-center font-display text-2xl font-bold text-slate-950 bg-slate-50 border border-slate-300 rounded-2xl focus:outline-none focus:bg-white focus:border-emerald-700 focus:ring-3 focus:ring-emerald-700/15 tabular-nums transition-colors"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                  sq ft
                </span>
              </div>

              <button
                type="button"
                onClick={() => stepDraftArea(50)}
                aria-label="Increase base area by 50 sq ft"
                className="w-14 h-14 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-900 hover:bg-slate-200 active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Preview Rate & Update Base Rate CTA */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-slate-600">
                {hasUnsavedBaseChanges ? "New Rate per sq ft" : "Active Rate per sq ft"}
              </span>
              <span className="font-mono text-lg font-bold text-slate-950 tabular-nums">
                {draftRatePerSqft !== null
                  ? formatRatePerSqft(draftRatePerSqft)
                  : "—"}
              </span>
            </div>

            {!isDraftValid && (
              <p role="alert" className="text-xs font-medium text-red-700">
                Please enter a valid price and area greater than 0.
              </p>
            )}

            <button
              type="button"
              disabled={!isDraftValid}
              onClick={handleUpdateBaseRate}
              className={`w-full h-14 px-6 rounded-2xl font-semibold text-base flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                justUpdated
                  ? "bg-emerald-800 text-white"
                  : hasUnsavedBaseChanges
                    ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              {justUpdated ? (
                <>
                  <Check className="w-5 h-5" aria-hidden="true" />
                  <span>Base Rate Updated</span>
                </>
              ) : (
                <span>Update Base Rate</span>
              )}
            </button>
          </div>
        </section>

        {/* STEP 2: Custom Land Area Calculator & Live Result */}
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
                2. Custom Land Price
              </h2>
              <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                Rate: {formatRatePerSqft(activeRatePerSqft)} / sq ft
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
              <span aria-hidden="true">·</span>
              <span>
                Base: {formatAmount(activeBasePrice)} for{" "}
                {formatArea(activeBaseArea)} sq ft
              </span>
            </div>

            {hasUnsavedBaseChanges && (
              <p className="text-xs font-medium text-amber-800 pt-1">
                You edited Step 1 — tap &ldquo;Update Base Rate&rdquo; to apply
                the new rate here.
              </p>
            )}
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
                  placeholder="1350"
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
              Quick Area Select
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
                  <Check className="w-5 h-5 text-emerald-700" aria-hidden="true" />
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
    </div>
  );
}
