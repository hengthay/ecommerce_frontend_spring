import React from 'react';
import { Link } from 'react-router';
import {
  LuArrowLeft,
  LuShoppingBag,
  LuCircleX,
} from 'react-icons/lu';

const CheckoutCancel: React.FC = () => {
  return (
    <section className="w-full mx-auto px-4 sm:px-6 md:px-10 lg:px-14 md:pt-12 pt-16 pb-20">
      <div className="max-w-xl mx-auto rounded-2xl border border-border-soft bg-surface p-8 sm:p-10 shadow-2xs text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 border border-red-200 text-red-600">
          <LuCircleX className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-block rounded-full bg-canvas border border-border-soft px-3 py-1 text-[11.5px] font-medium text-red-600">
            Payment cancelled
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-heading">
            Checkout was not completed
          </h1>
          <p className="text-[14px] text-body leading-relaxed">
            No charges were made to your card. You can return to checkout to try
            again, or continue browsing the catalog.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/checkout"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-[13.5px] font-semibold text-white hover:bg-primary-hover transition-colors"
          >
            <LuArrowLeft className="h-4 w-4" />
            <span>Return to checkout</span>
          </Link>
          <Link
            to="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-border-soft bg-canvas px-6 py-2.5 text-[13.5px] font-semibold text-heading hover:border-primary transition-colors"
          >
            <LuShoppingBag className="h-4 w-4" />
            <span>Browse catalog</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CheckoutCancel;