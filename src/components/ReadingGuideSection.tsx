import { useState } from 'react';
import { ArrowUp, Gauge, FileText } from 'lucide-react';
import { formatUnits } from '../lib/tnTariff';

interface ReadingGuideSectionProps {
  previousReading: string;
  currentReading: string;
  onFocusBefore: () => void;
  onFocusAfter: () => void;
}

const DIGITAL_METER_IMAGE = '/src/assets/images/digital_electric_meter_1798775739592.jpg';

export function ReadingGuideSection({
  previousReading,
  currentReading,
  onFocusBefore,
  onFocusAfter,
}: ReadingGuideSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const beforeVal = Number(previousReading);
  const hasValidBefore = previousReading.trim() !== '' && Number.isFinite(beforeVal) && beforeVal >= 0;
  const displayBefore = hasValidBefore ? Math.round(beforeVal) : 12450;

  const afterVal = Number(currentReading);
  const hasValidAfter = currentReading.trim() !== '' && Number.isFinite(afterVal) && afterVal >= 0;
  const displayAfter = hasValidAfter ? Math.round(afterVal) : 12830;

  const row1Reading = Math.max(0, displayBefore - 590);
  const row2Reading = Math.max(0, displayBefore - 290);
  const row1Units = row2Reading - row1Reading;
  const row2Units = displayBefore - row2Reading;

  return (
    <section id="guide" className="scroll-mt-20 border-t border-[#CBD5E1] py-12 sm:py-16">
      <div className="mb-8 max-w-3xl">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          Where to find your meter numbers
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#334155]">
          Follow the highlighted spots below on your Tamil Nadu house EB card and electric meter to enter the right numbers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch">
        {/* Card 1: Tamil Nadu EB White Meter Card / Separate House Pamphlet */}
        <div className="flex flex-col rounded-xl border border-[#CBD5E1] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FEF3C7] text-sm font-bold text-[#92400E]">
              1
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              Old reading (from your EB card / pamphlet)
            </h3>
          </div>

          {/* Realistic clean Tamil Nadu white meter card visual (no garbled text) */}
          <div className="relative rounded-xl border border-[#CBD5E1] bg-[#E8ECEA] p-4 sm:p-5">
            <div className="rounded-md border border-[#94A3B8] bg-[#FCFDFB] shadow-xs overflow-hidden">
              {/* Pamphlet Header */}
              <div className="flex items-center justify-between border-b-2 border-[#0F766E] bg-[#F0FDFA] px-4 py-2.5">
                <div>
                  <div className="text-xs font-bold tracking-wide text-[#0F766E]">
                    TAMIL NADU (TNPDCL / TNEB)
                  </div>
                  <div className="text-[11px] text-[#334155]">
                    Domestic House White Meter Card (Bi-monthly)
                  </div>
                </div>
                <FileText className="h-5 w-5 text-[#0F766E] shrink-0" aria-hidden="true" />
              </div>

              {/* Card Table */}
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#94A3B8] bg-[#F8FAFC] text-[11px] font-semibold text-[#334155]">
                    <th className="px-3 py-2">Month</th>
                    <th className="px-3 py-2 text-right">Reading (kWh)</th>
                    <th className="px-3 py-2 text-right">Units</th>
                    <th className="px-3 py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1] font-mono tabular-nums">
                  <tr className="text-[#64748B]">
                    <td className="px-3 py-2.5 font-sans">Cycle 1</td>
                    <td className="px-3 py-2.5 text-right">{formatUnits(row1Reading)}</td>
                    <td className="px-3 py-2.5 text-right">—</td>
                    <td className="px-3 py-2.5 text-right font-sans">Paid</td>
                  </tr>
                  <tr className="text-[#64748B]">
                    <td className="px-3 py-2.5 font-sans">Cycle 2</td>
                    <td className="px-3 py-2.5 text-right">{formatUnits(row2Reading)}</td>
                    <td className="px-3 py-2.5 text-right">{formatUnits(row1Units)}</td>
                    <td className="px-3 py-2.5 text-right font-sans">Paid</td>
                  </tr>

                  {/* Highlighted Last Recorded Reading Row */}
                  <tr className="relative bg-[#FEF3C7]">
                    <td className="px-3 py-3 font-sans font-bold text-[#92400E]">
                      Last Bill
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span className="inline-block rounded-md border-2 border-[#D97706] bg-white px-2 py-0.5 text-base font-bold text-[#92400E]">
                        {formatUnits(displayBefore)}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-[#92400E]">
                      {formatUnits(row2Units)}
                    </td>
                    <td className="px-3 py-3 text-right font-sans text-xs font-semibold text-[#92400E]">
                      Use this
                    </td>
                  </tr>

                  <tr className="text-[#94A3B8]">
                    <td className="px-3 py-2.5 font-sans italic">This Bill</td>
                    <td className="px-3 py-2.5 text-right italic">Fill from meter</td>
                    <td className="px-3 py-2.5 text-right">—</td>
                    <td className="px-3 py-2.5 text-right font-sans">New</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-center justify-between text-xs sm:text-sm font-medium text-[#92400E]">
              <span>Highlighted box = last month&apos;s meter reading</span>
              <span className="font-mono font-bold tabular-nums">{formatUnits(displayBefore)}</span>
            </div>
          </div>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#334155]">
            Open your white meter card (house EB pamphlet) or check your last Tamil Nadu EB bill / SMS. Find the <strong className="text-[#0F172A]">last printed reading number</strong> highlighted in yellow and type it into <strong className="text-[#0F172A]">Before reading (Old)</strong>.
          </p>

          <div className="mt-auto pt-5">
            <button
              type="button"
              onClick={onFocusBefore}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#D97706] bg-[#FFFBEB] px-4 py-2.5 text-sm sm:text-base font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7] cursor-pointer"
            >
              <ArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Enter Before reading (Old)</span>
            </button>
          </div>
        </div>

        {/* Card 2: Digital Electric Meter Photo with Highlighted kWh Screen */}
        <div className="flex flex-col rounded-xl border border-[#CBD5E1] bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#D1FAE5] text-sm font-bold text-[#065F46]">
              2
            </span>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
              New reading (from your electric meter)
            </h3>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#E8ECEA]">
            {imgFailed ? (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#F1F5F9] p-6 text-center">
                <Gauge className="h-12 w-12 text-[#047857]" aria-hidden="true" />
                <p className="mt-3 text-base font-semibold text-[#0F172A]">
                  Digital Electric Meter Screen
                </p>
                <div className="mt-3 rounded-lg border-2 border-[#059669] bg-[#ECFDF5] px-5 py-2 font-mono text-2xl font-bold text-[#065F46] tabular-nums">
                  {formatUnits(displayAfter)} kWh
                </div>
              </div>
            ) : (
              <div className="relative aspect-[4/3] w-full">
                <img
                  src={DIGITAL_METER_IMAGE}
                  alt="Indian household digital single-phase electric meter with the kWh reading screen highlighted"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />

                {/* Highlight Frame strictly around the meter LCD display */}
                <div
                  className="pointer-events-none absolute rounded-md border-[3px] border-[#059669] shadow-[0_0_0_4px_rgba(5,150,105,0.28)]"
                  style={{
                    left: '40.5%',
                    top: '27.5%',
                    width: '19%',
                    height: '13%',
                  }}
                  aria-hidden="true"
                />

                {/* Crisp Callout Label pointing to the highlighted LCD screen */}
                <div
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 flex flex-col items-center"
                  style={{ top: '12%' }}
                >
                  <div className="rounded-md bg-[#065F46] px-3 py-1 text-xs sm:text-sm font-bold text-white shadow-md whitespace-nowrap">
                    Read kWh number here
                  </div>
                  <div className="h-3 w-0.5 bg-[#065F46]" aria-hidden="true" />
                </div>

                {/* Live value helper strip at bottom */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/55 to-transparent px-4 pt-8 pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-white">
                    <span>Highlighted screen = current consuming units</span>
                    <span className="font-mono font-bold tabular-nums">
                      {formatUnits(displayAfter)} kWh
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#334155]">
            Go to your electric meter on the wall. Wait for <strong className="text-[#0F172A]">kWh</strong> to show on the screen (or press the <strong className="text-[#0F172A]">SCROLL</strong> button). Type the highlighted digits into <strong className="text-[#0F172A]">After reading (New)</strong>.
          </p>

          <div className="mt-auto pt-5">
            <button
              type="button"
              onClick={onFocusAfter}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#059669] bg-[#ECFDF5] px-4 py-2.5 text-sm sm:text-base font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5] cursor-pointer"
            >
              <ArrowUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Enter After reading (New)</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
