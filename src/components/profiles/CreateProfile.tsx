import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import {
  LuArrowLeft,
  LuCamera,
  LuMail,
  LuUpload,
  LuUserPlus,
} from 'react-icons/lu';
import Swal from 'sweetalert2';
import { selectCurrentUser } from '../feature/auth/authSlice';
import type { AppDispatch } from '../../app/store';
import { createProfile, fetchMyProfile, selectMyProfile } from '../feature/profiles/profileSlice';

const CreateProfile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const currentUser = useSelector(selectCurrentUser);
  const existingProfile = useSelector(selectMyProfile);

  const [formState, setFormState] = useState({
    fullName: '',
    phoneNumber: '',
    email: currentUser?.email ?? '',
    avatarUrl: '',
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(
    undefined
  );
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // If the user already has a profile, send them back to their profile page
  useEffect(() => {
    if (existingProfile) {
      navigate('/profiles', { replace: true });
    }
  }, [existingProfile, navigate]);

  // Pre-fill email from logged-in user if available 
  useEffect(() => {
    if (currentUser?.email) {
      setFormState((prev) => ({
        ...prev,
        email: prev.email || currentUser.email,
      }));
    }
  }, [currentUser]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = formState.fullName.trim();
    const trimmedPhone = formState.phoneNumber.trim();
    const trimmedEmail = formState.email.trim();
    const trimmedAvatarUrl = formState.avatarUrl.trim();

    if (!trimmedName || !trimmedPhone || !trimmedEmail) {
      await Swal.fire({
        title: 'Missing required fields',
        text: 'Please enter your full name, phone number, and email address.',
        icon: 'warning',
        confirmButtonColor: '#1f4e3d',
      });
      return;
    }

    if (!avatarFile && !trimmedAvatarUrl) {
      await Swal.fire({
        title: 'Profile photo required',
        text: 'Please choose an image file.',
        icon: 'warning',
        confirmButtonColor: '#1f4e3d',
      });
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = new FormData();
      payload.append('fullName', trimmedName);
      payload.append('phoneNumber', trimmedPhone);
      payload.append('email', trimmedEmail);

      if (avatarFile) {
        payload.append('avatarUrl', avatarFile);
      } else {
        payload.append('avatarUrl', trimmedAvatarUrl);
      }

      await dispatch(createProfile(payload)).unwrap();

      // fetch the profile
      await dispatch(fetchMyProfile());

      await Swal.fire({
        title: 'Profile created',
        text: 'Your profile has been set up successfully.',
        icon: 'success',
        timer: 1800,
        showConfirmButton: false,
      });

      navigate('/profiles', { replace: true });
    } catch (error) {
      await Swal.fire({
        title: 'Creation failed',
        text: typeof error === 'string' ? error : 'Unable to create profile.',
        icon: 'error',
      });
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeAvatar =
    avatarPreview ||
    (formState.avatarUrl.startsWith('http')
      ? formState.avatarUrl
      : formState.avatarUrl
      ? `http://localhost:8080${formState.avatarUrl}`
      : 'https://placehold.co/96x96?text=Avatar');

  return (
    <section className="font-sans w-full max-w-3xl mx-auto px-4 sm:px-6 md:px-10 md:pt-8 pt-14 pb-16 space-y-6">
      <div>
        <Link
          to="/profiles/me"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-body hover:text-heading transition-colors"
        >
          <LuArrowLeft className="h-3.5 w-3.5" />
          <span>Back to profile</span>
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border-soft bg-surface p-6 sm:p-8 shadow-2xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-divider">
          <div className="flex items-center gap-4">
            <img
              src={activeAvatar}
              alt={formState.fullName || 'New profile avatar'}
              className="h-18 w-18 shrink-0 rounded-full object-cover border border-border-soft bg-canvas"
            />
            <div>
              <h1 className="font-serif text-2xl sm:text-[26px] font-bold tracking-tight text-heading">
                Create your profile
              </h1>
              <p className="text-[13px] text-muted mt-0.5">
                Complete all required fields below to set up your account profile.
              </p>
            </div>
          </div>

          <label
            htmlFor="avatarUrl"
            className="self-start sm:self-center inline-flex items-center gap-2 rounded-lg border border-border-soft bg-surface px-3.5 py-2 text-[12.5px] font-medium text-heading hover:bg-canvas transition-colors cursor-pointer shrink-0"
          >
            <LuCamera className="h-4 w-4 text-body" />
            <span>Upload photo</span>
          </label>
        </div>

        <input
          id="avatarUrl"
          name="avatarUrl"
          type="file"
          accept="image/*"
          onChange={handleFieldChange}
          className="sr-only"
        />

        <div className="space-y-1.5">
          <label
            htmlFor="fullName"
            className="block text-[12.5px] font-semibold text-heading"
          >
            Full name <span className="text-red-600">*</span>
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            placeholder="e.g. Kimhengthay Laov"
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
            Phone number <span className="text-red-600">*</span>
          </label>
          <input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            required
            placeholder="e.g. +855 12 345 678"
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
            Email address <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <LuMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="name@example.com"
              value={formState.email}
              onChange={handleFieldChange}
              className="w-full rounded-lg border border-border-soft bg-surface pl-10 pr-3.5 py-2.5 text-[13.5px] text-heading focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="avatarUrl"
            className="block text-[12.5px] font-semibold text-heading"
          >
            Avatar URL or photo <span className="text-red-600">*</span>
          </label>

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

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-divider">
          <Link
            to="/profiles/me"
            className="rounded-lg border border-border-soft bg-surface px-4 py-2.5 text-[13px] font-medium text-body hover:text-heading hover:bg-canvas transition-colors"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
          >
            <LuUserPlus className="h-4 w-4" />
            <span>{isSubmitting ? 'Creating...' : 'Create Profile'}</span>
          </button>
        </div>
      </form>
    </section>
  );
};

export default CreateProfile;