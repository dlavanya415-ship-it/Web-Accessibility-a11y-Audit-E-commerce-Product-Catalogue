import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Product } from '@/src/data/catalogue';

interface ProductDetailDialogProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (product: Product) => void;
}

export function ProductDetailDialog({
  product,
  onClose,
  onAddToBag,
}: ProductDetailDialogProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!product) {
      return;
    }

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-dialog-title"
        className="bg-white border border-[#D1D5DB] rounded-lg max-w-3xl w-full overflow-hidden grid grid-cols-1 md:grid-cols-2"
      >
        <div className="bg-[#F3F2EE] aspect-[4/3] md:aspect-auto md:h-full">
          <img
            src={product.imageUrl}
            alt={product.imageAlt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-medium text-[#4B5563]">
                {product.category}
                <span aria-hidden="true" className="mx-1.5">
                  ·
                </span>
                {product.designer}
              </p>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#D1D5DB] rounded-md text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <h2 id="pdp-dialog-title" className="mt-2 text-2xl font-semibold text-[#111827]">
              {product.name}
            </h2>

            <p className="mt-2 text-2xl font-semibold text-[#111827] tabular-nums">
              ${product.price.toLocaleString()}
            </p>

            <dl className="mt-6 space-y-3 border-t border-[#E5E7EB] pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563]">SKU</dt>
                <dd className="font-mono text-[#111827] tabular-nums">{product.sku}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563]">Material</dt>
                <dd className="text-[#111827] text-right">{product.material}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563]">Dimensions</dt>
                <dd className="font-mono text-[#111827] tabular-nums">{product.dimensions}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563]">Availability</dt>
                <dd className="font-medium text-[#111827]">
                  {product.stockStatus === 'In Stock'
                    ? `In Stock (${product.stockCount} units)`
                    : product.stockStatus}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#4B5563]">Rating</dt>
                <dd className="text-[#111827] tabular-nums">{product.rating} / 5.0</dd>
              </div>
            </dl>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => {
                onAddToBag(product);
                onClose();
              }}
              className="flex-1 min-h-[44px] px-5 py-2.5 bg-[#111827] text-white text-sm font-medium rounded-md hover:bg-[#1F2937] transition-colors cursor-pointer"
            >
              Add to Shopping Bag
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
