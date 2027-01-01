import { useEffect, useState } from 'react';
import { Check, Copy, ImageDown, Printer, X } from 'lucide-react';
import {
  type BillCalculationResult,
  CATEGORY_LABELS,
  formatINR,
  formatUnits,
} from '../lib/tnTariff';

interface PrintReceiptProps {
  isOpen: boolean;
  onClose: () => void;
  result: BillCalculationResult;
  previousReading: string;
  currentReading: string;
}

function formatCanvasINR(amount: number, decimals = 2): string {
  const num = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
  return `₹${num}`;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy copy
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function PrintReceipt({
  isOpen,
  onClose,
  result,
  previousReading,
  currentReading,
}: PrintReceiptProps) {
  const [copied, setCopied] = useState(false);
  const [printNote, setPrintNote] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const printedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handlePrintNow = () => {
    setPrintNote(null);
    try {
      window.focus();
      window.print();
      // Helpful note for sandboxed preview iframes that ignore window.print()
      setPrintNote('If the print window did not open in this preview, use Download Image or Copy Summary below.');
    } catch {
      setPrintNote('Print dialog is blocked in this browser view. Use Download Image or Copy Summary to print.');
    }
  };

  const handleDownloadImage = () => {
    const scale = 2;
    const width = 900;
    const padX = 48;
    const contentW = width - padX * 2;

    const extraRows =
      (result.fixedCharges > 0 ? 1 : 0) + (result.electricityTax > 0 ? 1 : 0);
    const totalRows = result.slabs.length + extraRows;
    const rowH = 44;
    const height = 430 + totalRows * rowH;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setPrintNote('Image export is not supported in this browser. Please use Print Now or Copy Summary.');
      return;
    }

    ctx.scale(scale, scale);

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle outer frame
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    // Top Emerald Accent Bar
    ctx.fillStyle = '#047857';
    ctx.fillRect(16, 16, width - 32, 8);

    const sans = '"DM Sans", system-ui, -apple-system, sans-serif';
    const mono = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

    // Header
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 28px ${sans}`;
    ctx.textAlign = 'left';
    ctx.fillText('Minbill TN — Electricity Bill Estimate', padX, 52);

    ctx.fillStyle = '#475569';
    ctx.font = `400 14px ${sans}`;
    ctx.fillText('Tamil Nadu (TNPDCL / TNERC) · Bi-monthly calculation summary', padX, 90);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#475569';
    ctx.font = `500 13px ${sans}`;
    ctx.fillText(`Date: ${printedDate}`, width - padX, 56);
    ctx.fillText(`Type: ${CATEGORY_LABELS[result.category]}`, width - padX, 78);

    // Divider
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 126);
    ctx.lineTo(width - padX, 126);
    ctx.stroke();

    // Summary Metadata Row
    ctx.textAlign = 'left';
    ctx.font = `400 14px ${sans}`;
    ctx.fillStyle = '#475569';
    ctx.fillText('Tariff rule:', padX, 148);
    ctx.fillStyle = '#0F172A';
    ctx.font = `600 14px ${sans}`;
    ctx.fillText(result.tierSummary, padX + 82, 148);

    ctx.fillStyle = '#475569';
    ctx.font = `400 14px ${sans}`;
    ctx.fillText('Units used:', padX, 174);
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 15px ${mono}`;
    ctx.fillText(`${formatUnits(result.units)} units`, padX + 82, 173);

    ctx.textAlign = 'right';
    const beforeText = previousReading || '0';
    ctx.font = `600 15px ${mono}`;
    const beforeWidth = ctx.measureText(beforeText).width;
    ctx.fillStyle = '#0F172A';
    ctx.fillText(beforeText, width - padX, 147);
    ctx.fillStyle = '#475569';
    ctx.font = `400 14px ${sans}`;
    ctx.fillText('Before reading:', width - padX - beforeWidth - 8, 148);

    const afterText = currentReading || '0';
    ctx.font = `600 15px ${mono}`;
    const afterWidth = ctx.measureText(afterText).width;
    ctx.fillStyle = '#0F172A';
    ctx.fillText(afterText, width - padX, 173);
    ctx.fillStyle = '#475569';
    ctx.font = `400 14px ${sans}`;
    ctx.fillText('After reading:', width - padX - afterWidth - 8, 174);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, 208);
    ctx.lineTo(width - padX, 208);
    ctx.stroke();

    // Table Header
    let y = 230;
    const colUnitsX = padX + contentW * 0.56;
    const colRateX = padX + contentW * 0.76;
    const colAmtX = width - padX;

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(padX, y - 8, contentW, 34);
    ctx.fillStyle = '#475569';
    ctx.font = `600 13px ${sans}`;
    ctx.textAlign = 'left';
    ctx.fillText('Unit range', padX + 12, y);
    ctx.textAlign = 'right';
    ctx.fillText('Units', colUnitsX, y);
    ctx.fillText('Rate (₹)', colRateX, y);
    ctx.fillText('Amount (₹)', colAmtX - 12, y);

    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, y + 26);
    ctx.lineTo(width - padX, y + 26);
    ctx.stroke();

    y += 40;

    // Helper for drawing table row
    const drawRow = (label: string, isFree: boolean, unitsText: string, rateText: string, amtText: string) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0F172A';
      ctx.font = `500 15px ${sans}`;
      ctx.fillText(isFree ? `${label} (Free)` : label, padX + 12, y);

      ctx.textAlign = 'right';
      ctx.font = `500 15px ${mono}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(unitsText, colUnitsX, y);
      ctx.fillStyle = isFree ? '#047857' : '#334155';
      ctx.fillText(rateText, colRateX, y);
      ctx.fillStyle = '#0F172A';
      ctx.font = `600 15px ${mono}`;
      ctx.fillText(amtText, colAmtX - 12, y);

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, y + 30);
      ctx.lineTo(width - padX, y + 30);
      ctx.stroke();

      y += rowH;
    };

    for (const slab of result.slabs) {
      drawRow(
        slab.label,
        slab.isFree,
        formatUnits(slab.units),
        slab.isFree ? '0.00' : slab.rate.toFixed(2),
        formatCanvasINR(slab.amount)
      );
    }

    if (result.fixedCharges > 0) {
      drawRow('Fixed charges', false, '—', '—', formatCanvasINR(result.fixedCharges));
    }

    if (result.electricityTax > 0) {
      drawRow('Electricity tax (5%)', false, '—', '5.00%', formatCanvasINR(result.electricityTax));
    }

    // Total Bar
    y += 12;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(width - padX, y);
    ctx.stroke();

    y += 22;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = `500 14px ${sans}`;
    ctx.fillText(
      `Free units: ${formatUnits(result.freeUnitsApplied)}   ·   Paid units: ${formatUnits(result.paidUnits)}`,
      padX,
      y + 8
    );
    ctx.font = `400 13px ${sans}`;
    ctx.fillText(
      `Late fee after 20 days (1.5% BPSC): ${formatCanvasINR(result.lateSurchargeBpsc)} (Total: ${formatCanvasINR(result.totalWithLateFee)})`,
      padX,
      y + 34
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748B';
    ctx.font = `500 13px ${sans}`;
    ctx.fillText('Estimated total to pay', width - padX, y);
    ctx.fillStyle = '#047857';
    ctx.font = `700 38px ${mono}`;
    ctx.fillText(formatCanvasINR(result.totalPayable), width - padX, y + 20);
    ctx.fillStyle = '#64748B';
    ctx.font = `400 13px ${sans}`;
    ctx.fillText(`Rounded: ${formatCanvasINR(result.roundedPayable, 0)}`, width - padX, y + 66);

    // Footer
    const footerY = height - 56;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, footerY - 14);
    ctx.lineTo(width - padX, footerY - 14);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = `400 12px ${sans}`;
    ctx.fillText(
      'Created by Inbaraj · Published TNERC / TNPDCL Tamil Nadu rates · Helpline: 94987 94987 · tnebnet.org / tnpdcl.org',
      padX,
      footerY
    );

    const fileName = `minbill-tn-${result.units}-units.png`;
    const triggerDownload = (url: string, revoke: boolean) => {
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (revoke) {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    };

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (blob) {
          triggerDownload(URL.createObjectURL(blob), true);
        } else {
          triggerDownload(canvas.toDataURL('image/png'), false);
        }
      }, 'image/png');
    } else {
      triggerDownload(canvas.toDataURL('image/png'), false);
    }
  };

  const handleCopySummary = async () => {
    const lines = [
      'Minbill TN — Tamil Nadu Electricity Bill Estimate',
      `Type: ${CATEGORY_LABELS[result.category]}`,
      `Rule: ${result.tierSummary}`,
      `Before reading: ${previousReading || '0'}`,
      `After reading: ${currentReading || '0'}`,
      `Units used: ${formatUnits(result.units)} (Free: ${formatUnits(result.freeUnitsApplied)}, Paid: ${formatUnits(result.paidUnits)})`,
      `Amount to pay: ${formatINR(result.totalPayable)} (Rounded: ${formatINR(result.roundedPayable, 0)})`,
      `Late fee after 20 days (1.5%): +${formatINR(result.lateSurchargeBpsc)}`,
      'Helpline: 94987 94987 | Created by Inbaraj',
    ];
    const ok = await copyTextSafe(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const receiptBody = (
    <div
      id="printable-receipt"
      className="bg-white text-[#0F172A] p-6 sm:p-8"
    >
      <div className="border-b-2 border-[#0F172A] pb-4 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Minbill TN — Electricity Bill Estimate
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Tamil Nadu (TNPDCL / TNERC) · Bi-monthly calculation summary
          </p>
        </div>
        <div className="text-left sm:text-right text-xs sm:text-sm text-[#475569]">
          <div>Date: {printedDate}</div>
          <div>Type: {CATEGORY_LABELS[result.category]}</div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm border-b border-[#CBD5E1] pb-4">
        <div className="space-y-1">
          <div>
            <span className="text-[#475569]">Tariff rule:</span>{' '}
            <span className="font-semibold text-[#0F172A]">{result.tierSummary}</span>
          </div>
          <div>
            <span className="text-[#475569]">Units used:</span>{' '}
            <span className="font-mono font-bold text-[#0F172A] tabular-nums">
              {formatUnits(result.units)} units
            </span>
          </div>
        </div>
        <div className="space-y-1 sm:text-right">
          <div>
            <span className="text-[#475569]">Before reading:</span>{' '}
            <span className="font-mono font-semibold tabular-nums">{previousReading || '0'}</span>
          </div>
          <div>
            <span className="text-[#475569]">After reading:</span>{' '}
            <span className="font-mono font-semibold tabular-nums">{currentReading || '0'}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-[#0F172A] text-xs font-semibold text-[#475569]">
              <th className="py-2 pr-3">Unit range</th>
              <th className="py-2 px-2 text-right">Units</th>
              <th className="py-2 px-2 text-right">Rate (₹)</th>
              <th className="py-2 pl-2 text-right">Amount (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {result.slabs.map((slab) => (
              <tr key={slab.id}>
                <td className="py-2.5 pr-3">
                  {slab.label}{' '}
                  {slab.isFree && <span className="font-medium text-[#047857]">(Free)</span>}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                  {formatUnits(slab.units)}
                </td>
                <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                  {slab.isFree ? '0.00' : slab.rate.toFixed(2)}
                </td>
                <td className="py-2.5 pl-2 text-right font-mono tabular-nums">
                  {formatINR(slab.amount)}
                </td>
              </tr>
            ))}
            {result.fixedCharges > 0 && (
              <tr>
                <td className="py-2.5 pr-3">Fixed charges</td>
                <td className="py-2.5 px-2 text-right">—</td>
                <td className="py-2.5 px-2 text-right">—</td>
                <td className="py-2.5 pl-2 text-right font-mono tabular-nums">
                  {formatINR(result.fixedCharges)}
                </td>
              </tr>
            )}
            {result.electricityTax > 0 && (
              <tr>
                <td className="py-2.5 pr-3">Electricity tax (5%)</td>
                <td className="py-2.5 px-2 text-right">—</td>
                <td className="py-2.5 px-2 text-right">5.00%</td>
                <td className="py-2.5 pl-2 text-right font-mono tabular-nums">
                  {formatINR(result.electricityTax)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t-2 border-[#0F172A] pt-4">
        <div className="text-xs sm:text-sm text-[#475569] space-y-1">
          <div>
            Free units:{' '}
            <strong className="text-[#047857]">{formatUnits(result.freeUnitsApplied)}</strong> · Paid
            units: <strong className="text-[#0F172A]">{formatUnits(result.paidUnits)}</strong>
          </div>
          <div>
            Late fee after 20 days (1.5% BPSC): {formatINR(result.lateSurchargeBpsc)} (Total:{' '}
            {formatINR(result.totalWithLateFee)})
          </div>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-xs text-[#64748B]">Estimated total to pay</div>
          <div className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
            {formatINR(result.totalPayable)}
          </div>
          <div className="text-xs text-[#64748B]">
            Rounded: {formatINR(result.roundedPayable, 0)}
          </div>
        </div>
      </div>

      <p className="mt-6 border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B]">
        Created by Inbaraj · Estimate based on published TNERC / TNPDCL Tamil Nadu rates (including 200 free units domestic scheme under G.O.(Ms) No. 50). Check official bills at tnebnet.org / tnpdcl.org. Helpline: 94987 94987.
      </p>
    </div>
  );

  // When modal is closed, keep a clean print-only copy so Ctrl+P / Cmd+P always works.
  if (!isOpen) {
    return <div className="hidden print:block">{receiptBody}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 print:static print:bg-transparent print:p-0"
      role="dialog"
      aria-modal="true"
      aria-label="Bill receipt preview and print options"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-2xl print:max-h-none print:max-w-none print:rounded-none print:border-0 print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Toolbar (hidden when printing) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrintNow}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#047857] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#065F46] cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print Now</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadImage}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer whitespace-nowrap"
            >
              <ImageDown className="h-4 w-4" aria-hidden="true" />
              <span>Download Image</span>
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                  <span className="text-[#047857]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close print preview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {printNote && (
          <div className="border-b border-[#FDE68A] bg-[#FFFBEB] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#92400E] print:hidden">
            {printNote}
          </div>
        )}

        <div className="overflow-y-auto print:overflow-visible">{receiptBody}</div>
      </div>
    </div>
  );
}
