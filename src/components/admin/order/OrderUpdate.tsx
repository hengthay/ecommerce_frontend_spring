import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { GoArrowLeft } from 'react-icons/go';
import Swal from 'sweetalert2';
import type { OrderStatus, PaymentStatus } from '../../interfaceContext/Order';
import type { AppDispatch } from '../../../app/store';
import {
  fetchOrderById,
  resetOrderStatus,
  selectOrderDetail,
  selectOrderErrorDetail,
  selectOrderStatusDetail,
  updateOrderStatus,
} from '../../feature/orders/orderSlice';
import { ORDER_STATUSES } from '../../helper/orderAndPaymentStatus';
import { getOrderStatusBadge } from '../../helper/orderStyleBadge';
import { formatDateLabel } from '../../helper/dateFormat';
import { getPaymentLabel } from '../../../page/OrderHistory';

const PAYMENT_STATUSES: PaymentStatus[] = [
  'UNPAID',
  'PAID',
  'FAILED',
  'CANCELLED',
  'REFUND',
];

interface OrderUpdateFormState {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}

const OrderUpdate: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const order = useSelector(selectOrderDetail);
  const detailStatus = useSelector(selectOrderStatusDetail);
  const detailError = useSelector(selectOrderErrorDetail);

  const [formState, setFormState] = useState<OrderUpdateFormState>({
    status: 'PENDING',
    paymentStatus: 'UNPAID',
  });
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (id) {
      dispatch(fetchOrderById(id));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (order && (!id || String(order.id) === String(id))) {
      setFormState({
        status: ORDER_STATUSES.includes(order.status as OrderStatus)
          ? (order.status as OrderStatus)
          : 'PENDING',
        paymentStatus: PAYMENT_STATUSES.includes(order.paymentStatus)
          ? order.paymentStatus
          : 'UNPAID',
      });
    }
  }, [order, id]);

  const resolveImageUrl = (url?: string | null) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const baseUrl = import.meta.env.VITE_BASE_URL ?? '';
    return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!id) {
      setError('Invalid order ID.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      await dispatch(
        updateOrderStatus({
          orderId: id,
          status: formState.status,
          paymentStatus: formState.paymentStatus,
        })
      ).unwrap();

      dispatch(resetOrderStatus());

      await Swal.fire({
        title: 'Updated',
        text: 'Order status updated successfully.',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      });

      navigate('/admin/orders');
    } catch (err) {
      const message =
        typeof err === 'string' && err.trim()
          ? err
          : 'Unable to update order status.';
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

  const hasMatchingOrder = Boolean(
    order && (!id || String(order.id) === String(id))
  );

  return (
    <div className="min-h-screen bg-[#f7f7f4] p-6 md:p-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="space-y-3">
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-[#16382b]"
          >
            <GoArrowLeft size={16} />
            <span>Back to orders</span>
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h1 className="font-serif text-3xl font-normal tracking-tight text-stone-900 md:text-4xl">
                Update Order {id ? `#${id}` : ''}
              </h1>
              <p className="text-sm text-stone-600">
                Change fulfillment progress and payment verification for this order.
              </p>
            </div>

            {hasMatchingOrder && order && (
              <span
                className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold ${getOrderStatusBadge(
                  order.status
                )}`}
              >
                Current: {order.status}
              </span>
            )}
          </div>
        </div>

        {!id ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            Invalid order ID in route.
          </div>
        ) : detailStatus === 'loading' && !hasMatchingOrder ? (
          <div className="animate-pulse rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
            <div className="h-6 w-48 rounded bg-stone-200" />
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="space-y-4 md:col-span-2">
                <div className="h-12 rounded bg-stone-200" />
                <div className="h-12 rounded bg-stone-200" />
              </div>
              <div className="h-48 rounded-xl bg-stone-200" />
            </div>
          </div>
        ) : detailStatus === 'failed' && !hasMatchingOrder ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold">Unable to load order</p>
              <p className="text-red-700">
                {detailError || 'Order not found!'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(fetchOrderById(id))}
              className="w-fit cursor-pointer rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-xl border border-stone-200 bg-white p-6 shadow-sm md:col-span-2 md:p-8"
            >
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="status"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                  >
                    Order Status <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formState.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="paymentStatus"
                    className="block text-xs font-semibold uppercase tracking-wider text-stone-600"
                  >
                    Payment Status
                  </label>
                  <select
                    id="paymentStatus"
                    name="paymentStatus"
                    value={formState.paymentStatus}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-[#16382b] focus:outline-none focus:ring-1 focus:ring-[#16382b]"
                  >
                    {PAYMENT_STATUSES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {hasMatchingOrder && order && (
                <div className="space-y-3 border-t border-stone-100 pt-5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Items ({order.items?.length ?? 0})
                  </h2>
                  <div className="divide-y divide-stone-100 rounded-lg border border-stone-200 bg-canvas">
                    {(order.items ?? []).map((item) => {
                      const imgSrc = resolveImageUrl(item.product?.imageUrl);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-4 px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={item.product?.title ?? 'Product'}
                                className="h-11 w-11 shrink-0 rounded-md border border-stone-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-stone-200 bg-stone-100 text-xs text-stone-400">
                                N/A
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-semibold text-stone-900">
                                {item.product?.title ?? 'Item'}
                              </p>
                              <p className="text-xs text-stone-500">
                                Qty: {item.quantity ?? 1} · $
                                {Number(item.product?.price ?? 0).toFixed(2)}
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-stone-900">
                            $
                            {(
                              Number(item.product?.price ?? 0) *
                              (item.quantity ?? 1)
                            ).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-stone-100 pt-6 sm:flex-row sm:justify-end">
                <Link
                  to="/admin/orders"
                  className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isLoading || !id}
                  className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-[#16382b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e4b3a] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>

            {/* Order Summary Sidebar */}
            <aside className="h-fit space-y-5 rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Order Summary
              </h2>

              {hasMatchingOrder && order ? (
                <div className="space-y-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Created</span>
                    <span className="font-medium text-stone-800">
                      {formatDateLabel(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-stone-500">Payment</span>
                    <span className="font-semibold text-stone-900">
                      {getPaymentLabel(order.paymentStatus)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                    <span className="font-semibold text-stone-700">Total</span>
                    <span className="text-base font-semibold text-stone-900">
                      ${Number(order.totalAmount ?? 0).toFixed(2)}
                    </span>
                  </div>

                  {order.addressDto && (
                    <div className="space-y-1 border-t border-stone-100 pt-3 text-xs text-stone-600">
                      <p className="font-semibold uppercase tracking-wider text-stone-500">
                        Shipping Address
                      </p>
                      <p className="text-stone-800">{order.addressDto.street}</p>
                      <p>
                        {order.addressDto.city}
                        {order.addressDto.postalCode
                          ? `, ${order.addressDto.postalCode}`
                          : ''}
                      </p>
                      <p>{order.addressDto.country}</p>
                      {order.addressDto.phoneNumber && (
                        <p className="pt-0.5 text-stone-500">
                          {order.addressDto.phoneNumber}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-stone-500">
                  Order details are unavailable, but you can still submit a
                  status update for #{id}.
                </p>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderUpdate;