import type { OrderResponse } from '../interfaceContext/Order';
import { formatDateLabel } from '../helper/dateFormat';
import { formatOrderCode } from '../helper/codeFormat';
import { getStatusBadgeClasses } from '../../page/OrderHistory';

interface OrderHistoryTableCartProps {
  order: OrderResponse,
  isSelected: boolean,
  paymentLabel: string,
  handleInspectOrder: (id: string) => void,
}

const OrderHistoryTableCard = ({ order, isSelected, paymentLabel, handleInspectOrder } : OrderHistoryTableCartProps) => {
  return (
    <tr
      key={order.id}
      onClick={() => handleInspectOrder(order.id)}
      className={`transition-colors cursor-pointer ${isSelected ? 'bg-canvas/60' : 'hover:bg-canvas/40'
        }`}
    >
      <td className="py-4 px-5 sm:px-7 font-mono font-bold text-heading whitespace-nowrap">
        {formatOrderCode(order.id)}
      </td>
      <td className="py-4 px-4 text-body whitespace-nowrap">
        {formatDateLabel(order.createdAt)}
      </td>
      <td className="py-4 px-4 whitespace-nowrap">
        <span
          className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide ${getStatusBadgeClasses(
            order.status
          )}`}
        >
          {order.status}
        </span>
      </td>
      <td className="py-4 px-4 whitespace-nowrap">
        <span
          className={`text-[11.5px] font-semibold uppercase tracking-wide ${paymentLabel === 'PAID'
              ? 'text-body'
              : 'text-[#9a6b3b]'
            }`}
        >
          {paymentLabel}
        </span>
      </td>
      <td className="py-4 px-4 font-mono font-bold tabular-nums text-heading whitespace-nowrap">
        ${Number(order.totalAmount).toFixed(2)}
      </td>
      <td className="py-4 px-5 sm:px-7 text-right whitespace-nowrap">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleInspectOrder(order.id);
          }}
          className="text-[12.5px] font-semibold text-heading hover:text-primary transition-colors cursor-pointer"
        >
          Inspect
        </button>
      </td>
    </tr>
  )
}

export default OrderHistoryTableCard