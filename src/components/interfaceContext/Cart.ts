export interface Cart {
  id: string,
  userId: number,
  active: boolean,
  items: CartItem[],
  totalPrice: number
}

export interface CartItem {
  id: string,
  cartId: string
  product: CartProduct,
  quantity: number,
  totalPrice: number
}

interface CartProduct {
  id: number,
  title: string,
  price: number,
  imageUrl: string
}

export interface AddItemToCartInput {
  productId: number,
  quantity: number
}

export interface UpdateItemOnCartInput {
  productId: number,
  cartId: string,
  quantity: number
}

export interface RemoveItemOnCartInput {
  cartId: string,
  productId: number
}

export interface ClearItemFromCart {
  cartId: string
}

export interface SyncGuestCartInput {
  items: AddItemToCartInput[];
}

export interface GuestCartItem {
  id: string,
  cartId: string
  product: CartProduct,
  quantity: number,
  totalPrice: number
}