import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GoSearch, GoSync} from 'react-icons/go';
import type { AppDispatch } from '../app/store';
import { deactivateCart, fetchAllCarts, reactivateCart, resetCartStatus, selectAllCarts, selectCartError, selectCartStatus } from '../components/feature/carts/cartSlice';
import type { Cart } from '../components/interfaceContext/Cart';
import CartCard from '../components/admin/cart/CartCard';
import Swal from 'sweetalert2';

type ActiveFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const CartPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const carts = useSelector(selectAllCarts);
  const cartStatus = useSelector(selectCartStatus);
  const cartError = useSelector(selectCartError);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('ALL');

  useEffect(() => {
    if (cartStatus === 'idle') {
      dispatch(fetchAllCarts());
    }
  }, [dispatch, cartStatus]);

  const handleRefresh = () => {
    dispatch(fetchAllCarts());
  };

  const handleOnDelete = async (cartId: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Cart will permanently inactive!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d',
    });

    if (!result.isConfirmed) return;

    try {
      await dispatch(deactivateCart(cartId)).unwrap();

      dispatch(resetCartStatus());

      await Swal.fire({
        title: "Success",
        text: "Cart removed success.",
        icon: "success",
        timer: 1500,
      })
    } catch (error) {
      console.log(error);
      await Swal.fire({
        title: "Failed",
        text: "Cart unable to remove " + error,
        icon: "error",
        timer: 1500,
      })
    }
  };

  const handleOnReactivate = async (cartId: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Cart will permanently reactive!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#1f4e3d',
    });

    if (!result.isConfirmed) return;

    try {
      await dispatch(reactivateCart(cartId)).unwrap();

      dispatch(resetCartStatus());

      await Swal.fire({
        title: "Success",
        text: "Cart reactivate success.",
        icon: "success",
        timer: 1500,
      })
    } catch (error) {
      console.log(error);
      await Swal.fire({
        title: "Failed",
        text: "Cart unable to reactivate " + error,
        icon: "error",
        timer: 1500,
      })
    }
  };

  const cartList = Array.isArray(carts) ? carts : [];

  const activeCartCount = useMemo(
    () => cartList.filter((cart) => cart.active).length,
    [cartList]
  );

  const filteredCarts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return cartList.filter((cart: Cart) => {
      if (activeFilter === 'ACTIVE' && !cart.active) return false;
      if (activeFilter === 'INACTIVE' && cart.active) return false;
      if (!q) return true;

      const itemTitles = (cart.items ?? [])
        .map((item) => item.product?.title ?? '')
        .join(' ')
        .toLowerCase();

      return (
        cart.id.toLowerCase().includes(q) ||
        String(cart.userId).toLowerCase().includes(q) ||
        itemTitles.includes(q)
      );
    });
  }, [cartList, searchQuery, activeFilter]);

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Shopping carts
            </h1>
            <p className="text-sm text-stone-600">
              Inspect active customer carts, line-item counts, and clear stale sessions.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-[#e3ece5] px-3.5 py-1.5 text-xs font-semibold text-[#1d4c37]">
              {activeCartCount} active carts
            </span>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={cartStatus === 'loading'}
              title="Refresh carts"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoSync
                size={14}
                className={cartStatus === 'loading' ? 'animate-spin' : ''}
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
              placeholder="Search cart UUID, user ID, item..."
              className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3.5 text-sm text-stone-900 placeholder-stone-400 shadow-xs transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(['ALL', 'ACTIVE', 'INACTIVE'] as ActiveFilter[]).map((filter) => {
              const isSelected = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    isSelected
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

        {/* Failed State */}
        {cartStatus === 'failed' && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/90 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <p className="font-semibold text-red-950">Unable to load carts</p>
              <p className="text-red-700">{cartError || 'Cart not found.'}</p>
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

        {cartStatus !== 'failed' && (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-195 border-collapse text-left">
                <thead>
                  <tr className="border-b border-stone-200 bg-canvas">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Cart UUID
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      User
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Items
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Est. Value
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Active
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {cartStatus === 'loading' &&
                    Array.from({ length: 4 }).map((_, idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td className="px-6 py-4">
                          <div className="h-4 w-44 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-24 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-10 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-20 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-6 w-16 rounded-full bg-stone-200" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="ml-auto h-4 w-16 rounded bg-stone-200" />
                        </td>
                      </tr>
                    ))}

                  {cartStatus === 'succeeded' && filteredCarts.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-sm text-stone-500"
                      >
                        No shopping carts match your current filter.
                      </td>
                    </tr>
                  )}

                  {cartStatus === 'succeeded' &&
                    filteredCarts.map((cart) => {
                      const totalQty = (cart.items ?? []).reduce(
                        (sum, item) => sum + (item.quantity ?? 1),
                        0
                      );

                      return (
                        <CartCard 
                          key={cart.id}
                          cart={cart}
                          totalQty={totalQty}
                          handleOnDelete={handleOnDelete}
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

export default CartPage;