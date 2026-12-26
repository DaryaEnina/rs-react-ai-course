import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import { selectProducts } from '../products/productsSelectors';

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
);

export const selectCartTotal = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products) =>
    cartItems.reduce((total, item) => {
      const foundProduct = products.find((product) => product.id === item.productId);

      return total + (foundProduct ? foundProduct.price * item.quantity : 0);
    }, 0),
);

export const selectCartProducts = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products) =>
    cartItems
      .map((item) => {
        const foundProduct = products.find((product) => product.id === item.productId);

        return foundProduct ? { ...foundProduct, quantity: item.quantity } : null;
      })
      .filter((product) => product !== null),
);
