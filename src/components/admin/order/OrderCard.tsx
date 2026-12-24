import { GoPencil } from 'react-icons/go';
import { Link } from 'react-router';
import { formatDateLabel } from '../../helper/dateFormat';
import type { OrderResponse } from '../../interfaceContext/Order';
import { getOrderStatusBadge, getPaymentStatusStyle } from '../../helper/orderStyleBadge';

interface OrderCardProps {
  order: OrderResponse,
  firstTitle: string,
  itemCount: number,
  location: string,
}

const OrderCard = ({ order, firstTitle, itemCount, location} : OrderCardProps) => {
  return (
    <tr
      key={order.id}
      className="transition-colors hover:bg-stone-50/70"
    >
      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-stone-700">
        #{order.id}
      </td>
      <td className="px-6 py-4">
        <div className="text-sm font-semibold text-stone-900">
          {firstTitle
            ? `${firstTitle}${order.items.length > 1
              ? ` +${order.items.length - 1} more`
              : ''
            }`
            : `${itemCount} item${itemCount === 1 ? '' : 's'}`}
        </div>
        <div className="text-xs text-stone-500">
          {location || 'No shipping address'}
          {itemCount > 0 ? ` · ${itemCount} qty` : ''}
        </div>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-600">
        {formatDateLabel(order.createdAt)}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusBadge(
            order.status
          )}`}
        >
          {order.status}
        </span>
      </td>
      <td
        className={`whitespace-nowrap px-6 py-4 text-xs uppercase tracking-wide ${getPaymentStatusStyle(
          order.paymentStatus
        )}`}
      >
        {order.paymentStatus}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-stone-900">
        ${Number(order.totalAmount ?? 0).toFixed(2)}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/orders/edit/${order.id}`}
            title="Edit / View order"
            aria-label={`Edit order ${order.id}`}
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#16382b]"
          >
            <GoPencil size={16} />
          </Link>
        </div>
      </td>
    </tr>
  )
}

export default OrderCard