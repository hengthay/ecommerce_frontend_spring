import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoArrowLeft } from 'react-icons/go';
import Swal from 'sweetalert2';
import {
  fetchUserById,
  resetUserStatus,
  selectUserDetail,
  selectUserErrorDetail,
  selectUserStatusDetail,
  updateUserRole,
} from '../../feature/users/userSlice';
import type { AppDispatch } from '../../../app/store';
import type { Role } from '../../interfaceContext/User';

const ROLES: Role[] = ['USER', 'MANAGER', 'ADMIN'];

const UpdateUserRole: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const userDetail = useSelector(selectUserDetail);
  const detailStatus = useSelector(selectUserStatusDetail);
  const detailError = useSelector(selectUserErrorDetail);

  const numericId = Number(id);
  const isInvalidId = !id || Number.isNaN(numericId) || numericId <= 0;

  const [role, setRole] = useState<Role>('USER');
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isInvalidId) {
      dispatch(fetchUserById(numericId));
    }
  }, [dispatch, numericId, isInvalidId]);

  useEffect(() => {
    if (userDetail && userDetail.id === numericId) {
      setRole(ROLES.includes(userDetail.role) ? userDetail.role : 'USER');
    }
  }, [userDetail, numericId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isInvalidId) {
      setError('Invalid user ID.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await dispatch(updateUserRole({ id: numericId, role })).unwrap();
      dispatch(resetUserStatus());

      await Swal.fire({
        title: 'Updated',
        text: 'User role updated successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });

      navigate('/admin/users');
    } catch (err) {
      const message =
        typeof err === 'string' && err.trim()
          ? err
          : 'Unable to update user role!';
      setError(message);

      await Swal.fire({
        title: 'Failed',
        text: message,
        icon: 'error',
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const hasMatchingUser = Boolean(userDetail && userDetail.id === numericId);

  return (
    <div className="min-h-screen bg-[#f7f7f4] p-6 md:p-10">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to users</span>
          </Link>

          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Update Role {id ? `#${id}` : ''}
            </h1>
            <p className="text-sm text-stone-600">
              Assign permissions for this account across storefront and admin areas.
            </p>
          </div>
        </div>

        {isInvalidId ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            Invalid user ID in route.
          </div>
        ) : detailStatus === 'loading' && !hasMatchingUser ? (
          <div className="animate-pulse space-y-4 rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
            <div className="h-5 w-44 rounded bg-stone-200" />
            <div className="h-11 rounded-lg bg-stone-200" />
          </div>
        ) : detailStatus === 'failed' && !hasMatchingUser ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold">Unable to load user</p>
              <p className="text-red-700">{detailError || 'No user found!'}</p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchUserById(numericId))}
              className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-xl border border-stone-200 bg-white p-6 shadow-sm md:p-8"
          >
            {hasMatchingUser && userDetail && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-canvas px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-stone-900">
                    {userDetail.username}
                  </p>
                  <p className="text-xs text-stone-500">{userDetail.email}</p>
                </div>
                <span className="rounded-full bg-[#e3ece5] px-3 py-1 font-mono text-xs font-semibold text-[#1d4c37]">
                  {userDetail.role}
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="role"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Role <span className="text-red-600">*</span>
              </label>
              <select
                id="role"
                name="role"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as Role);
                  if (error) setError('');
                }}
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
              >
                {ROLES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/admin/users"
                className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#16382b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e4b3a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? 'Saving...' : 'Save role'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default UpdateUserRole;