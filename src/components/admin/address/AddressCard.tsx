import { GoHistory, GoPencil, GoTrash } from 'react-icons/go';
import { Link } from 'react-router';
import type { Address } from '../../interfaceContext/Address';

interface AddressCardProps {
  address: Address,
  isBusy: boolean,
  handleOnDeactivate: (addressId: number) => void,
  handleOnReactivate: (addressId: number) => void,
}

const AddressCard = ({ address, isBusy, handleOnDeactivate, handleOnReactivate }: AddressCardProps) => {
  return (
    <tr
      key={address.id}
      className="transition-colors hover:bg-stone-50/70"
    >
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-500">
        #{address.id}
      </td>
      <td className="px-6 py-4">
        <div className="text-sm font-semibold text-stone-900">
          {address.userDto?.username ??
            `User #${address.userDto?.id ?? '—'}`}
        </div>
        {address.userDto?.email && (
          <div className="text-xs text-stone-500">
            {address.userDto.email}
          </div>
        )}
      </td>
      <td className="px-6 py-4">
        <div className="text-sm text-stone-900">
          {address.street}
        </div>
        {address.postalCode && (
          <div className="font-mono text-xs text-stone-500">
            {address.postalCode}
          </div>
        )}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-700">
        {[address.city, address.country]
          .filter(Boolean)
          .join(', ') || '—'}
      </td>
      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-stone-700">
        {address.phoneNumber || '—'}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${address.active
            ? 'bg-green-300 text-[#1d4c37]'
            : 'bg-stone-200 text-stone-600'
            }`}
        >
          {address.active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/addresses/${address.id}/edit`}
            title="Edit address"
            aria-label={`Edit address ${address.id}`}
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#16382b]"
          >
            <GoPencil size={16} />
          </Link>

          {address.active ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOnDeactivate(address.id)}
              title="Deactivate address"
              aria-label={`Deactivate address ${address.id}`}
              className="cursor-pointer rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoTrash size={16} />
            </button>
          ) : (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOnReactivate(address.id)}
              title="Reactivate address"
              aria-label={`Reactivate address ${address.id}`}
              className="cursor-pointer rounded-lg p-2 text-stone-600 transition-colors hover:bg-[#e3ece5] hover:text-[#16382b] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoHistory size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

export default AddressCard
