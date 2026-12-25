import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoArrowLeft, GoSync } from 'react-icons/go';
import {
  fetchCartById,
  selectCartDetail,
  selectCartErrorDetail,
  selectCartStatusDetail,
} from '../../feature/carts/cartSlice';
import type { AppDispatch } from '../../../app/store';

const CartDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();

  const cart = useSelector(selectCartDetail);
  const detailStatus = useSelector(selectCartStatusDetail);
  const detailError = useSelector(selectCartErrorDetail);

  useEffect(() => {
    if (id) {
      dispatch(fetchCartById(id as unknown as number));
    }
  }, [dispatch, id]);

  const handleRefresh = () => {
    if (id) {
      dispatch(fetchCartById(id as unknown as number));
    }
  };

  const hasMatchingCart = Boolean(cart && (!id || String(cart.id) === String(id)));
  const items = hasMatchingCart && cart ? cart.items ?? [] : [];
  const totalUnits = items.reduce((sum, item) => sum + (item.quantity ?? 1), 0);

  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/carts"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to shopping carts</span>
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
                Cart {id ? `#${id}` : ''}
              </h1>
              <p className="text-sm text-stone-600">
                Inspect line items, product pricing, and session status for this customer cart.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {hasMatchingCart && cart && (
                <span
                  className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    cart.active
                      ? 'bg-[#e3ece5] text-[#1d4c37]'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {cart.active ? 'Active' : 'Inactive'}
                </span>
              )}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={!id || detailStatus === 'loading'}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <GoSync
                  size={14}
                  className={detailStatus === 'loading' ? 'animate-spin' : ''}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {!id ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            Invalid cart ID in route.
          </div>
        ) : detailStatus === 'loading' && !hasMatchingCart ? (
          <div className="animate-pulse rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
            <div className="h-6 w-48 rounded bg-stone-200" />
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="space-y-4 md:col-span-2">
                <div className="h-20 rounded-lg bg-stone-200" />
                <div className="h-20 rounded-lg bg-stone-200" />
              </div>
              <div className="h-44 rounded-xl bg-stone-200" />
            </div>
          </div>
        ) : detailStatus === 'failed' && !hasMatchingCart ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold">Unable to load cart</p>
              <p className="text-red-700">{detailError || 'Cart not found.'}</p>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Items List */}
            <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-6 shadow-sm md:col-span-2 md:p-8">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Line Items ({items.length})
                </h2>
                <span className="text-xs font-medium text-stone-500">
                  {totalUnits} total unit{totalUnits === 1 ? '' : 's'}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-stone-200 bg-canvas px-6 py-12 text-center">
                  <p className="text-sm font-medium text-stone-700">
                    This cart is currently empty.
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    No products have been added to this session yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y-2 divide-stone-100 rounded-lg border border-stone-200 bg-canvas">
                  {items.map((item) => {
                    const unitPrice = Number(item.product?.price ?? 0);
                    const lineTotal =
                      item.totalPrice !== undefined
                        ? Number(item.totalPrice)
                        : unitPrice * (item.quantity ?? 1);

                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 px-4 py-3.5"
                      >
                        <div className="flex items-center gap-3.5">
                          {item?.product?.imageUrl ? (
                            <img
                              src={`${import.meta.env.VITE_BASE_URL}${item?.product?.imageUrl}`}
                              alt={item.product?.title ?? 'Product'}
                              className="h-12 w-12 shrink-0 rounded-md border border-stone-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-stone-200 bg-stone-100 text-xs text-stone-400">
                              N/A
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-stone-900">
                              {item.product?.title ?? 'Product'}
                            </p>
                            <p className="text-xs text-stone-500">
                              Qty: {item.quantity ?? 1} · ${unitPrice.toFixed(2)} each
                            </p>
                          </div>
                        </div>

                        <span className="text-sm font-semibold text-stone-900">
                          ${lineTotal.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <aside className="h-fit space-y-5 rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Cart Summary
              </h2>

              {hasMatchingCart && cart ? (
                <div className="space-y-4 text-sm">
                  <div className="space-y-1">
                    <span className="block text-xs text-stone-500">Cart UUID</span>
                    <span className="block break-all font-mono text-xs font-medium text-stone-800">
                      {cart.id}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">User</span>
                    <span className="font-semibold text-stone-900">
                      #{cart.userId}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Status</span>
                    <span className="font-semibold text-stone-900">
                      {cart.active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                    <span className="font-semibold text-stone-700">
                      Estimate Total
                    </span>
                    <span className="text-base font-semibold text-stone-900">
                      ${Number(cart.totalPrice ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-stone-500">
                  Cart details are not available yet.
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDetail;