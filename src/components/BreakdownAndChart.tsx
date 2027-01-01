import { useMemo } from 'react';
import {
  type BillCalculationResult,
  type DomesticScheme,
  type TariffCategory,
  DOMESTIC_SAMPLE_COMPARISON_POINTS,
  calculateDomesticEnergyOnly,
  formatINR,
  formatUnits,
} from '../lib/tnTariff';

interface BreakdownAndChartProps {
  result: BillCalculationResult;
  category: TariffCategory;
  scheme: DomesticScheme;
}

export function BreakdownAndChart({ result, category, scheme }: BreakdownAndChartProps) {
  // Build SVG path points for domestic bill curve (0 to 1200 units)
  const chartData = useMemo(() => {
    const sampleUnits = [
      0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 501, 550, 600, 700, 800, 900, 1000, 1100,
      1200,
    ];
    return sampleUnits.map((u) => ({
      u,
      cost200: calculateDomesticEnergyOnly(u, '200_free'),
      cost100: calculateDomesticEnergyOnly(u, '100_free'),
    }));
  }, []);

  const svgW = 540;
  const svgH = 260;
  const padL = 58;
  const padR = 20;
  const padT = 20;
  const padB = 38;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxU = 1200;
  const maxCost = 9600;

  const toX = (u: number) => padL + (Math.min(Math.max(u, 0), maxU) / maxU) * plotW;
  const toY = (c: number) => padT + plotH - (Math.min(Math.max(c, 0), maxCost) / maxCost) * plotH;

  const path200 = chartData
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.u).toFixed(1)} ${toY(p.cost200).toFixed(1)}`)
    .join(' ');
  const path100 = chartData
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.u).toFixed(1)} ${toY(p.cost100).toFixed(1)}`)
    .join(' ');

  const currentClampedUnits = Math.min(result.units, maxU);
  const currentCurveCost =
    category === 'domestic'
      ? calculateDomesticEnergyOnly(currentClampedUnits, scheme)
      : Math.min(result.totalPayable, maxCost);

  const yTicks = [0, 2000, 4000, 6000, 8000];
  const xTicks = [0, 200, 400, 500, 800, 1000, 1200];

  return (
    <section id="breakdown" className="scroll-mt-20 border-t border-[#E2E8F0] py-12 sm:py-16">
      <div className="mb-6 max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
          How your bill is calculated
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-[#334155]">
          Here is the step-by-step split of your units and charges for each slab.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Slab Table */}
        <div className="flex flex-col rounded-xl border border-[#CBD5E1] bg-white lg:col-span-6 overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <h3 className="text-base font-semibold text-[#0F172A]">
              Slab calculation
            </h3>
            <span className="text-sm font-medium text-[#475569] tabular-nums">
              {formatUnits(result.units)} units total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm sm:text-base">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs sm:text-sm font-semibold text-[#475569]">
                  <th className="px-5 py-3">Unit range</th>
                  <th className="px-3 py-3 text-right">Units</th>
                  <th className="px-3 py-3 text-right">Rate</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {result.slabs.map((slab) => (
                  <tr
                    key={slab.id}
                    className={`transition-colors ${
                      slab.isActive ? 'bg-white' : 'bg-white text-[#94A3B8]'
                    }`}
                  >
                    <td className="px-5 py-3 font-medium">
                      <span>{slab.label}</span>
                      {slab.isFree && slab.isActive && (
                        <span className="ml-2 text-xs font-medium text-[#047857]">Free</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {formatUnits(slab.units)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      {slab.isFree ? '₹0.00' : `₹${slab.rate.toFixed(2)}`}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-medium tabular-nums">
                      {formatINR(slab.amount)}
                    </td>
                  </tr>
                ))}

                {result.fixedCharges > 0 && (
                  <tr className="bg-[#F8FAFC]">
                    <td className="px-5 py-3 font-medium text-[#334155]">
                      Fixed / demand charge
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[#64748B] tabular-nums">
                      —
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[#64748B] tabular-nums">
                      Load-based
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-medium text-[#0F172A] tabular-nums">
                      {formatINR(result.fixedCharges)}
                    </td>
                  </tr>
                )}

                {result.electricityTax > 0 && (
                  <tr className="bg-[#F8FAFC]">
                    <td className="px-5 py-3 font-medium text-[#334155]">
                      Electricity duty / tax (5%)
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[#64748B] tabular-nums">
                      —
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-[#64748B] tabular-nums">
                      5.00%
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-medium text-[#0F172A] tabular-nums">
                      {formatINR(result.electricityTax)}
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
                  <td className="px-5 py-3.5 font-semibold text-[#0F172A]">Total payable</td>
                  <td className="px-3 py-3.5 text-right font-mono font-semibold text-[#0F172A] tabular-nums">
                    {formatUnits(result.units)}
                  </td>
                  <td className="px-3 py-3.5 text-right font-mono text-xs text-[#64748B] tabular-nums">
                    avg ₹{result.effectiveRatePerUnit.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-base font-bold text-[#0F172A] tabular-nums">
                    {formatINR(result.totalPayable)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* SVG Bill Curve Comparing 200 Free vs 100 Free */}
        <div className="flex flex-col rounded-xl border border-[#E2E8F0] bg-white p-5 lg:col-span-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Domestic bill curve (0 – 1,200 units)
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Shows the ₹478.40 jump when consumption moves from 500 to 501 units.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#475569]">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="inline-block h-0.5 w-3.5 bg-[#047857]" />
                200 free
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-[#64748B]" />
                100 free
              </span>
            </div>
          </div>

          <div className="mt-4 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              role="img"
              aria-label="Chart comparing Tamil Nadu domestic electricity bill under 200 free units versus 100 free units from 0 to 1200 units"
              className="h-auto w-full min-w-[340px]"
            >
              {/* Horizontal gridlines */}
              {yTicks.map((tick) => {
                const y = toY(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-[#64748B] font-mono text-[10px]"
                    >
                      ₹{tick / 1000 === 0 ? '0' : `${tick / 1000}k`}
                    </text>
                  </g>
                );
              })}

              {/* 500-unit vertical cliff guide */}
              <line
                x1={toX(500)}
                y1={padT}
                x2={toX(500)}
                y2={padT + plotH}
                stroke="#D97706"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              <text
                x={toX(500) + 5}
                y={padT + 11}
                className="fill-[#B45309] text-[10px] font-medium"
              >
                500-unit cliff
              </text>

              {/* X-axis labels */}
              {xTicks.map((tick) => (
                <text
                  key={tick}
                  x={toX(tick)}
                  y={svgH - 12}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[10px]"
                >
                  {tick}
                </text>
              ))}

              {/* 100 free curve (dashed slate) */}
              <path
                d={path100}
                fill="none"
                stroke="#64748B"
                strokeWidth={1.75}
                strokeDasharray="4 4"
              />

              {/* 200 free curve (solid emerald) */}
              <path d={path200} fill="none" stroke="#047857" strokeWidth={2.5} />

              {/* Current reading point */}
              {result.isValid && category === 'domestic' && (
                <g>
                  <circle
                    cx={toX(currentClampedUnits)}
                    cy={toY(currentCurveCost)}
                    r={6}
                    fill="#FFFFFF"
                    stroke={result.exceeds500Threshold ? '#D97706' : '#047857'}
                    strokeWidth={2.5}
                  />
                  <line
                    x1={toX(currentClampedUnits)}
                    y1={toY(currentCurveCost) + 6}
                    x2={toX(currentClampedUnits)}
                    y2={padT + plotH}
                    stroke={result.exceeds500Threshold ? '#D97706' : '#047857'}
                    strokeWidth={1}
                    strokeOpacity={0.35}
                  />
                </g>
              )}
            </svg>
          </div>

          <div className="mt-auto pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
            <span>
              {category === 'domestic'
                ? `Your reading: ${formatUnits(result.units)} units (${formatINR(result.totalPayable)})`
                : 'Curve shown for Domestic LT-1A comparison'}
            </span>
            <span className="tabular-nums">500 u: ₹1,570 · 501 u: ₹2,048.40</span>
          </div>
        </div>
      </div>

      {/* Compact Quick Reference Comparison Row */}
      {category === 'domestic' && (
        <div className="mt-6 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3">
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Quick comparison: 200 free units vs previous 100 free units
            </h3>
            <span className="text-xs text-[#64748B]">Bi-monthly domestic LT-1A</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#64748B]">
                  <th className="px-4 py-2.5">Units</th>
                  {DOMESTIC_SAMPLE_COMPARISON_POINTS.map((u) => (
                    <th key={u} className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                      {u}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                <tr>
                  <td className="px-4 py-2.5 font-medium text-[#047857] whitespace-nowrap">
                    200 free (May 2026)
                  </td>
                  {DOMESTIC_SAMPLE_COMPARISON_POINTS.map((u) => (
                    <td
                      key={u}
                      className={`px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap ${
                        Math.round(result.units) === u
                          ? 'bg-[#ECFDF5] font-bold text-[#065F46]'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      {formatINR(calculateDomesticEnergyOnly(u, '200_free'), 0)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#475569] whitespace-nowrap">
                    100 free (Previous)
                  </td>
                  {DOMESTIC_SAMPLE_COMPARISON_POINTS.map((u) => (
                    <td
                      key={u}
                      className="px-3 py-2.5 text-right font-mono text-[#64748B] tabular-nums whitespace-nowrap"
                    >
                      {formatINR(calculateDomesticEnergyOnly(u, '100_free'), 0)}
                    </td>
                  ))}
                </tr>
                <tr className="bg-[#F8FAFC]">
                  <td className="px-4 py-2.5 font-medium text-[#334155] whitespace-nowrap">
                    Savings
                  </td>
                  {DOMESTIC_SAMPLE_COMPARISON_POINTS.map((u) => {
                    const diff =
                      calculateDomesticEnergyOnly(u, '100_free') -
                      calculateDomesticEnergyOnly(u, '200_free');
                    return (
                      <td
                        key={u}
                        className={`px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap ${
                          diff > 0 ? 'font-medium text-[#047857]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {diff > 0 ? `-${formatINR(diff, 0)}` : '—'}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
