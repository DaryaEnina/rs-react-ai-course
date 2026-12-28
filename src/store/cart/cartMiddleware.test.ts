import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addToCart, cartReducer, removeFromCart, updateQuantity } from './cartSlice';
import { cartPersistenceMiddleware } from './cartMiddleware';
import { saveCartItems } from './cartStorage';
import { productsReducer } from '../products/productsSlice';

vi.mock('./cartStorage', () => ({
  saveCartItems: vi.fn(),
}));

const createTestStore = () =>
  configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(cartPersistenceMiddleware),
  });

describe('cartPersistenceMiddleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('saves cart after adding a product', () => {
    const store = createTestStore();

    store.dispatch(addToCart(1));

    expect(saveCartItems).toHaveBeenCalledWith([{ productId: 1, quantity: 1 }]);
  });

  it('saves cart after removing a product', () => {
    const store = createTestStore();
    store.dispatch(addToCart(1));

    store.dispatch(removeFromCart(1));

    expect(saveCartItems).toHaveBeenLastCalledWith([]);
  });

  it('saves cart after updating quantity', () => {
    const store = createTestStore();
    store.dispatch(addToCart(1));

    store.dispatch(updateQuantity({ productId: 1, quantity: 3 }));

    expect(saveCartItems).toHaveBeenLastCalledWith([{ productId: 1, quantity: 3 }]);
  });

  it('does not save cart after an unrelated action', () => {
    const store = createTestStore();

    store.dispatch({ type: 'test/unrelated' });

    expect(saveCartItems).not.toHaveBeenCalled();
  });
});
