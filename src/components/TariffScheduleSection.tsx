import { useState } from 'react';
import {
  COMMERCIAL_FIXED_RATE_PER_KW_MONTH,
  DOMESTIC_200_UP_TO_500_SLABS,
  DOMESTIC_ABOVE_500_SLABS,
  HANDLOOM_SLABS,
} from '../lib/tnTariff';

type ScheduleTab = 'domestic_low' | 'domestic_high' | 'other';

export function TariffScheduleSection() {
  const [tab, setTab] = useState<ScheduleTab>('domestic_low');

  return (
    <section id="tariffs" className="scroll-mt-20 border-t border-[#CBD5E1] py-12 sm:py-16">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Tamil Nadu unit rate list
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#334155]">
            Official 2-month electricity rates for TNPDCL (TANGEDCO), including the 200 free units home scheme.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tariff schedule tables"
          className="inline-flex flex-wrap rounded-lg bg-[#E2E8F0]/80 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'domestic_low'}
            onClick={() => setTab('domestic_low')}
            className={`min-h-[42px] rounded-md px-3.5 py-2 text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
              tab === 'domestic_low'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            Up to 500 units
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'domestic_high'}
            onClick={() => setTab('domestic_high')}
            className={`min-h-[42px] rounded-md px-3.5 py-2 text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
              tab === 'domestic_high'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            Above 500 units
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'other'}
            onClick={() => setTab('other')}
            className={`min-h-[42px] rounded-md px-3.5 py-2 text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
              tab === 'other'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            Others
          </button>
        </div>
      </div>

      {tab === 'domestic_low' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-3.5 text-xs text-[#475569]">
            Applies when total bi-monthly domestic consumption (LT-1A) is <span className="font-semibold text-[#0F172A]">500 units or less</span>. Fixed charges: ₹0 · Electricity tax: ₹0 (exempt).
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-2.5">Bi-monthly consumption slab</th>
                  <th className="px-5 py-2.5 text-right">Consumer rate / unit</th>
                  <th className="px-5 py-2.5 text-right">Max slab charge</th>
                  <th className="px-5 py-2.5">Subsidy note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {DOMESTIC_200_UP_TO_500_SLABS.map((slab) => {
                  const maxUnits = slab.to ? slab.to - slab.from : 0;
                  const maxAmt = maxUnits * slab.rate;
                  return (
                    <tr key={slab.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3 font-medium text-[#0F172A]">{slab.label}</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                        {slab.isFree ? (
                          <span className="text-[#047857]">₹0.00 (Free)</span>
                        ) : (
                          `₹${slab.rate.toFixed(2)}`
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-[#475569]">
                        ₹{maxAmt.toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#64748B]">
                        {slab.isFree
                          ? 'G.O.(Ms) No. 50 · May 2026 expanded free allowance'
                          : 'Telescopic slab after free 200 units'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'domestic_high' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-3.5 text-xs text-[#475569]">
            Applies when total bi-monthly domestic consumption (LT-1A) <span className="font-semibold text-[#92400E]">exceeds 500 units</span>. Free allowance drops from 200 to 100 units. Fixed charges: ₹0 · Electricity tax: ₹0 (exempt).
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-2.5">Bi-monthly consumption slab</th>
                  <th className="px-5 py-2.5 text-right">Consumer rate / unit</th>
                  <th className="px-5 py-2.5 text-right">Max slab charge</th>
                  <th className="px-5 py-2.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {DOMESTIC_ABOVE_500_SLABS.map((slab) => {
                  const maxUnits = slab.to ? slab.to - slab.from : null;
                  const maxAmt = maxUnits !== null ? maxUnits * slab.rate : null;
                  return (
                    <tr key={slab.id} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3 font-medium text-[#0F172A]">{slab.label}</td>
                      <td className="px-5 py-3 text-right font-mono font-semibold tabular-nums text-[#0F172A]">
                        {slab.isFree ? (
                          <span className="text-[#047857]">₹0.00 (Free)</span>
                        ) : (
                          `₹${slab.rate.toFixed(2)}`
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-[#475569]">
                        {maxAmt !== null ? `₹${maxAmt.toFixed(2)}` : 'Open-ended'}
                      </td>
                      <td className="px-5 py-3 text-xs text-[#64748B]">
                        {slab.isFree
                          ? 'Base 100 free units subsidy'
                          : slab.from === 100
                          ? 'Units 101–200 are billed once 500 is crossed'
                          : 'Telescopic slab rate'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'other' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <div className="border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Handloom (LT-1A) &amp; Hut (LT-1B)
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Huts (LT-1B) are 100% subsidized (₹0). Residential handlooms receive 300 free units bi-monthly.
              </p>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-2.5">Handloom slab</th>
                  <th className="px-5 py-2.5 text-right">Rate / unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {HANDLOOM_SLABS.map((slab) => (
                  <tr key={slab.id}>
                    <td className="px-5 py-2.5 text-[#0F172A]">{slab.label}</td>
                    <td className="px-5 py-2.5 text-right font-mono font-medium tabular-nums">
                      {slab.isFree ? (
                        <span className="text-[#047857]">₹0.00 (Free)</span>
                      ) : (
                        `₹${slab.rate.toFixed(2)}`
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden flex flex-col">
            <div className="border-b border-[#E2E8F0] px-5 py-3.5">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Commercial (LT-V)
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Non-telescopic threshold rate for shops, offices, and commercial establishments.
              </p>
            </div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-5 py-2.5">Component</th>
                  <th className="px-5 py-2.5 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                <tr>
                  <td className="px-5 py-3 text-[#0F172A]">Consumption ≤ 100 units</td>
                  <td className="px-5 py-3 text-right font-mono font-medium tabular-nums">
                    ₹6.65 / unit
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-[#0F172A]">Consumption &gt; 100 units (all units)</td>
                  <td className="px-5 py-3 text-right font-mono font-medium tabular-nums">
                    ₹10.45 / unit
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-[#0F172A]">Fixed / demand charge</td>
                  <td className="px-5 py-3 text-right font-mono font-medium tabular-nums">
                    ₹{COMMERCIAL_FIXED_RATE_PER_KW_MONTH} / kW / mo
                  </td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-[#0F172A]">TN Electricity Duty / Tax</td>
                  <td className="px-5 py-3 text-right font-mono font-medium tabular-nums">
                    5% of energy
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="mt-auto border-t border-[#F1F5F9] bg-[#F8FAFC] px-5 py-3 text-xs text-[#64748B]">
              ToD smart-meter commercial connections add +25% during peak hours (6–10 AM &amp; 6–10 PM) and give a 5% night rebate (10 PM–5 AM).
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
