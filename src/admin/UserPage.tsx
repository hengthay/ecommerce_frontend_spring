import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  GoPlus,
  GoSearch,
  GoSync,
} from 'react-icons/go';
import Swal from 'sweetalert2';
import type { AppDispatch } from '../app/store';
import { deactivateUser, fetchActiveUsers, fetchUsers, reactivateUser, resetUserStatus, selectUserError, selectUsers, selectUserStatus } from '../components/feature/users/userSlice';
import UserCard from '../components/admin/user/UserCard';

type ScopeFilter = 'ALL' | 'ACTIVE';
type RoleFilter = 'ALL' | 'ADMIN' | 'USER';

const isUserActive = (user: any): boolean => {
  if (typeof user.active === 'boolean') return user.active;
  if (typeof user.enabled === 'boolean') return user.enabled;
  return true;
};

const UserPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const users = useSelector(selectUsers);
  const userStatus = useSelector(selectUserStatus);
  const userError = useSelector(selectUserError);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('ALL');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  useEffect(() => {
    if (userStatus === 'idle') {
      dispatch(fetchUsers());
    }
  }, [dispatch, userStatus]);

  const handleScopeChange = (nextScope: ScopeFilter) => {
    setScopeFilter(nextScope);
    if (nextScope === 'ACTIVE') {
      dispatch(fetchActiveUsers());
    } else {
      dispatch(fetchUsers());
    }
  };

  const handleRefresh = () => {
    if (scopeFilter === 'ACTIVE') {
      dispatch(fetchActiveUsers());
    } else {
      dispatch(fetchUsers());
    }
  };

  const handleOnDeactivate = async (id: number) => {
    const confirm = await Swal.fire({
      title: 'Deactivate user?',
      text: `Disable account for user: ${id}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Deactivate',
    });

    if (!confirm.isConfirmed) return;

    setBusyUserId(id);
    try {
      await dispatch(deactivateUser(id)).unwrap();

      dispatch(resetUserStatus());

      await Swal.fire({
        title: 'Deactivated',
        text: 'User account has been deactivated.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      await Swal.fire({
        title: 'Failed',
        text: typeof err === 'string' ? err : 'Unable to deactivate user!',
        icon: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const handleOnReactivate = async (id: number) => {
    const confirm = await Swal.fire({
      title: 'Reactivate user?',
      text: `This user will be reactivate: ${id}?`,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Activate',
    });

    if (!confirm.isConfirmed) return;

    setBusyUserId(id);
    try {
      await dispatch(reactivateUser(id)).unwrap();

      dispatch(resetUserStatus());

      await Swal.fire({
        title: 'Reactivated',
        text: 'User account is active again.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      await Swal.fire({
        title: 'Failed',
        text: typeof err === 'string' ? err : 'Unable to reactivate user!',
        icon: 'error',
      });
    } finally {
      setBusyUserId(null);
    }
  };

  const userList = Array.isArray(users) ? users : [];

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return userList.filter((user) => {
      const role = String(user.role ?? 'USER').toUpperCase();
      if (roleFilter !== 'ALL' && role !== roleFilter) return false;
      if (!q) return true;

      return (
        String(user.id).includes(q) ||
        String(user.username ?? '').toLowerCase().includes(q) ||
        String(user.email ?? '').toLowerCase().includes(q) ||
        role.toLowerCase().includes(q)
      );
    });
  }, [userList, searchQuery, roleFilter]);

  return (
    <div className="min-h-screen bg-[#f7f7f4] p-6 md:p-10">
      <div className="mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Users
            </h1>
            <p className="text-sm text-stone-600">
              Manage registered shoppers, administrator roles, and account activation.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={userStatus === 'loading'}
              title="Refresh users"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoSync
                size={14}
                className={userStatus === 'loading' ? 'animate-spin' : ''}
              />
              <span>Refresh</span>
            </button>

            <Link
              to="/admin/users/new"
              className="inline-flex items-center gap-2 rounded-lg bg-[#16382b] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1e4b3a]"
            >
              <GoPlus size={16} />
              <span>New user</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full sm:w-80">
            <GoSearch
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, username, email..."
              className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3.5 text-sm text-stone-900 placeholder-stone-400 shadow-xs transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-stone-200 bg-white p-0.5">
              {(['ALL', 'ACTIVE'] as ScopeFilter[]).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  onClick={() => handleScopeChange(scope)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${scopeFilter === scope
                    ? 'bg-[#16382b] text-white'
                    : 'text-stone-600 hover:text-stone-900'
                    }`}
                >
                  {scope === 'ALL' ? 'All users' : 'Active only'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              {(['ALL', 'ADMIN', 'USER'] as RoleFilter[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setRoleFilter(role)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${roleFilter === role
                    ? 'bg-stone-800 text-white'
                    : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                    }`}
                >
                  {role === 'ALL' ? 'All roles' : role}
                </button>
              ))}
            </div>
          </div>
        </div>

        {userStatus === 'failed' && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/90 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <p className="font-semibold text-red-950">Unable to load users</p>
              <p className="text-red-700">{userError || 'No users found!'}</p>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        {userStatus !== 'failed' && (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-205 border-collapse text-left">
                <thead>
                  <tr className="border-b border-stone-200 bg-canvas">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      ID
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Username
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Email
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Role
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Active
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Created
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {userStatus === 'loading' &&
                    Array.from({ length: 4 }).map((_, idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td className="px-6 py-4">
                          <div className="h-4 w-10 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-32 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-44 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-14 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-6 w-16 rounded-full bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-24 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="ml-auto h-4 w-16 rounded bg-stone-200" />
                        </td>
                      </tr>
                    ))}

                  {userStatus === 'succeeded' && filteredUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-12 text-center text-sm text-stone-500"
                      >
                        No users match your current filter.
                      </td>
                    </tr>
                  )}

                  {userStatus === 'succeeded' &&
                    filteredUsers.map((user) => {
                      const active = isUserActive(user);
                      const role = String(user.role ?? 'USER').toUpperCase();
                      const isBusy = busyUserId === user.id;

                      return (
                        <UserCard
                          key={user.id}
                          user={user}
                          active={active}
                          role={role}
                          isBusy={isBusy}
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

export default UserPage;