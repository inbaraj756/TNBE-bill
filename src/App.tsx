import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { CalculatorSection } from './components/CalculatorSection';
import { ReadingGuideSection } from './components/ReadingGuideSection';
import { BreakdownAndChart } from './components/BreakdownAndChart';
import { TariffScheduleSection } from './components/TariffScheduleSection';
import { HistorySection } from './components/HistorySection';
import { InfoFooter } from './components/InfoFooter';
import { PrintReceipt } from './components/PrintReceipt';
import {
  type DomesticScheme,
  type SavedReading,
  type TariffCategory,
  calculateTamilNaduBill,
  getDefaultDates,
} from './lib/tnTariff';

const STORAGE_HISTORY_KEY = 'minbill_tn_history_v1';
const STORAGE_LAST_INPUT_KEY = 'minbill_tn_last_input_v2';

interface StoredInput {
  category: TariffCategory;
  scheme: DomesticScheme;
  previousReading: string;
  currentReading: string;
  commercialLoadKw: string;
  applyCommercialTax: boolean;
}

function loadInitialHistory(): SavedReading[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialInput(): StoredInput {
  const fallback: StoredInput = {
    category: 'domestic',
    scheme: '200_free',
    previousReading: '12450',
    currentReading: '12830',
    commercialLoadKw: '2',
    applyCommercialTax: true,
  };
  try {
    const raw = localStorage.getItem(STORAGE_LAST_INPUT_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StoredInput>;
    return {
      ...fallback,
      ...parsed,
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [initialInput] = useState<StoredInput>(() => loadInitialInput());
  const defaultDates = useMemo(() => getDefaultDates(), []);

  const [category, setCategory] = useState<TariffCategory>(initialInput.category);
  const [scheme, setScheme] = useState<DomesticScheme>(initialInput.scheme);
  const [previousReading, setPreviousReading] = useState(initialInput.previousReading);
  const [currentReading, setCurrentReading] = useState(initialInput.currentReading);
  const [commercialLoadKw, setCommercialLoadKw] = useState(initialInput.commercialLoadKw);
  const [applyCommercialTax, setApplyCommercialTax] = useState(initialInput.applyCommercialTax);

  const [history, setHistory] = useState<SavedReading[]>(() => loadInitialHistory());
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [highlightedField, setHighlightedField] = useState<'before' | 'after' | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const focusReadingInput = (field: 'before' | 'after') => {
    setHighlightedField(field);
    const id = field === 'before' ? 'before-reading' : 'after-reading';
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => el.focus({ preventScroll: true }), 250);
    }
    setTimeout(() => setHighlightedField(null), 2600);
  };

  useEffect(() => {
    const payload: StoredInput = {
      category,
      scheme,
      previousReading,
      currentReading,
      commercialLoadKw,
      applyCommercialTax,
    };
    try {
      localStorage.setItem(STORAGE_LAST_INPUT_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [category, scheme, previousReading, currentReading, commercialLoadKw, applyCommercialTax]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const result = useMemo(
    () =>
      calculateTamilNaduBill({
        category,
        scheme,
        previousReading: previousReading.trim() === '' ? NaN : Number(previousReading),
        currentReading: currentReading.trim() === '' ? NaN : Number(currentReading),
        previousDate: defaultDates.previousDate,
        currentDate: defaultDates.currentDate,
        commercialLoadKw: Number(commercialLoadKw) || 1,
        applyCommercialTax,
        meterRollover: false,
      }),
    [category, scheme, previousReading, currentReading, defaultDates, commercialLoadKw, applyCommercialTax]
  );

  const handleSaveReading = () => {
    if (!result.isValid) return;
    const entry: SavedReading = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString().slice(0, 10),
      label: '',
      serviceNumber: '',
      category,
      scheme,
      previousReading: Number(previousReading),
      currentReading: Number(currentReading),
      previousDate: defaultDates.previousDate,
      currentDate: defaultDates.currentDate,
      commercialLoadKw: Number(commercialLoadKw) || 1,
      applyCommercialTax,
      units: result.units,
      freeUnitsApplied: result.freeUnitsApplied,
      totalPayable: result.totalPayable,
      dueDate: result.dueDate,
    };
    setHistory((prev) => [entry, ...prev]);
    setSaveFeedback('Saved!');
    setTimeout(() => setSaveFeedback(null), 2200);
  };

  const handleLoadReading = (reading: SavedReading) => {
    setCategory(reading.category);
    setScheme(reading.scheme);
    setPreviousReading(String(reading.previousReading));
    setCurrentReading(String(reading.currentReading));
    setCommercialLoadKw(String(reading.commercialLoadKw));
    setApplyCommercialTax(reading.applyCommercialTax);
    const el = document.getElementById('calculator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteReading = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setHistory([]);
  };

  const handleApplyPresetUnits = (units: number) => {
    const base = Number(previousReading);
    const validBase = Number.isFinite(base) && base >= 0 ? base : 10000;
    setPreviousReading(String(validBase));
    setCurrentReading(String(validBase + units));
  };

  const handleSwapReadings = () => {
    setPreviousReading(currentReading);
    setCurrentReading(previousReading);
  };

  const handleReset = () => {
    setCategory('domestic');
    setScheme('200_free');
    setPreviousReading('0');
    setCurrentReading('0');
    setCommercialLoadKw('2');
    setApplyCommercialTax(true);
  };

  const handlePrint = () => {
    setIsPrintOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] text-[#0F172A]">
      <Header onPrint={handlePrint} />

      <main className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 print:hidden">
        <CalculatorSection
          category={category}
          onCategoryChange={setCategory}
          scheme={scheme}
          onSchemeChange={setScheme}
          previousReading={previousReading}
          onPreviousReadingChange={setPreviousReading}
          currentReading={currentReading}
          onCurrentReadingChange={setCurrentReading}
          commercialLoadKw={commercialLoadKw}
          onCommercialLoadKwChange={setCommercialLoadKw}
          applyCommercialTax={applyCommercialTax}
          onApplyCommercialTaxChange={setApplyCommercialTax}
          result={result}
          onSaveReading={handleSaveReading}
          onReset={handleReset}
          onApplyPresetUnits={handleApplyPresetUnits}
          onSwapReadings={handleSwapReadings}
          saveFeedback={saveFeedback}
          highlightedField={highlightedField}
        />

        <ReadingGuideSection
          previousReading={previousReading}
          currentReading={currentReading}
          onFocusBefore={() => focusReadingInput('before')}
          onFocusAfter={() => focusReadingInput('after')}
        />

        {result.isValid && (
          <BreakdownAndChart result={result} category={category} scheme={scheme} />
        )}

        <TariffScheduleSection />

        <HistorySection
          readings={history}
          onLoadReading={handleLoadReading}
          onDeleteReading={handleDeleteReading}
          onClearAll={handleClearAll}
          onSaveCurrent={handleSaveReading}
        />

        <InfoFooter />
      </main>

      <PrintReceipt
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        result={result}
        previousReading={previousReading}
        currentReading={currentReading}
      />
    </div>
  );
}
