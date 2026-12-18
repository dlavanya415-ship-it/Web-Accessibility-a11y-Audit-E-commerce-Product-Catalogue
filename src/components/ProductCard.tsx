import { useState } from 'react';
import { Package } from 'lucide-react';
import type { Product } from '@/src/data/catalogue';

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product, triggerElement: HTMLElement | null) => void;
  onAddToBag: (product: Product) => void;
}

export function ProductCard({ product, onInspect, onAddToBag }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5">
      <div className="aspect-[4/3] w-full bg-[#F3F2EE] overflow-hidden relative">
        {!imageFailed ? (
          <img
            src={product.imageUrl}
            alt={product.imageAlt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={product.imageAlt}
            className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EFECE6] text-[#374151]"
          >
            <Package className="w-8 h-8 mb-2 text-[#4B5563]" aria-hidden="true" />
            <span className="text-sm font-medium text-[#111827]">{product.name}</span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#4B5563] tracking-wide">
            <span>{product.category}</span>
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            <span>{product.material}</span>
          </p>

          <h3 className="mt-1.5 text-base font-semibold text-[#111827] leading-snug">
            {product.name}
          </h3>

          <p className="mt-1 text-xs font-mono text-[#4B5563] tabular-nums">
            SKU {product.sku}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            <span>{product.dimensions}</span>
          </p>
        </div>

        <div className="pt-3 border-t border-[#F3F4F6]">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-base font-semibold text-[#111827] tabular-nums">
              ${product.price.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-[#374151]">
              {product.stockStatus === 'In Stock'
                ? `In Stock (${product.stockCount})`
                : product.stockStatus}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => onInspect(product, e.currentTarget)}
              aria-label={`View specifications for ${product.name}`}
              className="flex-1 min-h-[44px] px-3 py-2 border border-[#D1D5DB] bg-white text-[#111827] text-sm font-medium rounded-md hover:bg-[#F9FAFB] transition-colors whitespace-nowrap cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => onAddToBag(product)}
              aria-label={`Add ${product.name} to shopping bag`}
              className="flex-1 min-h-[44px] px-3 py-2 bg-[#111827] text-white text-sm font-medium rounded-md hover:bg-[#1F2937] transition-colors whitespace-nowrap cursor-pointer"
            >
              Add to Bag
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
