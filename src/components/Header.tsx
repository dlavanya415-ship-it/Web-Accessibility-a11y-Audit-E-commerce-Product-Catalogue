import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  appName: string;
  cartCount: number;
  isCartOpen: boolean;
  onOpenCart: () => void;
}

export function Header({ appName, cartCount, isCartOpen, onOpenCart }: HeaderProps) {
  return (
    <header className="bg-[#FAF9F6] border-b border-[#E5E7EB]">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 min-h-[72px] flex items-center justify-between gap-8">
        <a
          href="#main-content"
          className="text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 hover:underline underline-offset-4"
        >
          {appName}
        </a>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B5563]">
          <a
            href="#catalogue-section"
            className="min-h-[44px] inline-flex items-center text-[#374151] hover:text-[#111827] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Catalogue
          </a>
          <a
            href="#category-tabs-heading"
            className="min-h-[44px] inline-flex items-center text-[#374151] hover:text-[#111827] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Categories
          </a>
          <a
            href="#performance-metrics"
            className="min-h-[44px] inline-flex items-center text-[#374151] hover:text-[#111827] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Performance
          </a>
          <a
            href="#contrast-audit"
            className="min-h-[44px] inline-flex items-center text-[#374151] hover:text-[#111827] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            Contrast Check
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-haspopup="dialog"
            aria-expanded={isCartOpen}
            aria-label={`Open shopping bag, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 bg-[#111827] text-white text-sm font-medium rounded-md hover:bg-[#1F2937] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
