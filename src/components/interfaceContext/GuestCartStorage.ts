import type { GuestCartItem } from "./Cart";

const GUEST_CART_KEY = "guestCartItem";

// get guest cart
export const getGuestCart = (): GuestCartItem[] => {
  try {
    const cart = localStorage.getItem(GUEST_CART_KEY);

    return cart ? JSON.parse(cart) : [];
  } catch {
    return [];
  }
};

// save guest cart
export const saveGuestCart = (items: GuestCartItem[]): void => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

// clear guest cart
export const clearGuestCart = (): void => {
  localStorage.removeItem(GUEST_CART_KEY);
};