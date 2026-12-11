export interface Checkout {
  orderId: string,
  checkoutUrl: string
}

export interface CheckoutInput {
  cartId: string | undefined,
  addressId: number | null
}