import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GoSearch, GoSync } from 'react-icons/go';
import Swal from 'sweetalert2';
import { deactivateProfile, fetchAllProfiles, reactivateProfile, resetProfileStatus, selectAllProfileError, selectAllProfiles, selectAllProfileStatus } from '../components/feature/profiles/profileSlice';
import type { AppDispatch } from '../app/store';
import ProfileCard from '../components/admin/profile/ProfileCard';


type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const ProfilePage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const profiles = useSelector(selectAllProfiles);
  const status = useSelector(selectAllProfileStatus);
  const error = useSelector(selectAllProfileError);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('ALL');
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchAllProfiles());
    }
  }, [dispatch, status]);

  const handleRefresh = () => {
    dispatch(fetchAllProfiles());
  };

  const handleOnDeactivate = async (profileId : number) => {
    const result = await Swal.fire({
      title: 'Deactivate profile?',
      text: `This Profile ID: ${profileId} will deactivate.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Deactivate',
    });

    if (!result.isConfirmed) return;

    setBusyId(profileId);
    try {
      await dispatch(deactivateProfile(profileId)).unwrap();

      dispatch(resetProfileStatus());
      
      await Swal.fire({
        title: 'Deactivated',
        text: 'Profile has been deactivated.',
        icon: 'success',
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (err) {
      await Swal.fire({
        title: 'Failed',
        text: typeof err === 'string' ? err : 'Unable to deactivate profile!',
        icon: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleOnReactivate = async (profileId: number) => {
    const confirm = await Swal.fire({
      title: 'Reactivate Profile?',
      text: `This Profile will be reactivate: ${profileId}?`,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Activate',
    });

    if (!confirm.isConfirmed) return;

    setBusyId(profileId);
    try {
      await dispatch(reactivateProfile(profileId)).unwrap();

      dispatch(resetProfileStatus());

      await Swal.fire({
        title: 'Restored',
        text: 'Profile is active again.',
        icon: 'success',
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (err) {
      await Swal.fire({
        title: 'Failed',
        text: typeof err === 'string' ? err : 'Unable to reactivate profile!',
        icon: 'error',
      });
    } finally {
      setBusyId(null);
    }
  };

  const list = Array.isArray(profiles) ? profiles : [];
  const activeCount = list.filter((p) => p.active).length;
  const inactiveCount = list.length - activeCount;

  const q = search.trim().toLowerCase();
  const filteredProfiles = list.filter((p) => {
    if (filter === 'ACTIVE' && !p.active) return false;
    if (filter === 'INACTIVE' && p.active) return false;
    if (!q) return true;

    return (
      String(p.id).includes(q) ||
      (p.fullName ?? '').toLowerCase().includes(q) ||
      (p.email ?? '').toLowerCase().includes(q) ||
      (p.phoneNumber ?? '').toLowerCase().includes(q) ||
      (p.user?.username ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Profiles
            </h1>
            <p className="text-sm text-stone-600">
              Manage customer and staff profiles, phone numbers, avatars, and account activation.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={status === 'loading'}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GoSync size={14} className={status === 'loading' ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <GoSearch
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, username, email, or phone..."
              className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3.5 text-sm text-stone-900 placeholder-stone-400 shadow-xs focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['ALL', `All (${list.length})`],
                ['ACTIVE', `Active (${activeCount})`],
                ['INACTIVE', `Inactive (${inactiveCount})`],
              ] as [StatusFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filter === key
                    ? 'bg-[#16382b] text-white'
                    : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {status === 'failed' && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
          >
            <span>{error || 'Unable to load profiles.'}</span>
            <button
              type="button"
              onClick={handleRefresh}
              className="cursor-pointer rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        {status !== 'failed' && (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-205 border-collapse text-left">
                <thead>
                  <tr className="border-b border-stone-200 bg-canvas">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      ID
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Profile
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Email
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Phone
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Role
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {status === 'loading' && (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-sm text-stone-500">
                        Loading profiles...
                      </td>
                    </tr>
                  )}

                  {status === 'succeeded' && filteredProfiles.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-sm text-stone-500">
                        No profiles match your filter.
                      </td>
                    </tr>
                  )}

                  {status === 'succeeded' &&
                    filteredProfiles.map((profile) => {
                      const role = (profile.user?.role ?? 'USER').toUpperCase();
                      const isBusy = busyId === profile.id;

                      return (
                        <ProfileCard 
                          key={profile.id}
                          profile={profile}
                          isBusy={isBusy}
                          role={role}
                          handleOnDeactivate={handleOnDeactivate}
                          handleOnReactivate={handleOnReactivate}
                        />
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;