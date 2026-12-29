import { GoHistory, GoPencil, GoTrash } from 'react-icons/go';
import { Link } from 'react-router';
import { formatDateLabel } from '../../helper/dateFormat';
import type { User } from '../../interfaceContext/User';

interface UserCardProps {
  user: User,
  role: string,
  active: boolean,
  isBusy: boolean,
  handleOnDeactivate: (id: number) => void,
  handleOnReactivate: (id: number) => void,
}

const UserCard = ({ user, active, isBusy, role, handleOnDeactivate, handleOnReactivate }: UserCardProps) => {
  return (
    <tr
      key={user.id}
      className="transition-colors hover:bg-stone-50/70"
    >
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-500">
        #{user.id}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-stone-900">
        {user.username}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-600">
        {user.email}
      </td>
      <td
        className={`whitespace-nowrap px-6 py-4 text-xs tracking-wider ${role === 'ADMIN' || role === 'MANAGER'
          ? 'font-mono font-bold text-stone-900'
          : 'font-mono font-medium text-stone-600'
          }`}
      >
        {role}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${active
            ? 'bg-green-300 text-[#1d4c37]'
            : 'bg-stone-200 text-stone-600'
            }`}
        >
          {active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-stone-600">
        {formatDateLabel(user.createdAt)}
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/users/${user.id}/edit-role`}
            title="Edit user"
            aria-label={`Edit user ${user.username}`}
            className="rounded-lg p-2 text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#16382b]"
          >
            <GoPencil size={16} />
          </Link>

          {active ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOnDeactivate(user.id)}
              title="Deactivate user"
              aria-label={`Deactivate user ${user.username}`}
              className="cursor-pointer rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoTrash size={16} />
            </button>
          ) : (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOnReactivate(user.id)}
              title="Reactivate user"
              aria-label={`Reactivate user ${user.username}`}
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

export default UserCard
