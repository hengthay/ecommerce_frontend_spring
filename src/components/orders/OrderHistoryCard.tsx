import type { OrderItemDto } from '../interfaceContext/Order';

interface OrderHistoryCardProps {
  item: OrderItemDto;
  qty: number;
  unitPrice: number;
}

const OrderHistoryCard = ({ item, qty, unitPrice } : OrderHistoryCardProps) => {
  return (
    <div
      key={item.id}
      className="flex items-center justify-between gap-4 rounded-xl bg-canvas border border-border-soft/70 px-3.5 py-3"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <img
          src={`${import.meta.env.VITE_BASE_URL}${item.product.imageUrl}`}
          alt={item.product.title}
          className="h-12 w-12 shrink-0 rounded-lg object-cover border border-border-soft bg-surface"
        />
        <div className="min-w-0">
          <p className="text-[13.5px] font-semibold text-heading truncate">
            {item.product.title}
          </p>
          <p className="text-[12px] text-muted mt-0.5">
            Qty: {qty} · Price at purchase: $
            {unitPrice.toFixed(2)}
          </p>
        </div>
      </div>

      <span className="font-mono text-[13.5px] font-bold tabular-nums text-heading shrink-0">
        ${(unitPrice * qty).toFixed(2)}
      </span>
    </div>
  )
}

export default OrderHistoryCard