import { describe, expect, it } from 'vitest';
import type { RootState } from '../types';
import type { Product } from '../../types/product';
import {
  selectCartCount,
  selectCartItems,
  selectCartProducts,
  selectCartTotal,
} from './cartSelectors';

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
  {
    id: 2,
    title: 'Product Two',
    price: 20,
    description: 'Description',
    category: 'electronics',
    image: 'image.jpg',
    rating: { rate: 4, count: 5 },
  },
];

const state: RootState = {
  products: { items: products, status: 'succeeded', error: null },
  cart: {
    items: [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ],
  },
};

describe('selectCartItems', () => {
  it('returns cart items', () => {
    expect(selectCartItems(state)).toEqual(state.cart.items);
  });
});

describe('selectCartCount', () => {
  it('calculates total quantity of products', () => {
    expect(selectCartCount(state)).toBe(3);
  });

  it('returns zero for empty cart', () => {
    const emptyState = { ...state, cart: { items: [] } };

    expect(selectCartCount(emptyState)).toBe(0);
  });
});

describe('selectCartTotal', () => {
  it('calculates total price of cart products', () => {
    expect(selectCartTotal(state)).toBe(40);
  });

  it('ignores products missing from catalog', () => {
    const stateWithMissingProduct: RootState = {
      ...state,
      cart: { items: [{ productId: 99, quantity: 2 }] },
    };

    expect(selectCartTotal(stateWithMissingProduct)).toBe(0);
  });
});

describe('selectCartProducts', () => {
  it('returns products with their cart quantities', () => {
    const result = selectCartProducts(state);

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      id: 1,
      title: 'Product One',
      quantity: 2,
    });
  });

  it('excludes products missing from catalog', () => {
    const stateWithMissingProduct: RootState = {
      ...state,
      cart: { items: [{ productId: 99, quantity: 1 }] },
    };

    expect(selectCartProducts(stateWithMissingProduct)).toEqual([]);
  });
});
