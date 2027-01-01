export type TariffCategory = 'domestic' | 'handloom' | 'commercial' | 'hut';
export type DomesticScheme = '200_free' | '100_free';

export interface SlabLine {
  id: string;
  label: string;
  from: number;
  to: number | null; // null means infinity
  units: number;
  rate: number;
  amount: number;
  isFree: boolean;
  isActive: boolean;
}

export interface BillCalculationInput {
  category: TariffCategory;
  scheme: DomesticScheme;
  previousReading: number;
  currentReading: number;
  previousDate: string; // YYYY-MM-DD
  currentDate: string; // YYYY-MM-DD
  commercialLoadKw: number;
  applyCommercialTax: boolean;
  meterRollover: boolean; // handles 5-digit mechanical meter rollover (99999 -> 00000)
}

export interface BillCalculationResult {
  isValid: boolean;
  validationError: string | null;
  category: TariffCategory;
  scheme: DomesticScheme;
  units: number;
  freeUnitsApplied: number;
  paidUnits: number;
  cycleDays: number;
  dailyAverageUnits: number;
  energyCharges: number;
  fixedCharges: number;
  electricityTax: number;
  totalPayable: number;
  roundedPayable: number;
  effectiveRatePerUnit: number;
  estimatedMonthlyCost: number;
  lateSurchargeBpsc: number; // 1.5% per TNPDCL rules
  totalWithLateFee: number;
  dueDate: string | null; // currentDate + 20 days
  tierSummary: string;
  exceeds500Threshold: boolean;
  unitsTo500Threshold: number | null;
  // Domestic comparisons
  comparison100FreeTotal: number | null;
  comparison200FreeTotal: number | null;
  savingsVs100Free: number;
  estimatedFreeValueAtBaseRate: number; // freeUnits * 4.70 for domestic transparency
  cliffExtraVs500: number | null; // when > 500, how much higher than exactly 500 units
  slabs: SlabLine[];
}

export interface SavedReading {
  id: string;
  savedAt: string;
  label: string;
  serviceNumber: string;
  category: TariffCategory;
  scheme: DomesticScheme;
  previousReading: number;
  currentReading: number;
  previousDate: string;
  currentDate: string;
  commercialLoadKw: number;
  applyCommercialTax: boolean;
  units: number;
  freeUnitsApplied: number;
  totalPayable: number;
  dueDate: string | null;
}

interface RawSlab {
  id: string;
  label: string;
  from: number;
  to: number | null;
  rate: number;
  isFree?: boolean;
}

export const DOMESTIC_200_UP_TO_500_SLABS: RawSlab[] = [
  { id: 'd200-0-200', label: '0 – 200 units', from: 0, to: 200, rate: 0, isFree: true },
  { id: 'd200-201-400', label: '201 – 400 units', from: 200, to: 400, rate: 4.7 },
  { id: 'd200-401-500', label: '401 – 500 units', from: 400, to: 500, rate: 6.3 },
];

export const DOMESTIC_100_UP_TO_500_SLABS: RawSlab[] = [
  { id: 'd100-0-100', label: '0 – 100 units', from: 0, to: 100, rate: 0, isFree: true },
  { id: 'd100-101-200', label: '101 – 200 units', from: 100, to: 200, rate: 2.35 },
  { id: 'd100-201-400', label: '201 – 400 units', from: 200, to: 400, rate: 4.7 },
  { id: 'd100-401-500', label: '401 – 500 units', from: 400, to: 500, rate: 6.3 },
];

export const DOMESTIC_ABOVE_500_SLABS: RawSlab[] = [
  { id: 'd500p-0-100', label: '0 – 100 units', from: 0, to: 100, rate: 0, isFree: true },
  { id: 'd500p-101-400', label: '101 – 400 units', from: 100, to: 400, rate: 4.7 },
  { id: 'd500p-401-500', label: '401 – 500 units', from: 400, to: 500, rate: 6.3 },
  { id: 'd500p-501-600', label: '501 – 600 units', from: 500, to: 600, rate: 8.4 },
  { id: 'd500p-601-800', label: '601 – 800 units', from: 600, to: 800, rate: 9.45 },
  { id: 'd500p-801-1000', label: '801 – 1,000 units', from: 800, to: 1000, rate: 10.5 },
  { id: 'd500p-1001-plus', label: 'Above 1,000 units', from: 1000, to: null, rate: 11.55 },
];

export const HANDLOOM_SLABS: RawSlab[] = [
  { id: 'hl-0-300', label: '0 – 300 units', from: 0, to: 300, rate: 0, isFree: true },
  { id: 'hl-301-400', label: '301 – 400 units', from: 300, to: 400, rate: 4.7 },
  { id: 'hl-401-500', label: '401 – 500 units', from: 400, to: 500, rate: 6.3 },
  { id: 'hl-501-600', label: '501 – 600 units', from: 500, to: 600, rate: 8.4 },
  { id: 'hl-601-800', label: '601 – 800 units', from: 600, to: 800, rate: 9.45 },
  { id: 'hl-801-1000', label: '801 – 1,000 units', from: 800, to: 1000, rate: 10.5 },
  { id: 'hl-1001-plus', label: 'Above 1,000 units', from: 1000, to: null, rate: 11.55 },
];

export const COMMERCIAL_FIXED_RATE_PER_KW_MONTH = 110; // ₹110 / kW / month
export const COMMERCIAL_TAX_RATE = 0.05; // 5% Tamil Nadu Electricity Duty / Tax
export const DOMESTIC_BASE_SUBSIDY_REF_RATE = 4.7; // reference unit value for free-unit subsidy summary
export const DUE_DATE_OFFSET_DAYS = 20;
export const BPSC_LATE_RATE = 0.015; // 1.5% belated payment surcharge

export const CATEGORY_LABELS: Record<TariffCategory, string> = {
  domestic: 'Domestic (LT-1A)',
  handloom: 'Handloom (LT-1A)',
  commercial: 'Commercial (LT-V)',
  hut: 'Hut (LT-1B)',
};

export const CATEGORY_SHORT_LABELS: Record<TariffCategory, string> = {
  domestic: 'Domestic',
  handloom: 'Handloom',
  commercial: 'Commercial',
  hut: 'Hut',
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function evaluateTelescopic(units: number, rawSlabs: RawSlab[]): {
  slabs: SlabLine[];
  energyCharges: number;
  freeUnits: number;
} {
  let energyCharges = 0;
  let freeUnits = 0;

  const slabs: SlabLine[] = rawSlabs.map((slab) => {
    const upper = slab.to === null ? Infinity : slab.to;
    const unitsInSlab = Math.max(0, Math.min(units, upper) - slab.from);
    const amount = round2(unitsInSlab * slab.rate);
    const isFree = Boolean(slab.isFree || slab.rate === 0);

    energyCharges = round2(energyCharges + amount);
    if (isFree) {
      freeUnits += unitsInSlab;
    }

    return {
      id: slab.id,
      label: slab.label,
      from: slab.from,
      to: slab.to,
      units: round2(unitsInSlab),
      rate: slab.rate,
      amount,
      isFree,
      isActive: unitsInSlab > 0,
    };
  });

  return { slabs, energyCharges, freeUnits: round2(freeUnits) };
}

export function calculateDomesticEnergyOnly(units: number, scheme: DomesticScheme): number {
  const safeUnits = Math.max(0, units);
  if (safeUnits <= 500) {
    const raw =
      scheme === '200_free' ? DOMESTIC_200_UP_TO_500_SLABS : DOMESTIC_100_UP_TO_500_SLABS;
    return evaluateTelescopic(safeUnits, raw).energyCharges;
  }
  return evaluateTelescopic(safeUnits, DOMESTIC_ABOVE_500_SLABS).energyCharges;
}

export function computeDaysBetween(startIso: string, endIso: string): number {
  if (!startIso || !endIso) return 60;
  const start = new Date(`${startIso}T00:00:00`);
  const end = new Date(`${endIso}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 60;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 60;
}

export function addDaysToIso(isoDate: string, days: number): string | null {
  if (!isoDate) return null;
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return null;
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateTamilNaduBill(input: BillCalculationInput): BillCalculationResult {
  const prev = Number(input.previousReading);
  const curr = Number(input.currentReading);
  const cycleDays = computeDaysBetween(input.previousDate, input.currentDate);
  const dueDate = addDaysToIso(input.currentDate, DUE_DATE_OFFSET_DAYS);

  const emptyResult = (error: string): BillCalculationResult => ({
    isValid: false,
    validationError: error,
    category: input.category,
    scheme: input.scheme,
    units: 0,
    freeUnitsApplied: 0,
    paidUnits: 0,
    cycleDays,
    dailyAverageUnits: 0,
    energyCharges: 0,
    fixedCharges: 0,
    electricityTax: 0,
    totalPayable: 0,
    roundedPayable: 0,
    effectiveRatePerUnit: 0,
    estimatedMonthlyCost: 0,
    lateSurchargeBpsc: 0,
    totalWithLateFee: 0,
    dueDate,
    tierSummary: '—',
    exceeds500Threshold: false,
    unitsTo500Threshold: null,
    comparison100FreeTotal: null,
    comparison200FreeTotal: null,
    savingsVs100Free: 0,
    estimatedFreeValueAtBaseRate: 0,
    cliffExtraVs500: null,
    slabs: [],
  });

  if (Number.isNaN(prev) || Number.isNaN(curr) || prev < 0 || curr < 0) {
    return emptyResult('Enter valid non-negative meter readings.');
  }

  let units = 0;
  if (curr < prev) {
    if (input.meterRollover && prev <= 99999 && curr <= 99999) {
      units = round2(100000 - prev + curr);
    } else {
      return emptyResult(
        'The after reading is smaller than the before reading. Please check your meter numbers or tap Swap numbers.'
      );
    }
  } else {
    units = round2(curr - prev);
  }

  let slabs: SlabLine[] = [];
  let energyCharges = 0;
  let fixedCharges = 0;
  let electricityTax = 0;
  let freeUnitsApplied = 0;
  let tierSummary = '';
  let exceeds500Threshold = false;
  let unitsTo500Threshold: number | null = null;
  let comparison100FreeTotal: number | null = null;
  let comparison200FreeTotal: number | null = null;
  let savingsVs100Free = 0;
  let estimatedFreeValueAtBaseRate = 0;
  let cliffExtraVs500: number | null = null;

  if (input.category === 'domestic') {
    comparison200FreeTotal = calculateDomesticEnergyOnly(units, '200_free');
    comparison100FreeTotal = calculateDomesticEnergyOnly(units, '100_free');

    if (units <= 500) {
      const raw =
        input.scheme === '200_free' ? DOMESTIC_200_UP_TO_500_SLABS : DOMESTIC_100_UP_TO_500_SLABS;
      const evaluated = evaluateTelescopic(units, raw);
      slabs = evaluated.slabs;
      energyCharges = evaluated.energyCharges;
      freeUnitsApplied = evaluated.freeUnits;
      unitsTo500Threshold = round2(500 - units);
      tierSummary =
        input.scheme === '200_free'
          ? '≤ 500 units tier · 200 free units applied'
          : '≤ 500 units tier · 100 free units applied';
      if (input.scheme === '200_free') {
        savingsVs100Free = round2(Math.max(0, comparison100FreeTotal - comparison200FreeTotal));
      }
    } else {
      exceeds500Threshold = true;
      const evaluated = evaluateTelescopic(units, DOMESTIC_ABOVE_500_SLABS);
      slabs = evaluated.slabs;
      energyCharges = evaluated.energyCharges;
      freeUnitsApplied = evaluated.freeUnits;
      tierSummary = '> 500 units tier · 100 free units applied';
      const costAt500 = calculateDomesticEnergyOnly(500, input.scheme);
      cliffExtraVs500 = round2(energyCharges - costAt500);
    }

    estimatedFreeValueAtBaseRate = round2(freeUnitsApplied * DOMESTIC_BASE_SUBSIDY_REF_RATE);
  } else if (input.category === 'handloom') {
    const evaluated = evaluateTelescopic(units, HANDLOOM_SLABS);
    slabs = evaluated.slabs;
    energyCharges = evaluated.energyCharges;
    freeUnitsApplied = evaluated.freeUnits;
    tierSummary = 'Residential Handloom · 300 free units bi-monthly';
    estimatedFreeValueAtBaseRate = round2(freeUnitsApplied * DOMESTIC_BASE_SUBSIDY_REF_RATE);
  } else if (input.category === 'hut') {
    slabs = [
      {
        id: 'hut-all',
        label: 'All consumed units',
        from: 0,
        to: null,
        units,
        rate: 0,
        amount: 0,
        isFree: true,
        isActive: units > 0,
      },
    ];
    energyCharges = 0;
    freeUnitsApplied = units;
    tierSummary = 'LT-1B Hut · Fully subsidized by Govt. of Tamil Nadu';
  } else {
    // Commercial LT-V (non-telescopic threshold)
    const rate = units <= 100 ? 6.65 : 10.45;
    energyCharges = round2(units * rate);
    const loadKw = Math.max(1, Number(input.commercialLoadKw) || 1);
    const billingMonths = Math.max(1, cycleDays / 30);
    // Standard bi-monthly factor is 2 months
    const fixedFactor = cycleDays >= 45 && cycleDays <= 75 ? 2 : Math.round(billingMonths * 10) / 10;
    fixedCharges = round2(loadKw * COMMERCIAL_FIXED_RATE_PER_KW_MONTH * fixedFactor);
    electricityTax = input.applyCommercialTax ? round2(energyCharges * COMMERCIAL_TAX_RATE) : 0;
    freeUnitsApplied = 0;

    slabs = [
      {
        id: 'comm-0-100',
        label: 'Up to 100 units (flat rate)',
        from: 0,
        to: 100,
        units: units <= 100 ? units : 0,
        rate: 6.65,
        amount: units <= 100 ? energyCharges : 0,
        isFree: false,
        isActive: units <= 100 && units > 0,
      },
      {
        id: 'comm-101-plus',
        label: 'Above 100 units (all units)',
        from: 100,
        to: null,
        units: units > 100 ? units : 0,
        rate: 10.45,
        amount: units > 100 ? energyCharges : 0,
        isFree: false,
        isActive: units > 100,
      },
    ];

    tierSummary =
      units <= 100
        ? `LT-V Commercial · ≤ 100 units @ ₹6.65/unit`
        : `LT-V Commercial · > 100 units @ ₹10.45/unit (all units)`;
  }

  const paidUnits = round2(Math.max(0, units - freeUnitsApplied));
  const totalPayable = round2(energyCharges + fixedCharges + electricityTax);
  const roundedPayable = Math.round(totalPayable);
  const effectiveRatePerUnit = units > 0 ? round2(totalPayable / units) : 0;
  const dailyAverageUnits = cycleDays > 0 ? round2(units / cycleDays) : 0;
  const estimatedMonthlyCost = cycleDays > 0 ? round2((totalPayable / cycleDays) * 30) : 0;
  const lateSurchargeBpsc = round2(totalPayable * BPSC_LATE_RATE);
  const totalWithLateFee = round2(totalPayable + lateSurchargeBpsc);

  return {
    isValid: true,
    validationError: null,
    category: input.category,
    scheme: input.scheme,
    units,
    freeUnitsApplied,
    paidUnits,
    cycleDays,
    dailyAverageUnits,
    energyCharges,
    fixedCharges,
    electricityTax,
    totalPayable,
    roundedPayable,
    effectiveRatePerUnit,
    estimatedMonthlyCost,
    lateSurchargeBpsc,
    totalWithLateFee,
    dueDate,
    tierSummary,
    exceeds500Threshold,
    unitsTo500Threshold,
    comparison100FreeTotal,
    comparison200FreeTotal,
    savingsVs100Free,
    estimatedFreeValueAtBaseRate,
    cliffExtraVs500,
    slabs,
  };
}

export function formatINR(amount: number, decimals = 2): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatUnits(units: number): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: Number.isInteger(units) ? 0 : 1,
    maximumFractionDigits: 2,
  }).format(units);
}

export function formatDateShort(isoDate: string | null): string {
  if (!isoDate) return '—';
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getDefaultDates(): { previousDate: string; currentDate: string } {
  const today = new Date();
  const prev = new Date(today);
  prev.setDate(prev.getDate() - 60);
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return {
    previousDate: fmt(prev),
    currentDate: fmt(today),
  };
}

export const DOMESTIC_SAMPLE_COMPARISON_POINTS = [100, 150, 200, 300, 400, 500, 501, 600, 800, 1000];
