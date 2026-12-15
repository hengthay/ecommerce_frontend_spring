import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { LuCamera, LuMail, LuPlus, LuUpload, LuUserPlus } from 'react-icons/lu';
import Swal from 'sweetalert2';
import type { AppDispatch } from '../app/store';
import { formatReadableDate } from '../components/helper/dateFormat';

import {
  fetchMyAddress,
  selectMyAddresses,
  selectMyAddressStatus,
} from '../components/feature/addresses/addressSlice';
import {
  fetchMyProfile,
  selectMyProfile,
  selectMyProfileStatus,
  updateProfile,
} from '../components/feature/profiles/profileSlice';

const UserProfile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const profile = useSelector(selectMyProfile);
  const profileStatus = useSelector(selectMyProfileStatus);

  const addresses = useSelector(selectMyAddresses);
  const addressStatus = useSelector(selectMyAddressStatus);

  const [formState, setFormState] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    avatarUrl: '',
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [selectedAddressId, setSelectedAddressId] = useState<number>(0);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // fetch profile & addresses
  useEffect(() => {
    if (profileStatus === 'idle') dispatch(fetchMyProfile());
    if (addressStatus === 'idle') dispatch(fetchMyAddress());
  }, [dispatch, profileStatus, addressStatus]);

  // fill info
  useEffect(() => {
    if (profile) {
      setFormState({
        fullName: profile.fullName ?? '',
        phoneNumber: profile.phoneNumber ?? '',
        email: profile?.email ?? profile.user?.email ?? '',
        avatarUrl: profile.avatarUrl ?? '',
      });
    }
  }, [profile]);

  // Select first address
  useEffect(() => {
    if (addresses.length > 0) {
      setSelectedAddressId((prev) => prev || addresses[0].id);
    }
  }, [addresses]);

  // Clean up object URL 
  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target;

    if (name === 'avatarUrl') {
      const file = files?.[0] ?? null;
      setAvatarFile(file);
      if (file) {
        setAvatarPreview(URL.createObjectURL(file));
      }
      return;
    }

    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOnSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);

      const payload = new FormData();
      payload.append("fullName", formState.fullName.trim());
      payload.append("phoneNumber", formState.phoneNumber.trim());
      payload.append("email", formState.email.trim());
      
      if(avatarFile) {
        payload.append("avatarUrl", avatarFile);
      } else if (formState.avatarUrl) {
        payload.append('avatarUrl', formState.avatarUrl);
      }

      await dispatch(
        updateProfile({
          id: Number(profile?.id),
          payload,
        })
      ).unwrap();

      // Re-fetch latest profile
      await dispatch(fetchMyProfile()).unwrap();

      await Swal.fire({
        title: 'Profile updated',
        text: avatarFile
          ? `Saved profile with "${avatarFile.name}".`
          : 'Your personal details have been saved.',
        icon: 'success',
        timer: 1800,
        showConfirmButton: false,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isProfileLoading =
    profileStatus === 'idle' || profileStatus === 'loading';
  const isAddressLoading =
    addressStatus === 'idle' || addressStatus === 'loading';

  if (isProfileLoading) {
    return (
      <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-10 md:pt-8 pt-14 pb-16">
        <div className="rounded-2xl border border-border-soft bg-surface p-8 text-center text-[13.5px] text-body">
          Loading profile...
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="font-sans w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-10 md:pt-8 pt-14 pb-16">
        <div className="rounded-2xl border border-border-soft bg-surface p-8 sm:p-12 text-center shadow-2xs space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-canvas border border-border-soft text-primary">
            <LuUserPlus className="h-6 w-6" />
          </div>

          <div className="space-y-1 max-w-md mx-auto">
            <h1 className="text-2xl font-bold tracking-tight text-heading">
              You don&apos;t have a profile yet
            </h1>
            <p className="text-[13px] text-body">
              Set up your personal details and profile photo to manage your account
              and shipping addresses.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/profiles/create"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              <LuUserPlus className="h-4 w-4" />
              <span>Create Profile Now</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const savedAvatarUrl = formState.avatarUrl
    ? formState.avatarUrl.startsWith('http')
      ? formState.avatarUrl
      : `http://localhost:8080${formState.avatarUrl}`
    : undefined;

  const activeAvatar =
    avatarPreview || savedAvatarUrl || 'https://placehold.co/96x96?text=Avatar';

  return (
    <section className="w-full max-w-5xl mx-auto px-4 sm:px-6 md:px-10 md:pt-8 pt-14 pb-16 space-y-6">
      <input
        id="avatarUrl"
        name="avatarUrl"
        type="file"
        accept="image/*"
        onChange={handleFieldChange}
        className="sr-only"
      />

      {/* Profile */}
      <div className="rounded-2xl border border-border-soft bg-surface p-5 sm:px-7 sm:py-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <img
              src={activeAvatar}
              alt={formState.fullName || 'User avatar'}
              className="h-18 w-18 sm:h-20 sm:w-20 shrink-0 rounded-full object-cover border border-border-soft bg-canvas"
            />

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-serif text-2xl sm:text-[28px] font-bold tracking-tight text-heading truncate">
                  {formState.fullName || 'Unnamed User'}
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    profile?.active && profile?.user?.active
                      ? 'bg-[#e3ece6] text-[#1f4e3d]'
                      : 'bg-canvas text-muted border border-border-soft'
                  }`}
                >
                  {profile?.active && profile?.user?.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="text-[13px] text-body truncate">
                @{profile?.user?.username ?? 'user'} · Role:{' '}
                {profile?.user?.role ?? 'USER'} · Profile #{profile?.id ?? '-'}
              </p>

              <p className="text-[12px] text-muted">
                Updated{' '}
                {profile?.user?.updatedAt
                  ? formatReadableDate(profile.user.updatedAt)
                  : 'N/A'}
              </p>
            </div>
          </div>

          <label
            htmlFor="avatarUrl"
            className="self-start sm:self-center inline-flex items-center gap-2 rounded-lg border border-border-soft bg-surface px-3.5 py-2 text-[12.5px] font-medium text-heading hover:bg-canvas transition-colors cursor-pointer shrink-0"
          >
            <LuCamera className="h-4 w-4 text-body" />
            <span>Change avatar</span>
          </label>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleOnSubmitProfile}
          className="lg:col-span-7 rounded-2xl border border-border-soft bg-surface p-5 sm:p-7 shadow-2xs space-y-5"
        >
          <div className="space-y-1">
            <h2 className="text-[18px] font-bold tracking-tight text-heading">
              Personal details
            </h2>
            <p className="text-[13px] text-muted">
              Update your profile name, phone number, profile photo, and account
              credentials.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="fullName"
              className="block text-[12.5px] font-semibold text-heading"
            >
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              value={formState.fullName}
              onChange={handleFieldChange}
              className="w-full rounded-lg border border-border-soft bg-surface px-3.5 py-2.5 text-[13.5px] text-heading focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="phoneNumber"
              className="block text-[12.5px] font-semibold text-heading"
            >
              Phone number
            </label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="text"
              value={formState.phoneNumber}
              onChange={handleFieldChange}
              className="w-full rounded-lg border border-border-soft bg-surface px-3.5 py-2.5 text-[13.5px] text-heading focus:border-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-[12.5px] font-semibold text-heading"
            >
              Email address
            </label>
            <div className="relative">
              <LuMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                id="email"
                name="email"
                type="email"
                value={formState.email}
                onChange={handleFieldChange}
                className="w-full rounded-lg border border-border-soft bg-surface pl-10 pr-3.5 py-2.5 text-[13.5px] text-heading focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Profile Photo */}
          <div className="space-y-1.5">
            <span className="block text-[12.5px] font-semibold text-heading">
              Profile photo
            </span>
            <label
              htmlFor="avatarUrl"
              className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-border-soft bg-canvas/70 px-3.5 py-2.5 text-[13px] hover:border-primary transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <LuUpload className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-heading font-medium truncate">
                  {avatarFile ? avatarFile.name : 'Choose image from folder...'}
                </span>
              </div>
              <span className="shrink-0 rounded-md border border-border-soft bg-surface px-2.5 py-1 text-[11.5px] font-semibold text-heading">
                Browse
              </span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3">
            <p className="text-[12px] text-muted">
              Account ID #{profile?.user?.id ?? '-'} · Created{' '}
              {profile?.user?.createdAt
                ? formatReadableDate(profile.user.createdAt)
                : 'N/A'}
            </p>

            <button
              type="submit"
              disabled={isSaving}
              className="self-end sm:self-auto rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isSaving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>

        {/* Shipping Addresses */}
        <div className="lg:col-span-5 rounded-2xl border border-border-soft bg-surface p-5 sm:p-6 shadow-2xs space-y-4 md:flex flex-col hidden">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-bold tracking-tight text-heading">
              Shipping addresses
            </h2>
            <Link
              to="/addresses/create"
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-heading hover:text-primary transition-colors cursor-pointer"
            >
              <LuPlus className="h-3.5 w-3.5" />
              <span>Add</span>
            </Link>
          </div>

          {isAddressLoading ? (
            <div className="py-8 text-center text-[13px] text-muted">
              Loading addresses...
            </div>
          ) : addresses.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-muted">
              No shipping addresses found.
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr, index) => {
                const isSelected = addr.id === selectedAddressId;

                return (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`rounded-xl border p-4 transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? 'border-border-soft bg-canvas'
                        : 'border-border-soft/80 bg-surface hover:bg-canvas/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13.5px] font-bold text-heading">
                        {addr.street}
                      </p>
                      {index === 0 && (
                        <span className="rounded-full bg-[#e3ece6] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1f4e3d] shrink-0">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] text-body">
                      {addr.city}, {addr.country} · {addr.postalCode}
                    </p>
                    <p className="text-[12px] text-muted pt-0.5">
                      {addr.phoneNumber}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default UserProfile;