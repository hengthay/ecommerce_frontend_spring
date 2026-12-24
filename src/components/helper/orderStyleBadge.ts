import type { OrderStatus, PaymentStatus } from "../interfaceContext/Order";

export const getOrderStatusBadge = (status: OrderStatus | string) => {
  switch (status) {
    case 'DELIVERED':
      return 'bg-[#e3ece5] text-[#1d4c37]';
    case 'SHIPPED':
    case 'CONFIRMED':
      return 'bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200';
    case 'PROCESSING':
      return 'bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-200';
    case 'PENDING':
      return 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200';
    case 'CANCELLED':
      return 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200';
    default:
      return 'bg-stone-200 text-stone-700';
  }
};

export const getPaymentStatusStyle = (paymentStatus: PaymentStatus | string) => {
  switch (paymentStatus) {
    case 'PAID':
      return 'text-[#1d4c37] font-semibold';
    case 'UNPAID':
      return 'text-amber-700 font-semibold';
    case 'FAILED':
    case 'CANCELLED':
      return 'text-red-700 font-semibold';
    case 'REFUND':
      return 'text-stone-600 font-semibold';
    default:
      return 'text-stone-700 font-medium';
  }
};