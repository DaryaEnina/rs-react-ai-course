import { isAnyOf, type Middleware } from '@reduxjs/toolkit';
import { addToCart, removeFromCart, updateQuantity } from './cartSlice';
import { saveCartItems } from './cartStorage';
import type { RootState } from '../types';

const isCartAction = isAnyOf(addToCart, removeFromCart, updateQuantity);

export const cartPersistenceMiddleware: Middleware<object, RootState> =
  (store) => (next) => (action) => {
    const result = next(action);

    if (isCartAction(action)) {
      saveCartItems(store.getState().cart.items);
    }

    return result;
  };
