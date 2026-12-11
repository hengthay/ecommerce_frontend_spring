import React from 'react';
import { LuMinus, LuPlus, LuTrash2 } from 'react-icons/lu';
import type { CartItem } from '../interfaceContext/Cart';

export interface CartCardProps {
  item: CartItem;
  onUpdateQty: (productId: number, cartId: string, newQty: number) => void;
  onRemoveItem: (productId: number, cartId: string) => void;
}

const CartCard: React.FC<CartCardProps> = ({
  item,
  onUpdateQty,
  onRemoveItem,
}) => {
  const lineTotal = item.totalPrice ?? item.product.price * item.quantity;

  return (
    <div className="group flex gap-3.5 rounded-xl border border-border-soft bg-canvas/50 p-3 transition-colors hover:border-border">

      <div className="relative h-22 w-18 shrink-0 overflow-hidden rounded-lg border border-border-soft bg-surface">
        <img
          src={`http://localhost:8080${item.product.imageUrl}`}
          alt={item.product.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[13.5px] font-semibold leading-snug text-heading">
              {item.product.title}
            </h3>
            <button
              type="button"
              onClick={() => onRemoveItem(item.product.id, item.cartId)}
              aria-label={`Remove ${item.product.title}`}
              title="Remove item"
              className="shrink-0 rounded-md p-1 text-muted transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <LuTrash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-0.5 text-[11.5px] text-muted">
            ${item.product.price.toFixed(2)}
          </p>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-lg border border-border bg-surface shadow-2xs">
            <button
              type="button"
              disabled={item.quantity <= 1}
              onClick={() =>
                onUpdateQty(item.product.id, item.cartId, item.quantity - 1)
              }
              aria-label="Decrease quantity"
              className="rounded-l-lg p-1.5 text-heading transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <LuMinus className="h-3 w-3" />
            </button>

            <span className="min-w-7 px-2 text-center text-[12px] font-semibold tabular-nums text-heading">
              {item.quantity}
            </span>

            <button
              type="button"
              onClick={() =>
                onUpdateQty(item.product.id, item.cartId, item.quantity + 1)
              }
              aria-label="Increase quantity"
              className="rounded-r-lg p-1.5 text-heading transition-colors hover:bg-canvas cursor-pointer"
            >
              <LuPlus className="h-3 w-3" />
            </button>
          </div>

          <span className="text-[13.5px] font-semibold tabular-nums text-heading">
            ${lineTotal.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CartCard;