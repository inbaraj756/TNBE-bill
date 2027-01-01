import { useState } from 'react';
import { Menu, Printer, X } from 'lucide-react';

interface HeaderProps {
  onPrint: () => void;
}

const NAV_LINKS = [
  { href: '#calculator', label: 'Calculator' },
  { href: '#guide', label: 'How to Read' },
  { href: '#breakdown', label: 'Breakdown' },
  { href: '#tariffs', label: 'Rates' },
  { href: '#history', label: 'Saved Bills' },
];

export function Header({ onPrint }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#calculator"
          className="font-display text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          Minbill TN
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-[15px] font-medium text-[#334155]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#0F172A] hover:underline hover:underline-offset-8 decoration-[#047857] decoration-2"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#047857] px-4 py-2 text-sm sm:text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#065F46] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Print Bill</span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#0F172A] transition-colors hover:bg-[#F1F5F9] md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5E7EB] bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
