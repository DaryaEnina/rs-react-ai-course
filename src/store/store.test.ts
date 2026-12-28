import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from './cart/cartSlice';
vi.mock('./cart/cartStorage', () => ({
  loadCartItems: vi.fn(),
  saveCartItems: vi.fn(),
}));

const createTestStore = async (items: CartItem[] = []) => {
  const storage = await import('./cart/cartStorage');
  vi.mocked(storage.loadCartItems).mockReturnValue(items);

  const { store } = await import('./store');
  return store;
};

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

describe('Redux store', () => {
  it('initializes cart from localStorage', async () => {
    const items = [{ productId: 1, quantity: 2 }];
    const store = await createTestStore(items);

    expect(store.getState().cart.items).toEqual(items);
  });

  it('contains products and cart reducers', async () => {
    const store = await createTestStore();

    expect(store.getState()).toHaveProperty('products');
    expect(store.getState()).toHaveProperty('cart');
  });

  it('updates cart through dispatched actions', async () => {
    const store = await createTestStore();
    const { addToCart } = await import('./cart/cartSlice');

    store.dispatch(addToCart(1));

    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 1 }]);
  });
});
