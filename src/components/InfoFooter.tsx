import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';

export function InfoFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyHelpline = async () => {
    let copiedOk = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText('9498794987');
        copiedOk = true;
      }
    } catch {
      // Fallback below
    }
    if (!copiedOk) {
      try {
        const area = document.createElement('textarea');
        area.value = '9498794987';
        area.style.position = 'fixed';
        area.style.left = '-9999px';
        document.body.appendChild(area);
        area.focus();
        area.select();
        copiedOk = document.execCommand('copy');
        document.body.removeChild(area);
      } catch {
        copiedOk = false;
      }
    }
    if (copiedOk) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <>
      <section id="details" className="scroll-mt-20 border-t border-[#CBD5E1] py-12 sm:py-16">
        <div className="mb-8 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Tamil Nadu electricity details
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#334155]">
            Simple billing rules, free unit policy, helpline number, and official Tamil Nadu websites.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">200 free units scheme</h3>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#334155]">
              If a home uses 500 units or less in 2 months, the first 200 units are free (May 2026 rule, G.O. Ms. No. 50). Above 500 units, only 100 units are free.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Due date &amp; late fee</h3>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#334155]">
              Pay within 20 days of your meter reading date. Bills paid after the due date have a 1.5% late fee (BPSC).
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Taxes &amp; fixed charges</h3>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#334155]">
              Home connections (LT-1A) have ₹0 fixed charge and ₹0 electricity tax. Shops and offices (LT-V) pay load-based fixed charges and 5% tax.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Electricity board</h3>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#334155]">
              Power in Tamil Nadu is supplied by TNPDCL (formerly TANGEDCO) under rates set by TNERC.
            </p>
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Minnagam 24×7 helpline</h3>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#334155]">
              Call anytime for power cuts, meter doubts, or bill help in Tamil Nadu.
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="font-mono text-lg font-bold text-[#0F172A] tabular-nums">
                94987 94987
              </span>
              <button
                type="button"
                onClick={handleCopyHelpline}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#047857]" aria-hidden="true" />
                    <span className="text-[#047857]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-base font-semibold text-[#0F172A]">Official websites</h3>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#334155]">
              Check and pay your official Tamil Nadu electricity bill online:
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-5 text-[15px] font-semibold text-[#047857]">
              <a
                href="https://www.tnebnet.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:underline underline-offset-4"
              >
                <span>tnebnet.org</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://www.tnpdcl.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:underline underline-offset-4"
              >
                <span>tnpdcl.org</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#CBD5E1] bg-white py-6 print:hidden">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 text-sm text-[#475569] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            Minbill TN · Created by <strong className="font-semibold text-[#0F172A]">Inbaraj</strong>
          </span>
          <span className="text-xs text-[#64748B]">
            Independent Tamil Nadu electricity bill estimator (TNERC / TNPDCL). Actual bills may vary slightly.
          </span>
        </div>
      </footer>
    </>
  );
}
