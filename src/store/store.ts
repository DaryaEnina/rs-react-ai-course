import { configureStore } from '@reduxjs/toolkit';
import { productsReducer } from './products/productsSlice';
import { cartReducer } from './cart/cartSlice';
import { loadCartItems } from './cart/cartStorage';
import { cartPersistenceMiddleware } from './cart/cartMiddleware';
export type { RootState } from './types';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
  },
  preloadedState: {
    cart: {
      items: loadCartItems(),
    },
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(cartPersistenceMiddleware),
});

export type AppDispatch = typeof store.dispatch;
