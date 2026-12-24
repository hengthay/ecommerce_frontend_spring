export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';
export type PaymentStatus =
  | 'UNPAID'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUND';

export interface OrderAddressDto {
  street: string;
  city: string;
  country: string;
  postalCode: string;
  phoneNumber: string;
}

export interface OrderProductDto {
  id: number;
  title: string;
  imageUrl: string | null;
  price: number;
}

export interface OrderItemDto {
  id: string;
  orderId: string;
  quantity?: number;
  product: OrderProductDto;
}

export interface OrderResponse {
  id: string;
  createdAt: string;
  status: OrderStatus | string;
  totalAmount: number;
  items: OrderItemDto[];
  addressDto: OrderAddressDto;
  paymentStatus: PaymentStatus
}

export interface OrderMilestone {
  label: string;
  timestamp: string;
  state: 'completed' | 'current' | 'upcoming';
}

export interface UpdateOrderStatusInput {
  orderId: string,
  status: OrderStatus
  paymentStatus?: PaymentStatus
}
