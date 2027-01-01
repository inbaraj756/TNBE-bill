import { AlertTriangle, BookmarkPlus, CheckCircle2, Info, RotateCcw, ArrowLeftRight } from 'lucide-react';
import {
  type BillCalculationResult,
  type DomesticScheme,
  type TariffCategory,
  CATEGORY_SHORT_LABELS,
  formatINR,
  formatUnits,
} from '../lib/tnTariff';

interface CalculatorSectionProps {
  category: TariffCategory;
  onCategoryChange: (cat: TariffCategory) => void;
  scheme: DomesticScheme;
  onSchemeChange: (scheme: DomesticScheme) => void;
  previousReading: string;
  onPreviousReadingChange: (val: string) => void;
  currentReading: string;
  onCurrentReadingChange: (val: string) => void;
  commercialLoadKw: string;
  onCommercialLoadKwChange: (val: string) => void;
  applyCommercialTax: boolean;
  onApplyCommercialTaxChange: (val: boolean) => void;
  result: BillCalculationResult;
  onSaveReading: () => void;
  onReset: () => void;
  onApplyPresetUnits: (units: number) => void;
  onSwapReadings: () => void;
  saveFeedback: string | null;
  highlightedField: 'before' | 'after' | null;
}

const CATEGORIES: TariffCategory[] = ['domestic', 'handloom', 'commercial', 'hut'];

const DOMESTIC_PRESETS = [
  { label: '180 units (Free)', units: 180 },
  { label: '350 units', units: 350 },
  { label: '500 units', units: 500 },
  { label: '520 units', units: 520 },
  { label: '800 units', units: 800 },
];

const COMMERCIAL_PRESETS = [
  { label: '80 units', units: 80 },
  { label: '150 units', units: 150 },
  { label: '400 units', units: 400 },
  { label: '800 units', units: 800 },
];

export function CalculatorSection({
  category,
  onCategoryChange,
  scheme,
  onSchemeChange,
  previousReading,
  onPreviousReadingChange,
  currentReading,
  onCurrentReadingChange,
  commercialLoadKw,
  onCommercialLoadKwChange,
  applyCommercialTax,
  onApplyCommercialTaxChange,
  result,
  onSaveReading,
  onReset,
  onApplyPresetUnits,
  onSwapReadings,
  saveFeedback,
  highlightedField,
}: CalculatorSectionProps) {
  const presets = category === 'commercial' ? COMMERCIAL_PRESETS : DOMESTIC_PRESETS;

  const barMax = category === 'domestic' ? Math.max(600, result.units) : Math.max(400, result.units);
  const freeWidthPct = result.isValid ? Math.min(100, (result.freeUnitsApplied / barMax) * 100) : 0;
  const paidMidUnits =
    result.isValid && category === 'domestic'
      ? Math.max(0, Math.min(result.units, 500) - result.freeUnitsApplied)
      : result.isValid
      ? result.paidUnits
      : 0;
  const paidAbove500Units =
    result.isValid && category === 'domestic' ? Math.max(0, result.units - 500) : 0;
  const midWidthPct = (paidMidUnits / barMax) * 100;
  const highWidthPct = (paidAbove500Units / barMax) * 100;
  const threshold500Pct = category === 'domestic' ? (500 / barMax) * 100 : null;

  return (
    <section id="calculator" className="scroll-mt-20 pt-8 pb-12 sm:pt-10 sm:pb-16">
      <div className="mb-8 max-w-3xl">
        <h1
          className="font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.15] tracking-tight text-[#0F172A]"
          style={{ textWrap: 'balance' }}
        >
          Tamil Nadu electricity bill calculator
        </h1>
        <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#334155]">
          Just type your old and new meter readings below. We will show how many units you used and how much to pay, including the 200 free units for homes.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#475569]">
          <span>Tamil Nadu only (TNPDCL)</span>
          <span aria-hidden="true">·</span>
          <span>Every 2 months bill</span>
          <span aria-hidden="true">·</span>
          <span>200 units free (May 2026)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Left: Simple Meter Reading Input */}
        <div className="flex flex-col rounded-xl border border-[#CBD5E1] bg-white p-6 sm:p-8 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
              Enter meter reading
            </h2>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>

          {/* Step 1: Tariff Category */}
          <div className="mt-6">
            <span className="mb-2.5 block text-sm sm:text-base font-semibold text-[#0F172A]">
              1. Connection type
            </span>
            <div
              role="group"
              aria-label="Connection type"
              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onCategoryChange(cat)}
                    className={`min-h-[48px] rounded-lg border px-3 py-2 text-sm sm:text-[15px] font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#047857] bg-[#047857] text-white'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-[#047857] hover:bg-white'
                    }`}
                  >
                    {CATEGORY_SHORT_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Domestic Free Units Choice */}
          {category === 'domestic' && (
            <div className="mt-6 border-t border-[#E2E8F0] pt-5">
              <span className="mb-2.5 block text-sm sm:text-base font-semibold text-[#0F172A]">
                Free units rule
              </span>
              <div
                role="group"
                aria-label="Free units rule"
                className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              >
                <button
                  type="button"
                  onClick={() => onSchemeChange('200_free')}
                  className={`min-h-[48px] rounded-lg border px-4 py-2 text-sm sm:text-[15px] font-semibold transition-all duration-150 cursor-pointer ${
                    scheme === '200_free'
                      ? 'border-[#047857] bg-[#ECFDF5] text-[#065F46]'
                      : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#94A3B8]'
                  }`}
                >
                  200 units free (New)
                </button>
                <button
                  type="button"
                  onClick={() => onSchemeChange('100_free')}
                  className={`min-h-[48px] rounded-lg border px-4 py-2 text-sm sm:text-[15px] font-semibold transition-all duration-150 cursor-pointer ${
                    scheme === '100_free'
                      ? 'border-[#0F172A] bg-[#F1F5F9] text-[#0F172A]'
                      : 'border-[#CBD5E1] bg-white text-[#334155] hover:border-[#94A3B8]'
                  }`}
                >
                  100 units free (Old)
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Before & After Meter Inputs */}
          <div className="mt-6 border-t border-[#E2E8F0] pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="block text-sm sm:text-base font-semibold text-[#0F172A]">
                2. Type your meter numbers
              </span>
              <a
                href="#guide"
                className="text-sm font-semibold text-[#047857] underline underline-offset-4 hover:text-[#065F46] whitespace-nowrap"
              >
                Where to find these numbers?
              </a>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
              <div>
                <label
                  htmlFor="before-reading"
                  className="mb-2 block text-sm font-medium text-[#334155]"
                >
                  Before reading (Old)
                </label>
                <div className="relative">
                  <input
                    id="before-reading"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step="any"
                    value={previousReading}
                    onChange={(e) => onPreviousReadingChange(e.target.value)}
                    placeholder="12450"
                    className={`h-16 w-full rounded-xl border-2 px-4 pr-14 font-mono text-3xl font-bold text-[#0F172A] tabular-nums transition-all duration-200 focus:border-[#047857] focus:bg-white ${
                      highlightedField === 'before'
                        ? 'border-[#D97706] bg-[#FFFBEB] ring-4 ring-[#F59E0B]/30'
                        : 'border-[#CBD5E1] bg-[#F8FAFC]'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#475569]">
                    units
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onSwapReadings}
                title="Swap numbers"
                aria-label="Swap before and after readings"
                className="hidden sm:inline-flex h-12 w-12 mb-2 items-center justify-center rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
              >
                <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <div>
                <label
                  htmlFor="after-reading"
                  className="mb-2 block text-sm font-medium text-[#334155]"
                >
                  After reading (New)
                </label>
                <div className="relative">
                  <input
                    id="after-reading"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step="any"
                    value={currentReading}
                    onChange={(e) => onCurrentReadingChange(e.target.value)}
                    placeholder="12830"
                    className={`h-16 w-full rounded-xl border-2 px-4 pr-14 font-mono text-3xl font-bold text-[#0F172A] tabular-nums transition-all duration-200 focus:bg-white ${
                      result.validationError
                        ? 'border-[#DC2626] bg-[#F8FAFC] focus:border-[#DC2626]'
                        : highlightedField === 'after'
                        ? 'border-[#059669] bg-[#ECFDF5] ring-4 ring-[#10B981]/30'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] focus:border-[#047857]'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#475569]">
                    units
                  </span>
                </div>
              </div>
            </div>

            {result.validationError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-3 rounded-xl bg-[#FEF2F2] px-4 py-3.5 text-sm sm:text-base font-medium text-[#991B1B]"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p>{result.validationError}</p>
                  <button
                    type="button"
                    onClick={onSwapReadings}
                    className="mt-2 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-[#991B1B] border border-[#FECACA] hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                    <span>Swap numbers for me</span>
                  </button>
                </div>
              </div>
            )}

            {/* Quick sample buttons */}
            <div className="mt-5">
              <span className="mb-2 block text-sm text-[#475569]">
                Quick examples:
              </span>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.units}
                    type="button"
                    onClick={() => onApplyPresetUnits(preset.units)}
                    className="min-h-[42px] rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:border-[#047857] hover:bg-[#ECFDF5] hover:text-[#065F46] whitespace-nowrap cursor-pointer tabular-nums"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Commercial-only load input */}
          {category === 'commercial' && (
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-5 sm:grid-cols-2 sm:items-end">
              <div>
                <label
                  htmlFor="commercial-kw"
                  className="mb-1.5 block text-sm font-medium text-[#334155]"
                >
                  Power load (kW)
                </label>
                <input
                  id="commercial-kw"
                  type="number"
                  min={1}
                  max={500}
                  step="0.5"
                  value={commercialLoadKw}
                  onChange={(e) => onCommercialLoadKwChange(e.target.value)}
                  className="h-12 w-full rounded-lg border-2 border-[#CBD5E1] bg-white px-3 font-mono text-lg font-semibold text-[#0F172A] tabular-nums focus:border-[#047857]"
                />
              </div>
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 text-sm font-medium text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={applyCommercialTax}
                  onChange={(e) => onApplyCommercialTaxChange(e.target.checked)}
                  className="h-5 w-5 rounded border-[#CBD5E1] accent-[#047857]"
                />
                <span>Include 5% TN tax</span>
              </label>
            </div>
          )}

          <div className="mt-auto pt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onSaveReading}
              disabled={!result.isValid}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              <BookmarkPlus className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Save this bill</span>
            </button>
            {saveFeedback && (
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                {saveFeedback}
              </span>
            )}
          </div>
        </div>

        {/* Right: Large, Crystal-Clear Bill Result */}
        <div className="flex flex-col rounded-xl border border-[#CBD5E1] bg-white p-6 sm:p-8 lg:col-span-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-[#334155]">
              Amount to pay (every 2 months)
            </h2>
            <span className="text-sm font-medium text-[#475569]">
              {result.tierSummary}
            </span>
          </div>

          {/* Primary Total Display */}
          <div className="mt-3 border-b border-[#E2E8F0] pb-6">
            <div className="font-display text-[clamp(2.75rem,5.5vw,4.25rem)] font-bold leading-none tracking-tight text-[#0F172A] tabular-nums">
              {result.isValid ? formatINR(result.totalPayable) : '₹0.00'}
            </div>
            <p className="mt-2.5 text-sm sm:text-base text-[#475569] tabular-nums">
              Rounded amount: <strong className="text-[#0F172A]">{formatINR(result.roundedPayable, 0)}</strong>
            </p>

            {/* 3 Clear Big Numbers */}
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#F1F5F9] pt-5">
              <div>
                <div className="text-xs sm:text-sm text-[#475569]">Units used</div>
                <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
                  {formatUnits(result.units)}
                </div>
              </div>
              <div>
                <div className="text-xs sm:text-sm text-[#475569]">Free units</div>
                <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#047857] tabular-nums">
                  {formatUnits(result.freeUnitsApplied)}
                </div>
              </div>
              <div>
                <div className="text-xs sm:text-sm text-[#475569]">Paid units</div>
                <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
                  {formatUnits(result.paidUnits)}
                </div>
              </div>
            </div>
          </div>

          {/* Simple Allocation Bar */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-sm text-[#334155]">
              <span className="font-medium">How your units are counted</span>
              <span className="font-medium tabular-nums">
                Avg {formatINR(result.effectiveRatePerUnit)}/unit
              </span>
            </div>

            <div className="relative h-4 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div className="flex h-full w-full">
                {freeWidthPct > 0 && (
                  <div
                    className="h-full bg-[#059669] transition-all duration-200"
                    style={{ width: `${freeWidthPct}%` }}
                  />
                )}
                {midWidthPct > 0 && (
                  <div
                    className="h-full bg-[#0F172A] transition-all duration-200"
                    style={{ width: `${midWidthPct}%` }}
                  />
                )}
                {highWidthPct > 0 && (
                  <div
                    className="h-full bg-[#D97706] transition-all duration-200"
                    style={{ width: `${highWidthPct}%` }}
                  />
                )}
              </div>

              {threshold500Pct !== null && (
                <div
                  className="pointer-events-none absolute top-0 h-full w-0.5 bg-[#92400E]"
                  style={{ left: `${threshold500Pct}%` }}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#475569]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-xs bg-[#059669] align-middle" />
                  Free ({formatUnits(result.freeUnitsApplied)})
                </span>
                <span>
                  <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-xs bg-[#0F172A] align-middle" />
                  Billed ({formatUnits(paidMidUnits)})
                </span>
                {paidAbove500Units > 0 && (
                  <span>
                    <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-xs bg-[#D97706] align-middle" />
                    Above 500 ({formatUnits(paidAbove500Units)})
                  </span>
                )}
              </div>
              {threshold500Pct !== null && (
                <span className="font-semibold text-[#92400E] tabular-nums">
                  500-unit limit
                </span>
              )}
            </div>
          </div>

          {/* Plain-Language Helpful Message */}
          {result.isValid && category === 'domestic' && (
            <div className="mt-6">
              {result.units <= 200 && scheme === '200_free' ? (
                <div className="flex items-start gap-3 rounded-xl bg-[#ECFDF5] px-4 py-4 text-sm sm:text-base leading-relaxed text-[#065F46]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-bold">No bill to pay!</span>{' '}
                    You used {formatUnits(result.units)} units, which is fully covered by the 200 free units scheme.
                    {result.savingsVs100Free > 0 && (
                      <span> You save {formatINR(result.savingsVs100Free)} compared to the old 100-unit rule.</span>
                    )}
                  </div>
                </div>
              ) : result.exceeds500Threshold ? (
                <div className="flex items-start gap-3 rounded-xl bg-[#FFFBEB] px-4 py-4 text-sm sm:text-base leading-relaxed text-[#92400E]">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-bold">You crossed 500 units.</span>{' '}
                    Free units drop from 200 to 100, so your bill is{' '}
                    <span className="font-bold tabular-nums">
                      {formatINR(result.cliffExtraVs500 ?? 0)}
                    </span>{' '}
                    higher than at 500 units ({formatINR(scheme === '200_free' ? 1570 : 1805)}).
                  </div>
                </div>
              ) : result.unitsTo500Threshold !== null && result.unitsTo500Threshold <= 60 ? (
                <div className="flex items-start gap-3 rounded-xl bg-[#FFFBEB] px-4 py-4 text-sm sm:text-base leading-relaxed text-[#92400E]">
                  <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-bold">Close to 500 units.</span>{' '}
                    Only <span className="font-bold tabular-nums">{formatUnits(result.unitsTo500Threshold)} units</span> left before you cross 500 and lose the 200 free units benefit.
                  </div>
                </div>
              ) : scheme === '200_free' && result.savingsVs100Free > 0 ? (
                <div className="flex items-start gap-3 rounded-xl bg-[#ECFDF5] px-4 py-4 text-sm sm:text-base leading-relaxed text-[#065F46]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-bold">200 free units applied.</span>{' '}
                    You save <span className="font-bold tabular-nums">{formatINR(result.savingsVs100Free)}</span> compared to the old 100-unit rule.
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {/* Clear Summary List */}
          <dl className="mt-6 divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] text-sm sm:text-base">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#334155]">Energy charges</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatINR(result.energyCharges)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#334155]">Fixed charges</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {formatINR(result.fixedCharges)}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#334155]">Electricity tax</dt>
              <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                {result.electricityTax === 0 && category !== 'commercial'
                  ? '₹0.00 (No tax)'
                  : formatINR(result.electricityTax)}
              </dd>
            </div>
            {category === 'domestic' && result.freeUnitsApplied > 0 && (
              <div className="flex items-center justify-between py-3">
                <dt className="text-[#334155]">
                  Value of free units ({formatUnits(result.freeUnitsApplied)} × ₹4.70)
                </dt>
                <dd className="font-mono font-semibold text-[#047857] tabular-nums">
                  {formatINR(result.estimatedFreeValueAtBaseRate)}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#334155]">Average per month</dt>
              <dd className="font-mono font-medium text-[#0F172A] tabular-nums">
                {formatINR(result.estimatedMonthlyCost)} / month
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#334155]">Late fee (if paid after 20 days)</dt>
              <dd className="font-mono text-[#475569] tabular-nums">
                +{formatINR(result.lateSurchargeBpsc)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
