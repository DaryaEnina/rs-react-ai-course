import type { CartItem } from './cartSlice';

const CART_STORAGE_KEY = 'mini-shop-cart';

const isCartItem = (value: unknown): value is CartItem => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  if (!('productId' in value) || !('quantity' in value)) {
    return false;
  }

  return (
    typeof value.productId === 'number' &&
    Number.isInteger(value.productId) &&
    value.productId > 0 &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
};

export const loadCartItems = (): CartItem[] => {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!storedCart) {
      return [];
    }

    const parsedCart: unknown = JSON.parse(storedCart);

    if (!Array.isArray(parsedCart) || !parsedCart.every((item) => isCartItem(item))) {
      return [];
    }

    return parsedCart;
  } catch {
    return [];
  }
};

export const saveCartItems = (items: CartItem[]) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Failed to save cart to localStorage:', error);
  }
};
