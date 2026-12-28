import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import type { Product } from '../../types/product';
import { productsReducer } from './productsSlice';
import { fetchProducts } from './productsThunks';

const products: Product[] = [
  {
    id: 1,
    title: 'Product One',
    price: 10,
    description: 'Description',
    category: 'electronics',
    image: 'image.jpg',
    rating: { rate: 4.5, count: 10 },
  },
];

const createTestStore = () => configureStore({ reducer: { products: productsReducer } });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchProducts', () => {
  it('returns products when request succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(products),
      }),
    );
    const store = createTestStore();

    const result = await store.dispatch(fetchProducts()).unwrap();

    expect(result).toEqual(products);
    expect(store.getState().products.status).toBe('succeeded');
  });

  it('rejects when response is not ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }),
    );
    const store = createTestStore();

    await expect(store.dispatch(fetchProducts()).unwrap()).rejects.toThrow(
      'Failed to fetch products: 500',
    );

    expect(store.getState().products.status).toBe('failed');
  });

  it('handles network errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    const store = createTestStore();

    await expect(store.dispatch(fetchProducts()).unwrap()).rejects.toThrow('Network error');

    expect(store.getState().products.error).toBe('Network error');
  });
});
