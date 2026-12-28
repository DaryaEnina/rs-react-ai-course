import { describe, expect, it } from 'vitest';
import type { Product } from '../../types/product';
import { fetchProducts } from './productsThunks';
import { productsReducer } from './productsSlice';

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

describe('productsReducer', () => {
  it('returns initial state', () => {
    expect(productsReducer(undefined, { type: 'unknown' })).toEqual({
      items: [],
      status: 'idle',
      error: null,
    });
  });

  it('handles pending action', () => {
    const action = fetchProducts.pending('request-id');
    const result = productsReducer(undefined, action);

    expect(result.status).toBe('loading');
    expect(result.error).toBeNull();
  });

  it('handles fulfilled action', () => {
    const action = fetchProducts.fulfilled(products, 'request-id');
    const result = productsReducer(undefined, action);

    expect(result.status).toBe('succeeded');
    expect(result.items).toEqual(products);
  });

  it('handles rejected action with error message', () => {
    const action = fetchProducts.rejected(new Error('API error'), 'request-id');
    const result = productsReducer(undefined, action);

    expect(result.status).toBe('failed');
    expect(result.error).toBe('API error');
  });

  it('uses fallback message when error message is missing', () => {
    const action = {
      type: fetchProducts.rejected.type,
      error: { name: 'Error' },
    };

    const result = productsReducer(undefined, action);

    expect(result.status).toBe('failed');
    expect(result.error).toBe('Failed to load products');
  });
});
