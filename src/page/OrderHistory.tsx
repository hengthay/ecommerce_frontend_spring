import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  LuCheck,
  LuCircleAlert,
  LuInfo,
  LuPackageCheck,
  LuPackageOpen,
  LuRefreshCw,
  LuSearch,
  LuTruck,
} from 'react-icons/lu';
import { useDispatch, useSelector } from 'react-redux';
import {
  addDaysLabel,
  formatDateLabel,
  formatShortDateTime,
} from '../components/helper/dateFormat';
import { formatOrderCode } from '../components/helper/codeFormat';
import type {
  OrderMilestone,
  OrderResponse,
} from '../components/interfaceContext/Order';
import {
  fetchMyOrders,
  selectMyOrderError,
  selectMyOrders,
  selectMyOrderStatus,
} from '../components/feature/orders/orderSlice';
import type { AppDispatch } from '../app/store';
import OrderHistoryCard from '../components/orders/OrderHistoryCard';
import OrderHistoryTableCard from '../components/orders/OrderHistoryTableCard';

export const getPaymentLabel = (status: string): 'PAID' | 'UNPAID' => {
  const normalized = status.toUpperCase();
  if (normalized === 'UNPAID' || normalized === 'CANCELLED') {
    return 'UNPAID';
  }
  return 'PAID';
};

export const getStatusBadgeClasses = (status: string) => {
  switch (status.toUpperCase()) {
    case 'PROCESSING':
    case 'PACKED':
    case 'SHIPPED':
    case 'DELIVERED':
      return 'bg-[#e3ece6] text-[#1f4e3d]';
    case 'CANCELLED':
      return 'bg-red-50 text-red-700';
    case 'PENDING':
    default:
      return 'bg-[#f4ece3] text-[#9a6b3b]';
  }
};

const buildMilestones = (order: OrderResponse): OrderMilestone[] => {
  const normalized = order.status.toUpperCase();
  const placedTime = formatShortDateTime(order.createdAt);
  const estDelivery = addDaysLabel(order.createdAt, 7);

  if (normalized === 'DELIVERED') {
    return [
      { label: 'Order placed', timestamp: placedTime, state: 'completed' },
      { label: 'Packed at studio', timestamp: 'Completed', state: 'completed' },
      { label: 'In transit', timestamp: 'Completed', state: 'completed' },
      { label: 'Delivered', timestamp: estDelivery, state: 'completed' },
    ];
  }

  if (normalized === 'SHIPPED') {
    return [
      { label: 'Order placed', timestamp: placedTime, state: 'completed' },
      { label: 'Packed at studio', timestamp: 'Completed', state: 'completed' },
      { label: 'In transit', timestamp: 'In progress', state: 'current' },
      { label: 'Delivered', timestamp: `Est. ${estDelivery}`, state: 'upcoming' },
    ];
  }

  if (normalized === 'PROCESSING' || normalized === 'PACKED') {
    return [
      { label: 'Order placed', timestamp: placedTime, state: 'completed' },
      { label: 'Packed at studio', timestamp: 'In progress', state: 'current' },
      { label: 'In transit', timestamp: 'Pending', state: 'upcoming' },
      { label: 'Delivered', timestamp: `Est. ${estDelivery}`, state: 'upcoming' },
    ];
  }

  return [
    { label: 'Order placed', timestamp: placedTime, state: 'current' },
    { label: 'Packed at studio', timestamp: 'Pending', state: 'upcoming' },
    { label: 'In transit', timestamp: 'Pending', state: 'upcoming' },
    { label: 'Delivered', timestamp: `Est. ${estDelivery}`, state: 'upcoming' },
  ];
};

const OrderHistory: React.FC = () => {
  const myOrders = useSelector(selectMyOrders);
  const myOrderStatus = useSelector(selectMyOrderStatus);
  const myOrderError = useSelector(selectMyOrderError);

  const dispatch = useDispatch<AppDispatch>();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');

  // Fetch user order data
  useEffect(() => {
    if (myOrderStatus === 'idle') {
      dispatch(fetchMyOrders());
    }
  }, [myOrderStatus, dispatch]);

  // Select first order once loaded
  useEffect(() => {
    if (!Array.isArray(myOrders) || myOrders.length === 0) return;
    const exists = myOrders.some((o) => o.id === selectedOrderId);
    if (!exists) {
      setSelectedOrderId(myOrders[0].id);
    }
  }, [myOrders, selectedOrderId]);

  const filteredOrders = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) return myOrders;
    return myOrders.filter(
      (order) =>
        order.id.toLowerCase().includes(trimmed) ||
        formatOrderCode(order.id).toLowerCase().includes(trimmed)
    );
  }, [myOrders, searchQuery]);

  const activeOrder = useMemo(() => {
    return (
      myOrders.find((o) => o.id === selectedOrderId) ??
      filteredOrders[0] ??
      myOrders[0] ??
      null
    );
  }, [myOrders, selectedOrderId, filteredOrders]);

  const activeMilestones = useMemo(
    () => (activeOrder ? buildMilestones(activeOrder) : []),
    [activeOrder]
  );

  const handleInspectOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-14 md:pt-6 pt-14 pb-16 space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-heading">
            Order tracking &amp; history
          </h1>
          <p className="mt-1.5 text-[13.5px] text-body">
            Follow live shipment milestones and review past purchases.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter order ID (e.g., 31BA6146)"
            aria-label="Search by order ID"
            className="w-full rounded-lg border border-border-soft bg-surface pl-8 pr-3 py-2 text-[12.5px] text-heading placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Loading State */}
      {myOrderStatus === 'loading' && myOrders.length === 0 && (
        <div className="rounded-2xl border border-border-soft bg-surface p-10 text-center text-[13px] text-muted shadow-2xs">
          Loading your orders...
        </div>
      )}

      {/* Failed to Load State */}
      {myOrderStatus === 'failed' && myOrders.length === 0 && (
        <div className="rounded-2xl border border-red-200 bg-surface p-10 sm:p-12 text-center shadow-2xs space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 border border-red-200 text-red-600">
            <LuCircleAlert className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-heading">
            Unable to load your orders
          </h2>
          <p className="mx-auto max-w-md text-[13px] text-body">
            {myOrderError ||
              'Something went wrong while fetching your order history. Please try again.'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => dispatch(fetchMyOrders())}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-primary-hover transition-colors cursor-pointer"
            >
              <LuRefreshCw className="h-3.5 w-3.5" />
              <span>Try again</span>
            </button>
          </div>
        </div>
      )}

      {/* Empty Orders State (Request Succeeded with 0 Orders) */}
      {myOrderStatus === 'succeeded' && myOrders.length === 0 && (
        <div className="rounded-2xl border border-border-soft bg-surface p-10 sm:p-12 text-center shadow-2xs space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-canvas border border-border-soft text-muted">
            <LuPackageOpen className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-heading">
            No orders found
          </h2>
          <p className="mx-auto max-w-md text-[13px] text-body">
            You haven&apos;t placed any orders yet. Once you check out, your
            shipment progress and order history will appear here.
          </p>
          <div className="pt-2">
            <Link
              to="/products"
              className="inline-block rounded-lg bg-primary px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-primary-hover transition-colors"
            >
              Browse catalog
            </Link>
          </div>
        </div>
      )}

      {/* Active Order Tracking */}
      {activeOrder && myOrderStatus === 'succeeded' && (
        <div className="rounded-2xl border border-border-soft bg-surface p-5 sm:p-7 shadow-2xs space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-lg sm:text-xl font-bold tracking-tight text-heading">
                  Order {formatOrderCode(activeOrder.id)}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wide uppercase ${getStatusBadgeClasses(
                    activeOrder.status
                  )}`}
                >
                  {activeOrder.status}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wide uppercase ${
                    getPaymentLabel(activeOrder.paymentStatus) === 'PAID'
                      ? 'bg-[#e3ece6] text-[#1f4e3d]'
                      : 'bg-[#f4ece3] text-[#9a6b3b]'
                  }`}
                >
                  {getPaymentLabel(activeOrder.paymentStatus)}
                </span>
              </div>

              <p className="text-[12.5px] text-muted">
                Placed {formatDateLabel(activeOrder.createdAt)} · Estimated
                delivery {addDaysLabel(activeOrder.createdAt, 4)}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-[11px] font-medium text-muted">Total amount</p>
              <p className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-heading">
                ${Number(activeOrder.totalAmount).toFixed(2)}
              </p>
            </div>
          </div>

          {/* Active tracking progress */}
          <div className="flex flex-col md:grid md:grid-cols-4 gap-0 md:gap-5 pt-1">
            {activeMilestones.map((step, index) => {
              const isCompleted = step.state === 'completed';
              const isCurrent = step.state === 'current';
              const isActive = isCompleted || isCurrent;
              const isLast = index === activeMilestones.length - 1;

              return (
                <div
                  key={step.label}
                  className="flex md:flex-col items-stretch md:items-start gap-3.5 md:gap-2.5"
                >
                  {/* Icon + Connector */}
                  <div className="flex flex-col md:flex-row items-center md:w-full gap-0 md:gap-2.5">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                        isActive
                          ? 'bg-primary text-white'
                          : 'bg-canvas border border-border-soft text-muted'
                      }`}
                    >
                      {isCompleted ? (
                        <LuCheck className="h-3.5 w-3.5 stroke-[2.5]" />
                      ) : isCurrent ? (
                        <LuTruck className="h-3.5 w-3.5" />
                      ) : (
                        <LuPackageCheck className="h-3.5 w-3.5" />
                      )}
                    </div>

                    {!isLast && (
                      <>
                        <div
                          className={`md:hidden w-0.5 flex-1 min-h-6 my-1 rounded-full ${
                            isCompleted ? 'bg-primary' : 'bg-border-soft'
                          }`}
                        />
                        <div
                          className={`hidden md:block h-0.5 flex-1 rounded-full ${
                            isCompleted ? 'bg-primary' : 'bg-border-soft'
                          }`}
                        />
                      </>
                    )}
                  </div>

                  <div className={isLast ? 'pb-0' : 'pb-5 md:pb-0'}>
                    <p
                      className={`text-[13px] font-semibold ${
                        isActive ? 'text-heading' : 'text-muted'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="font-mono text-[11px] text-muted mt-0.5">
                      {step.timestamp}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Items in Shipment & Shipping Destination */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1 items-start">
            <div className="lg:col-span-8 space-y-3">
              <h3 className="text-[13px] font-bold text-heading">
                Items in shipment
              </h3>

              <div className="space-y-2.5">
                {activeOrder.items.map((item) => {
                  const qty = item.quantity ?? 1;
                  const unitPrice = Number(item.product.price ?? 0);

                  return (
                    <OrderHistoryCard
                      key={item.id}
                      item={item}
                      qty={qty}
                      unitPrice={unitPrice}
                    />
                  );
                })}
              </div>
            </div>

            {/* Shipping Destination */}
            <div className="lg:col-span-4 rounded-xl bg-canvas border border-border-soft/70 p-4 sm:p-5 space-y-2">
              <h3 className="text-[13px] font-bold text-heading">
                Shipping destination
              </h3>
              <div className="text-[12.5px] text-body space-y-1 leading-relaxed">
                <p>Street {activeOrder.addressDto.street}</p>
                <p>
                  {activeOrder.addressDto.city},{' '}
                  {activeOrder.addressDto.country} ·{' '}
                  {activeOrder.addressDto.postalCode}
                </p>
                <p className="font-mono text-[12px] text-muted pt-0.5">
                  {activeOrder.addressDto.phoneNumber}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order History Table */}
      {myOrders.length > 0 && (
        <div className="rounded-2xl border border-border-soft bg-surface shadow-2xs overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 sm:px-7 py-4 border-b border-divider">
            <div>
              <h2 className="text-[15.5px] font-bold text-heading">
                Order history
              </h2>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[12px] text-muted">
                <LuInfo className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>
                  Click on any order row or select <strong>Inspect</strong> to
                  view its shipment progress and item details.
                </span>
              </p>
            </div>
            <span className="self-start sm:self-auto text-[12px] text-muted">
              {filteredOrders.length}{' '}
              {filteredOrders.length === 1 ? 'order' : 'orders'}
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-muted">
              No orders match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-canvas/80 border-b border-divider text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-3 px-5 sm:px-7">Order ID</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Payment</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-5 sm:px-7 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-divider text-[13px]">
                  {filteredOrders.map((order) => {
                    const isSelected = order.id === activeOrder?.id;
                    const paymentLabel = getPaymentLabel(order.paymentStatus);

                    return (
                      <OrderHistoryTableCard
                        key={order.id}
                        order={order}
                        isSelected={isSelected}
                        paymentLabel={paymentLabel}
                        handleInspectOrder={handleInspectOrder}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default OrderHistory;