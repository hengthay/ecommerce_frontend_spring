import { GoEye, GoHistory, GoTrash } from 'react-icons/go';
import { Link } from 'react-router';
import type { Cart } from '../../interfaceContext/Cart';

interface CartCardProps {
  cart: Cart,
  totalQty: number,
  handleOnDelete: (id: string) => void,
  handleOnReactivate: (id: string) => void
}
const CartCard = ({ cart, totalQty, handleOnDelete, handleOnReactivate } : CartCardProps) => {
  return (
    <tr
      key={cart.id}
      className="transition-colors hover:bg-stone-50/70"
    >
      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-medium text-stone-700">
        {cart.id}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-stone-800">
        user #{cart.userId}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-stone-900">
        {totalQty}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-stone-900">
        ${Number(cart.totalPrice ?? 0).toFixed(2)}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${cart.active
              ? 'bg-green-300 text-[#1d4c37]'
              : 'bg-stone-200 text-stone-600'
            }`}
        >
          {cart.active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/carts/${cart.id}`}
            title="Inspect cart"
            aria-label={`Inspect cart ${cart.id}`}
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#16382b]"
          >
            <GoEye size={16} />
          </Link>

          {
            cart.active ? (
              <button
                type="button"
                onClick={() => handleOnDelete(cart.id)}
                title="Delete cart"
                aria-label={`Delete cart ${cart.id}`}
                className="cursor-pointer rounded-lg p-2 text-stone-500 transition-colors hover:bg-red-50 hover:text-red-700"
              >
                <GoTrash size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleOnReactivate(cart.id)}
                title="Restore"
                aria-label={`Restore ${cart.id}`}
                className="cursor-pointer rounded-lg p-2 text-stone-500 transition-colors hover:bg-[#e3ece5] hover:text-[#16382b]"
              >
                <GoHistory size={16} />
            </button>
            )
          }
        </div>
      </td>
    </tr>
  )
}

export default CartCard
