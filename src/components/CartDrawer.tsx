import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import type { Product } from '@/src/data/catalogue';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [orderConfirmedId, setOrderConfirmedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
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
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const subtotal = items.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0);
  const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleCheckout = () => {
    const confirmationCode = `KLR-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderConfirmedId(confirmationCode);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="w-full max-w-md bg-white h-full border-l border-[#D1D5DB] flex flex-col justify-between"
      >
        <div className="p-6 border-b border-[#E5E7EB] flex items-center justify-between gap-4">
          <h2 id="cart-drawer-title" className="text-xl font-semibold text-[#111827] tabular-nums">
            Shopping Bag ({totalCount})
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#D1D5DB] rounded-md text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {orderConfirmedId && items.length === 0 ? (
            <div
              role="status"
              className="p-5 bg-[#F3F4F6] border border-[#D1D5DB] rounded-lg"
            >
              <h3 className="text-base font-semibold text-[#111827]">
                Order {orderConfirmedId} Confirmed
              </h3>
              <p className="mt-2 text-sm text-[#374151]">
                Your specification request has been recorded. Continue browsing the catalogue or close this panel.
              </p>
            </div>
          ) : items.length === 0 ? (
            <p className="text-sm text-[#4B5563]">
              Your shopping bag is currently empty. Add items from the catalogue to review quantities and subtotal.
            </p>
          ) : (
            <ul className="space-y-5" aria-label="Shopping bag items">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="pb-5 border-b border-[#E5E7EB] flex items-start gap-4"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 object-cover rounded border border-[#E5E7EB] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-[#111827] truncate">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#4B5563] mt-0.5 tabular-nums">
                      ${product.price.toLocaleString()} each
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, -1)}
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-[#D1D5DB] rounded text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span
                        aria-label={`Quantity ${quantity}`}
                        className="w-8 text-center text-sm font-medium text-[#111827] tabular-nums"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, 1)}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center border border-[#D1D5DB] rounded text-[#111827] hover:bg-[#F3F4F6] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${product.name} from bag`}
                        className="ml-auto min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[#991B1B] hover:bg-[#FEF2F2] rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-6 border-t border-[#E5E7EB] bg-[#FAF9F6]">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-[#374151]">Subtotal</span>
            <span className="text-xl font-semibold text-[#111827] tabular-nums">
              ${subtotal.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleCheckout}
            className="mt-4 w-full min-h-[44px] px-5 py-2.5 bg-[#1D4ED8] text-white text-sm font-medium rounded-md hover:bg-[#1E40AF] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            Place Order Request
          </button>
        </div>
      </aside>
    </div>
  );
}
