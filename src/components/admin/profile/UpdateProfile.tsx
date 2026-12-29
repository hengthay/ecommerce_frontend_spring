import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoArrowLeft } from 'react-icons/go';
import Swal from 'sweetalert2';
import {
  fetchProfileById,
  resetProfileStatus,
  selectProfileDetail,
  selectProfileErrorDetail,
  selectProfileStatusDetail,
  updateProfile,
} from '../../feature/profiles/profileSlice';
import type { AppDispatch } from '../../../app/store';


const UpdateProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const profileDetail = useSelector(selectProfileDetail);
  const detailStatus = useSelector(selectProfileStatusDetail);
  const detailError = useSelector(selectProfileErrorDetail);

  const numericId = Number(id);
  const isInvalidId = !id || Number.isNaN(numericId) || numericId <= 0;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isInvalidId) {
      dispatch(fetchProfileById(numericId));
    }
  }, [dispatch, isInvalidId, numericId]);

  useEffect(() => {
    if (profileDetail && profileDetail.id === numericId) {
      setFullName(profileDetail.fullName ?? '');
      setEmail(profileDetail.email ?? profileDetail.user?.email ?? '');
      setPhoneNumber(profileDetail.phoneNumber ?? '');
      setAvatarFile(null);
      setAvatarPreview(profileDetail?.avatarUrl);
    }
  }, [profileDetail, numericId]);

  useEffect(() => {
    if (!avatarFile) return;
    const objectUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [avatarFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setAvatarFile(file);
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isInvalidId) {
      setError('Invalid profile ID.');
      return;
    }

    if (!fullName.trim() || !email.trim()) {
      setError('Full name and email are required.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('fullName', fullName.trim());
      formData.append('email', email.trim());
      formData.append('phoneNumber', phoneNumber.trim());

      if (avatarFile) {
        formData.append('avatarUrl', avatarFile);
      }

      await dispatch(
        updateProfile({
          id: numericId,
          payload: formData,
        })
      ).unwrap();

      dispatch(resetProfileStatus());

      await Swal.fire({
        title: 'Updated',
        text: 'Profile updated successfully.',
        icon: 'success',
        timer: 1400,
        showConfirmButton: false,
      });

      navigate('/admin/profiles');
    } catch (err) {
      const message =
        typeof err === 'string' && err.trim()
          ? err
          : 'Unable to update profile!';
      setError(message);

      await Swal.fire({
        title: 'Failed',
        text: message,
        icon: 'error',
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasMatchingProfile = Boolean(
    profileDetail && profileDetail.id === numericId
  );

  return (
    <div className="min-h-screen bg-[#f7f7f4] p-6 md:p-10">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/profiles"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to profiles</span>
          </Link>

          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Update Profile {id ? `#${id}` : ''}
            </h1>
            <p className="text-sm text-stone-600">
              Update profile details and optionally upload a new avatar.
            </p>
          </div>
        </div>

        {isInvalidId ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            Invalid profile ID in route.
          </div>
        ) : detailStatus === 'loading' && !hasMatchingProfile ? (
          <div className="animate-pulse space-y-4 rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
            <div className="h-5 w-44 rounded bg-stone-200" />
            <div className="h-11 rounded-lg bg-stone-200" />
            <div className="h-11 rounded-lg bg-stone-200" />
          </div>
        ) : detailStatus === 'failed' && !hasMatchingProfile ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900"
          >
            <div>
              <p className="font-semibold">Unable to load profile</p>
              <p className="text-red-700">{detailError || 'Profile not found!'}</p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchProfileById(numericId))}
              className="cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-xl border border-stone-200 bg-white p-6 shadow-sm md:p-8"
          >
            {hasMatchingProfile && profileDetail?.user && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-canvas px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-stone-900">
                    @{profileDetail.user.username}
                  </p>
                  <p className="text-xs text-stone-500">
                    Account #{profileDetail.user.id}
                  </p>
                </div>
                <span className="rounded-full bg-[#e3ece5] px-3 py-1 font-mono text-xs font-semibold text-[#1d4c37]">
                  {profileDetail.user.role}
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

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {avatarPreview ? (
                <img
                  src={`${import.meta.env.VITE_BASE_URL}${avatarPreview}`}
                  alt={fullName || 'Avatar preview'}
                  className="h-16 w-16 shrink-0 rounded-full border border-stone-200 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#e3ece5] text-sm font-semibold text-[#1d4c37]">
                  {(fullName || 'U').slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="flex-1 space-y-1.5">
                <label
                  htmlFor="avatarUrl"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  Avatar (optional)
                </label>
                <input
                  id="avatarUrl"
                  name="avatarUrl"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-stone-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-stone-300 file:bg-white file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-stone-700 hover:file:bg-stone-50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="fullName"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (error) setError('');
                }}
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  Email <span className="text-red-600">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="phoneNumber"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  Phone Number
                </label>
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/admin/profiles"
                className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#16382b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e4b3a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default UpdateProfile;