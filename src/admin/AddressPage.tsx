import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  GoSearch,
  GoSync,
} from 'react-icons/go';
import Swal from 'sweetalert2';
import type { AppDispatch } from '../app/store';
import { deactivateAddress, fetchAllAddress, reactivateAddress, resetAddressStatus, selectAllAddressError, selectAllAddresses, selectAllAddressStatus } from '../components/feature/addresses/addressSlice';
import AddressCard from '../components/admin/address/AddressCard';

type StatusFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const AddressPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const addresses = useSelector(selectAllAddresses);
  const addressStatus = useSelector(selectAllAddressStatus);
  const addressError = useSelector(selectAllAddressError);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [busyAddressId, setBusyAddressId] = useState<number | null>(null);

  useEffect(() => {
    if (addressStatus === 'idle') {
      dispatch(fetchAllAddress());
    }
  }, [dispatch, addressStatus]);

  const handleRefresh = () => {
    dispatch(fetchAllAddress());
  };

  const handleOnDeactivate = async (addressId: number) => {
    const confirm = await Swal.fire({
      title: 'Deactivate address?',
      text: `Mark address #${addressId} as inactive?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Deactivate',
    });

    if (!confirm.isConfirmed) return;

    setBusyAddressId(addressId);
    try {
      await dispatch(deactivateAddress(addressId)).unwrap();

      dispatch(resetAddressStatus());

      await Swal.fire({
        title: 'Deactivated',
        text: 'Address has been deactivated.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      await Swal.fire({
        title: 'Failed',
        text: typeof err === 'string' ? err : 'Unable to deactivate address!',
        icon: 'error',
      });
    } finally {
      setBusyAddressId(null);
    }
  };

  const handleOnReactivate = async (addressId: number) => {
    const confirm = await Swal.fire({
      title: 'Reactivate address?',
      text: `This user address will be reactivate: ${addressId}?`,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#b91c1c',
      confirmButtonText: 'Activate',
    });

    if (!confirm.isConfirmed) return;
    setBusyAddressId(addressId);
    try {
      await dispatch(reactivateAddress(addressId)).unwrap();

      dispatch(resetAddressStatus());

      await Swal.fire({
        title: 'Reactivated',
        text: 'Address is active again.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      await Swal.fire({
        title: 'Failed',
        text: typeof err === 'string' ? err : 'Unable to reactivate address!',
        icon: 'error',
      });
    } finally {
      setBusyAddressId(null);
    }
  };

  const addressList = Array.isArray(addresses) ? addresses : [];

  const activeCount = useMemo(
    () => addressList.filter((addr) => addr.active).length,
    [addressList]
  );

  const filteredAddresses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return addressList.filter((address) => {
      if (statusFilter === 'ACTIVE' && !address.active) return false;
      if (statusFilter === 'INACTIVE' && address.active) return false;
      if (!q) return true;

      const userLabel = [
        address.userDto?.username,
        address.userDto?.email,
        address.userDto?.id,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return (
        String(address.id).includes(q) ||
        userLabel.includes(q) ||
        String(address.street ?? '').toLowerCase().includes(q) ||
        String(address.city ?? '').toLowerCase().includes(q) ||
        String(address.country ?? '').toLowerCase().includes(q) ||
        String(address.postalCode ?? '').toLowerCase().includes(q) ||
        String(address.phoneNumber ?? '').toLowerCase().includes(q)
      );
    });
  }, [addressList, searchQuery, statusFilter]);

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Addresses
            </h1>
            <p className="text-sm text-stone-600">
              Review customer shipping destinations, contact numbers, and address activation states.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-[#e3ece5] px-3.5 py-1.5 text-xs font-semibold text-[#1d4c37]">
              {activeCount} active
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={addressStatus === 'loading'}
              title="Refresh addresses"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoSync
                size={14}
                className={addressStatus === 'loading' ? 'animate-spin' : ''}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <GoSearch
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search user, street, city, phone..."
              className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3.5 text-sm text-stone-900 placeholder-stone-400 shadow-xs transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['ALL', 'ACTIVE', 'INACTIVE'] as StatusFilter[]).map((filter) => {
              const isSelected = statusFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStatusFilter(filter)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${isSelected
                      ? 'bg-[#16382b] text-white'
                      : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                    }`}
                >
                  {filter === 'ALL'
                    ? 'All'
                    : filter === 'ACTIVE'
                      ? 'Active'
                      : 'Inactive'}
                </button>
              );
            })}
          </div>
        </div>

        {addressStatus === 'failed' && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/90 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <p className="font-semibold text-red-950">
                Unable to load addresses
              </p>
              <p className="text-red-700">
                {addressError || 'Addresses not found.'}
              </p>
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

        {addressStatus !== 'failed' && (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-205 border-collapse text-left">
                <thead>
                  <tr className="border-b border-stone-200 bg-canvas">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      ID
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      User
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Street &amp; Postal
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      City &amp; Country
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Phone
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
                  {addressStatus === 'loading' &&
                    Array.from({ length: 4 }).map((_, idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td className="px-6 py-4">
                          <div className="h-4 w-10 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1.5">
                            <div className="h-4 w-28 rounded bg-stone-200" />
                            <div className="h-3 w-36 rounded bg-stone-100" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-44 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-32 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-24 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-6 w-16 rounded-full bg-stone-200" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="ml-auto h-4 w-16 rounded bg-stone-200" />
                        </td>
                      </tr>
                    ))
                  }

                  {addressStatus === 'succeeded' &&
                    filteredAddresses.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-6 py-12 text-center text-sm text-stone-500"
                        >
                          No addresses match your current filter.
                        </td>
                      </tr>
                    )}

                  {addressStatus === 'succeeded' &&
                    filteredAddresses.map((address) => {
                      const isBusy = busyAddressId === address.id;

                      return (
                        <AddressCard
                          key={address.id}
                          address={address}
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

export default AddressPage;