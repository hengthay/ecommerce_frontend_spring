import React, { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  LuArrowRight,
  LuCircleCheck,
  LuPackageCheck,
  LuShieldCheck,
  LuShoppingBag,
} from 'react-icons/lu';
import { resetCartStatus } from '../components/feature/carts/cartSlice';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../app/store';
import { resetProfileStatus } from '../components/feature/profiles/profileSlice';

const CheckoutSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const dispatch = useDispatch<AppDispatch>();

  const shortOrderCode = useMemo(() => {
    if (!orderId) return null;
    return `ORDER #${orderId.slice(0, 8).toUpperCase()}`;
  }, [orderId]);

  useEffect(() => {
    dispatch(resetCartStatus());
    dispatch(resetProfileStatus());
  }, [orderId, dispatch])

  return (
    <section className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-14 md:pt-12 pt-16 pb-20">
      <div className="max-w-xl mx-auto rounded-2xl border border-border-soft bg-surface p-8 sm:p-10 shadow-2xs text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
          <LuCircleCheck className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-full bg-canvas border border-border-soft px-3 py-1 text-[11.5px] font-medium text-emerald-700">
            Payment received
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-heading">
            Thank you for your order
          </h1>
          <p className="text-[14px] text-body leading-relaxed">
            Your payment via Stripe was completed. We&apos;re confirming your
            order details and getting everything ready for dispatch.
          </p>
        </div>

        {orderId && (
          <div className="rounded-xl border border-border-soft bg-canvas p-4 text-left space-y-2">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="text-muted">Order reference</span>
              <span className="font-mono font-semibold text-heading tracking-wider">
                {shortOrderCode}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[12px] pt-2 border-t border-divider">
              <span className="text-muted">Full ID</span>
              <span className="font-mono text-body truncate max-w-60 sm:max-w-[320px]">
                {orderId}
              </span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          <div className="flex items-start gap-2.5 rounded-xl border border-border-soft bg-canvas/60 p-3.5">
            <LuPackageCheck className="h-4 w-4 shrink-0 text-primary mt-0.5" />
            <div className="text-[12px]">
              <p className="font-semibold text-heading">Order tracking</p>
              <p className="text-muted">
                Check your order status anytime in your account.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-border-soft bg-canvas/60 p-3.5">
            <LuShieldCheck className="h-4 w-4 shrink-0 text-primary mt-0.5" />
            <div className="text-[12px]">
              <p className="font-semibold text-heading">30-day returns</p>
              <p className="text-muted">
                Complimentary returns on eligible items.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/order-history"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-[13.5px] font-semibold text-white hover:bg-primary-hover transition-colors"
          >
            <span>View my orders</span>
            <LuArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-border-soft bg-canvas px-6 py-2.5 text-[13.5px] font-semibold text-heading hover:border-primary transition-colors"
          >
            <LuShoppingBag className="h-4 w-4" />
            <span>Continue shopping</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CheckoutSuccess;