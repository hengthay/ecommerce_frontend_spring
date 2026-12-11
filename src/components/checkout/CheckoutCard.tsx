import { LuMinus, LuPlus, LuTrash2 } from 'react-icons/lu';
import type { CartItem } from '../interfaceContext/Cart';

export interface CheckoutCartProps {
  item: CartItem;
  categoryName: string,
  stockCount: number,
  lineTotal: number,
  onUpdateQty: (productId: number, cartId: string, newQty: number) => void;
  onRemoveItem: (productId: number, cartId: string) => void;
}

const CheckoutCard = ({ item, categoryName, stockCount, lineTotal, onUpdateQty, onRemoveItem } : CheckoutCartProps) => {
  return (
    <div
      key={item.id}
      className="py-5 first:pt-4 last:pb-1 flex gap-4 sm:gap-5"
    >
      <img
        src={`http://localhost:8080${item.product.imageUrl}`}
        alt={item.product.title}
        className="h-24 w-20 sm:h-28 sm:w-22 shrink-0 rounded-xl border border-border-soft bg-canvas object-cover"
      />

      <div className="flex flex-1 min-w-0 flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {categoryName && (
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                {categoryName}
              </p>
            )}
            <h3 className="mt-0.5 truncate text-[15px] font-semibold text-heading">
              {item.product.title}
            </h3>
            <p className="mt-0.5 text-[12px] text-muted">
              ${item.product.price.toFixed(2)} each
              {typeof stockCount === 'number' &&
                ` · ${stockCount} left in stock`}
            </p>
          </div>

          <span className="shrink-0 text-[15px] font-bold tabular-nums text-heading">
            ${lineTotal.toFixed(2)}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-lg border border-border bg-canvas">
            <button
              type="button"
              disabled={item.quantity <= 1}
              onClick={() =>
                onUpdateQty(
                  item.product.id,
                  item.cartId,
                  item.quantity - 1
                )
              }
              aria-label="Decrease quantity"
              className="p-1.5 text-heading hover:bg-border/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <LuMinus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-8 px-2.5 text-center text-[12.5px] font-semibold tabular-nums text-heading">
              {item.quantity}
            </span>
            <button
              type="button"
              disabled={
                typeof stockCount === 'number' &&
                item.quantity >= stockCount
              }
              onClick={() =>
                onUpdateQty(
                  item.product.id,
                  item.cartId,
                  item.quantity + 1
                )
              }
              aria-label="Increase quantity"
              className="p-1.5 text-heading hover:bg-border/40 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <LuPlus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onRemoveItem(
                item.product.id,
                item.cartId
              )
            }
            className="inline-flex items-center gap-1 text-[12px] font-medium text-red-600/85 hover:text-red-600 transition-colors cursor-pointer"
          >
            <LuTrash2 className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckoutCard