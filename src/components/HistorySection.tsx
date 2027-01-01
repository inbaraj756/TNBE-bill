import { useMemo, useState } from 'react';
import { ArrowUpRight, BookmarkPlus, Download, Search, Trash2 } from 'lucide-react';
import {
  type SavedReading,
  type TariffCategory,
  CATEGORY_SHORT_LABELS,
  formatDateShort,
  formatINR,
  formatUnits,
} from '../lib/tnTariff';

interface HistorySectionProps {
  readings: SavedReading[];
  onLoadReading: (reading: SavedReading) => void;
  onDeleteReading: (id: string) => void;
  onClearAll: () => void;
  onSaveCurrent: () => void;
}

export function HistorySection({
  readings,
  onLoadReading,
  onDeleteReading,
  onClearAll,
  onSaveCurrent,
}: HistorySectionProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TariffCategory>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return readings.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        String(item.previousReading).includes(q) ||
        String(item.currentReading).includes(q) ||
        String(item.units).includes(q) ||
        CATEGORY_SHORT_LABELS[item.category].toLowerCase().includes(q)
      );
    });
  }, [readings, query, categoryFilter]);

  const handleExportCsv = () => {
    if (readings.length === 0) return;
    const headers = [
      'Saved Date',
      'Category',
      'Scheme',
      'Before Reading',
      'After Reading',
      'Units Used',
      'Free Units',
      'Total Payable (INR)',
    ];
    const escape = (val: string | number | null) => {
      const s = val === null ? '' : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = readings.map((r) => [
      r.savedAt,
      CATEGORY_SHORT_LABELS[r.category],
      r.category === 'domestic' ? (r.scheme === '200_free' ? '200 free' : '100 free') : 'Standard',
      r.previousReading,
      r.currentReading,
      r.units,
      r.freeUnitsApplied,
      r.totalPayable.toFixed(2),
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tamil-nadu-eb-readings.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="history" className="scroll-mt-20 border-t border-[#CBD5E1] py-12 sm:py-16">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Saved bills
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#334155]">
            Your saved readings stay on this device so you can check them again anytime.
          </p>
        </div>

        {readings.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download CSV</span>
            </button>
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          </div>
        )}
      </div>

      {readings.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center">
          <h3 className="font-display text-lg font-semibold text-[#0F172A]">
            No bills saved yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm sm:text-base text-[#475569]">
            Click Save this bill to keep a record of your meter reading and bill amount here.
          </p>
          <button
            type="button"
            onClick={onSaveCurrent}
            className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#047857] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#065F46] cursor-pointer"
          >
            <BookmarkPlus className="h-5 w-5" aria-hidden="true" />
            <span>Save current bill</span>
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-[#CBD5E1] bg-white overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-[#E2E8F0] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search reading number"
                aria-label="Search saved bills"
                className="h-11 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] pl-9 pr-3 text-sm sm:text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#047857] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F1F5F9] p-1">
              {(['all', 'domestic', 'handloom', 'commercial', 'hut'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[36px] rounded-md px-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-white text-[#0F172A] shadow-xs'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {cat === 'all' ? 'All' : CATEGORY_SHORT_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs sm:text-sm font-semibold text-[#475569]">
                  <th className="px-5 py-3">Saved on</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3 text-right">Before → After</th>
                  <th className="px-3 py-3 text-right">Units</th>
                  <th className="px-3 py-3 text-right">Bill</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-sm sm:text-base text-[#475569]">
                      No saved bills match your search.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3.5 text-[#334155] whitespace-nowrap tabular-nums">
                        {formatDateShort(item.savedAt)}
                      </td>
                      <td className="px-3 py-3.5 text-[#334155] whitespace-nowrap">
                        {CATEGORY_SHORT_LABELS[item.category]}
                        {item.category === 'domestic' && (
                          <span className="text-[#475569]">
                            {' '}· {item.scheme === '200_free' ? '200 free' : '100 free'}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatUnits(item.previousReading)} → {formatUnits(item.currentReading)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatUnits(item.units)}
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                        {formatINR(item.totalPayable)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onLoadReading(item)}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#047857]/30 bg-[#ECFDF5] px-3 text-sm font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5] cursor-pointer"
                          >
                            <span>Use</span>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteReading(item.id)}
                            aria-label={`Delete bill for ${item.units} units`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#475569] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
