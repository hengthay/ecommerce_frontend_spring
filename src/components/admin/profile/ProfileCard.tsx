import { GoHistory, GoPencil, GoTrash } from 'react-icons/go';
import { Link } from 'react-router';
import type { UserProfile } from '../../interfaceContext/Profile';
const getInitials = (name?: string) => {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U';
};

interface ProfileCardProps {
  profile: UserProfile,
  isBusy: boolean,
  role: string,
  handleOnDeactivate: (profileId: number) => void,
  handleOnReactivate: (profileId: number) => void,
}
const ProfileCard = ({ profile, isBusy, role, handleOnDeactivate, handleOnReactivate } : ProfileCardProps) => {
  return (
    <tr key={profile.id} className="hover:bg-stone-50/70">
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-500">
        #{profile.id}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          {profile.avatarUrl ? (
            <img
              src={`${import.meta.env.VITE_BASE_URL}${profile?.avatarUrl}`}
              alt={profile.fullName}
              className="h-9 w-9 shrink-0 rounded-full border border-stone-200 object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e3ece5] text-xs font-semibold text-[#1d4c37]">
              {getInitials(profile.fullName)}
            </div>
          )}
          <div>
            <div className="text-sm font-semibold text-stone-900">
              {profile.fullName || '—'}
            </div>
            {profile.user?.username && (
              <div className="font-mono text-xs text-stone-500">
                @{profile.user.username}
              </div>
            )}
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-700">
        {profile.email || profile.user?.email || '—'}
      </td>
      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs text-stone-700">
        {profile.phoneNumber || '—'}
      </td>
      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-semibold text-stone-800">
        {role}
      </td>
      <td className="whitespace-nowrap px-6 py-4">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${profile.active
              ? 'bg-green-300 text-[#1d4c37]'
              : 'bg-stone-200 text-stone-600'
            }`}
        >
          {profile.active ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="whitespace-nowrap px-6 py-4 text-right">
        <div className="inline-flex items-center gap-1">
          <Link
            to={`/admin/profiles/${profile.id}/edit`}
            title="Edit profile"
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 hover:text-[#16382b]"
          >
            <GoPencil size={16} />
          </Link>

          {profile.active ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOnDeactivate(profile.id)}
              title="Deactivate profile"
              className="cursor-pointer rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <GoTrash size={16} />
            </button>
          ) : (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOnReactivate(profile.id)}
              title="Restore profile"
              className="cursor-pointer rounded-lg p-2 text-stone-600 hover:bg-[#e3ece5] hover:text-[#16382b] disabled:opacity-50"
            >
              <GoHistory size={16} />
            </button>
          )}
        </div>
      </td>
    </tr>
  )
}

export default ProfileCard
