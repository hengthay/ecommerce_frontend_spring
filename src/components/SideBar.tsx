import React from 'react';
import { LuX, LuShoppingBag, LuPlus, LuMinus, LuTrash2 } from 'react-icons/lu';
import { Link } from 'react-router';

export interface CartItem {
  id: number;
  title: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

interface CartProps {
  isCartOpen: boolean;
  handleOpenCart: () => void;
  items?: CartItem[];
  onUpdateQty?: (id: number, delta: number) => void;
  onRemoveItem?: (id: number) => void;
}

const SideBar: React.FC<CartProps> = ({
  isCartOpen,
  handleOpenCart,
  items = [],
  onUpdateQty,
  onRemoveItem,
}) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      <div
        onClick={handleOpenCart}
        className={`fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] transition-opacity duration-300 ${
          isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Shopping bag"
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-surface border-l border-border-soft shadow-xl flex flex-col transition-transform duration-300 ease-in-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="px-6 py-4 border-b border-divider flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LuShoppingBag className="w-4 h-4 text-primary stroke-[2]" />
            <h2 className="font-serif text-lg font-bold text-heading">
              Your Bag ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleOpenCart}
            aria-label="Close bag"
            className="p-1.5 rounded-lg text-muted hover:text-heading hover:bg-canvas transition-colors cursor-pointer"
          >
            <LuX className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <p className="font-serif text-lg font-medium text-heading">
                Your bag is empty
              </p>
              <p className="text-[13px] text-body mt-1 max-w-56">
                Explore organic linen layers and merino staples to get started.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 pb-4 border-b border-divider last:border-b-0"
              >
                <img
                  src={`http://localhost:8080${item.imageUrl}`}
                  alt={item.title}
                  className="w-18 h-22 rounded-lg object-cover bg-canvas border border-border-soft shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[13.5px] font-semibold text-heading truncate">
                      {item.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem?.(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="text-muted hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <LuTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[13px] font-medium text-body mt-0.5">
                    ${item.price.toFixed(2)}
                  </p>

                  <div className="flex items-center gap-2 mt-3">
                    <div className="inline-flex items-center rounded-md border border-border bg-canvas">
                      <button
                        type="button"
                        onClick={() => onUpdateQty?.(item.id, -1)}
                        className="p-1 text-heading hover:bg-border/40 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <LuMinus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-[12px] font-semibold text-heading">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty?.(item.id, 1)}
                        className="p-1 text-heading hover:bg-border/40 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <LuPlus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-divider bg-canvas/60 space-y-4">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-body font-medium">Subtotal</span>
              <span className="font-semibold text-heading">${subtotal.toFixed(2)}</span>
            </div>
            <Link
              to="/checkout"
              onClick={handleOpenCart}
              className="block w-full text-center rounded-lg bg-primary py-2.5 text-[13.5px] font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </>
  );
};

export default SideBar;