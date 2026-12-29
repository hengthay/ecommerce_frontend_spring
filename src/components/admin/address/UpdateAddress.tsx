import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoArrowLeft } from 'react-icons/go';
import Swal from 'sweetalert2';
import type { UpdateAddressInput } from '../../interfaceContext/Address';
import {
  fetchMyAddressDetail,
  resetAddressStatus,
  selectMyAddressDetail,
  selectMyAddressErrorDetail,
  selectMyAddressStatusDetail,
  updateAddress,
} from '../../feature/addresses/addressSlice';
import type { AppDispatch } from '../../../app/store';

const EMPTY_FORM: UpdateAddressInput = {
  street: '',
  city: '',
  country: '',
  postalCode: '',
  phoneNumber: '',
};

const UpdateAddress: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const addressDetail = useSelector(selectMyAddressDetail);
  const detailStatus = useSelector(selectMyAddressStatusDetail);
  const detailError = useSelector(selectMyAddressErrorDetail);

  const numericId = Number(id);
  const isInvalidId = !id || Number.isNaN(numericId) || numericId <= 0;

  const [formState, setFormState] = useState<UpdateAddressInput>(EMPTY_FORM);
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!isInvalidId) {
      dispatch(fetchMyAddressDetail(numericId));
    }
  }, [dispatch, isInvalidId, numericId]);

  useEffect(() => {
    if (addressDetail && addressDetail.id === numericId) {
      setFormState({
        street: addressDetail.street ?? '',
        city: addressDetail.city ?? '',
        country: addressDetail.country ?? '',
        postalCode: addressDetail.postalCode ?? '',
        phoneNumber: addressDetail.phoneNumber ?? '',
      });
    }
  }, [addressDetail, numericId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isInvalidId) {
      setError('Invalid address ID.');
      return;
    }

    if (
      !formState.street?.trim() ||
      !formState.city?.trim() ||
      !formState.country?.trim()
    ) {
      setError('Street, city, and country are required.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      await dispatch(
        updateAddress({
          id: numericId,
          payload: {
            street: formState.street.trim(),
            city: formState.city.trim(),
            country: formState.country.trim(),
            postalCode: (formState.postalCode ?? '').trim(),
            phoneNumber: (formState.phoneNumber ?? '').trim(),
          },
        })
      ).unwrap();

      dispatch(resetAddressStatus());

      await Swal.fire({
        title: 'Updated',
        text: 'Address updated successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });

      navigate('/admin/addresses');
    } catch (err) {
      const message =
        typeof err === 'string' && err.trim()
          ? err
          : 'Unable to update address!';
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

  const hasMatchingAddress = Boolean(
    addressDetail && addressDetail.id === numericId
  );
  const owner = hasMatchingAddress ? addressDetail?.userDto : undefined;

  return (
    <div className="min-h-screen bg-[#f7f7f4] p-6 md:p-10">
      <div className="mx-auto max-w-2xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/addresses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to addresses</span>
          </Link>

          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Update Address {id ? `#${id}` : ''}
            </h1>
            <p className="text-sm text-stone-600">
              Edit shipping destination details while preserving account ownership.
            </p>
          </div>
        </div>

        {isInvalidId ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            Invalid address ID in route.
          </div>
        ) : detailStatus === 'loading' && !hasMatchingAddress ? (
          <div className="animate-pulse space-y-4 rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
            <div className="h-5 w-44 rounded bg-stone-200" />
            <div className="h-11 rounded-lg bg-stone-200" />
            <div className="h-11 rounded-lg bg-stone-200" />
          </div>
        ) : detailStatus === 'failed' && !hasMatchingAddress ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold">Unable to load address</p>
              <p className="text-red-700">
                {detailError || 'Address not found.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchMyAddressDetail(numericId))}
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
            {owner && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-canvas px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-stone-900">
                    {owner.username}
                  </p>
                  <p className="text-xs text-stone-500">{owner.email}</p>
                </div>
                <span className="rounded-full bg-[#e3ece5] px-3 py-1 text-xs font-semibold text-[#1d4c37]">
                  User #{owner.id}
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
                htmlFor="street"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Street <span className="text-red-600">*</span>
              </label>
              <input
                id="street"
                name="street"
                type="text"
                value={formState.street ?? ''}
                onChange={handleChange}
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="city"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  City <span className="text-red-600">*</span>
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={formState.city ?? ''}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="country"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  Country <span className="text-red-600">*</span>
                </label>
                <input
                  id="country"
                  name="country"
                  type="text"
                  value={formState.country ?? ''}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="postalCode"
                  className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                >
                  Postal Code
                </label>
                <input
                  id="postalCode"
                  name="postalCode"
                  type="text"
                  value={formState.postalCode ?? ''}
                  onChange={handleChange}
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
                  value={formState.phoneNumber ?? ''}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:justify-end">
              <Link
                to="/admin/addresses"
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

export default UpdateAddress;