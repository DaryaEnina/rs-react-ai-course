import { describe, expect, it } from 'vitest';
import type { RootState } from '../store';
import type { Product } from '../../types/product';
import { selectProducts, selectProductsError, selectProductsStatus } from './productsSelectors';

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

const state: RootState = {
  products: { items: products, status: 'failed', error: 'API error' },
  cart: { items: [] },
};

describe('products selectors', () => {
  it('selects products', () => {
    expect(selectProducts(state)).toEqual(products);
  });

  it('selects products status', () => {
    expect(selectProductsStatus(state)).toBe('failed');
  });

  it('selects products error', () => {
    expect(selectProductsError(state)).toBe('API error');
  });

  it('returns null when there is no error', () => {
    const nextState: RootState = {
      ...state,
      products: { ...state.products, error: null },
    };

    expect(selectProductsError(nextState)).toBeNull();
  });
});
