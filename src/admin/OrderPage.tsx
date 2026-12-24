import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GoSearch , GoSync } from 'react-icons/go';
import type { AppDispatch } from '../app/store';
import {
  fetchAllOrders,
  selectAllOrderError,
  selectAllOrders,
  selectAllOrderStatus,
} from '../components/feature/orders/orderSlice';
import type { OrderResponse, OrderStatus } from '../components/interfaceContext/Order';
import OrderCard from '../components/admin/order/OrderCard';

const ORDER_STATUS_FILTERS: Array<'ALL' | OrderStatus> = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];
const OrderPage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  const orders = useSelector(selectAllOrders);
  const orderStatus = useSelector(selectAllOrderStatus);
  const orderError = useSelector(selectAllOrderError);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');

  useEffect(() => {
    if (orderStatus === 'idle') {
      dispatch(fetchAllOrders());
    }
  }, [dispatch, orderStatus]);

  const handleRetry = () => {
    dispatch(fetchAllOrders());
  };

  const filteredOrders = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    const q = searchQuery.trim().toLowerCase();

    // filter based on selected type
    return list.filter((order: OrderResponse) => {
      const matchesStatus =
        statusFilter === 'ALL' || order.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;

      const addressText = [
        order.addressDto?.city,
        order.addressDto?.country,
        order.addressDto?.phoneNumber,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const itemTitles = (order.items ?? [])
        .map((item) => item.product?.title ?? '')
        .join(' ')
        .toLowerCase();

      // Combined with any filter
      return (
        order.id.toLowerCase().includes(q) ||
        String(order.status).toLowerCase().includes(q) ||
        String(order.paymentStatus).toLowerCase().includes(q) ||
        addressText.includes(q) ||
        itemTitles.includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const totalCount = Array.isArray(orders) ? orders.length : 0;

  return (
    <div className="min-h-screen bg-[#f7f7f4">
      <div className="mx-auto max-w-6xl space-y-6">

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
              Orders
            </h1>
            <p className="text-sm text-stone-600">
              Review customer orders, update fulfillment status, and verify payment states.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center rounded-full bg-[#e3ece5] px-3.5 py-1.5 text-xs font-semibold text-[#1d4c37]">
              {totalCount} total
            </span>
            <button
              type="button"
              onClick={handleRetry}
              disabled={orderStatus === 'loading'}
              title="Refresh orders"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoSync
                size={14}
                className={orderStatus === 'loading' ? 'animate-spin' : ''}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Search & Status Filter */}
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
              placeholder="Search order ID, city, item..."
              className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-3.5 text-sm text-stone-900 placeholder-stone-400 shadow-xs transition-colors focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ORDER_STATUS_FILTERS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#16382b] text-white'
                      : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  {status === 'ALL' ? 'All' : status}
                </button>
              );
            })}
          </div>
        </div>

        {orderStatus === 'failed' && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/90 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <p className="font-semibold text-red-950">Unable to load orders</p>
              <p className="text-red-700">{orderError || 'Orders not found!'}</p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        {orderStatus !== 'failed' && (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-215 border-collapse text-left">
                <thead>
                  <tr className="border-b border-stone-200 bg-canvas">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Order UUID
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Items &amp; Destination
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Date
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Status
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Payment
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Total
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {orderStatus === 'loading' && (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td className="px-6 py-4">
                          <div className="h-4 w-28 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1.5">
                            <div className="h-4 w-44 rounded bg-stone-200" />
                            <div className="h-3 w-28 rounded bg-stone-100" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-20 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-6 w-20 rounded-full bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-16 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-4 w-20 rounded bg-stone-200" />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="ml-auto h-4 w-16 rounded bg-stone-200" />
                        </td>
                      </tr>
                    ))
                  )}

                  {orderStatus === 'succeeded' && filteredOrders.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-12 text-center text-sm text-stone-500"
                      >
                        No orders match your current filter.
                      </td>
                    </tr>
                  )}

                  {orderStatus === 'succeeded' &&
                    filteredOrders.map((order) => {
                      const itemCount = (order.items ?? []).reduce(
                        (sum, item) => sum + (item.quantity ?? 1),
                        0
                      );
                      const firstTitle = order.items?.[0]?.product?.title;
                      const location = [
                        order.addressDto?.city,
                        order.addressDto?.country,
                      ]
                        .filter(Boolean)
                        .join(', ');

                      return (
                        <OrderCard 
                          key={order.id}
                          order={order}
                          itemCount={itemCount}
                          firstTitle={firstTitle}
                          location={location}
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

export default OrderPage;