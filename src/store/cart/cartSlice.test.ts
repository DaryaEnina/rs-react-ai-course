import { describe, expect, it } from 'vitest';
import { addToCart, cartReducer, removeFromCart, updateQuantity } from './cartSlice';

const initialState = { items: [] };

describe('addToCart', () => {
  it('adds a new product', () => {
    const result = cartReducer(initialState, addToCart(1));

    expect(result.items).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('increments quantity of an existing product', () => {
    const state = { items: [{ productId: 1, quantity: 2 }] };
    const result = cartReducer(state, addToCart(1));

    expect(result.items).toEqual([{ productId: 1, quantity: 3 }]);
  });

  it('adds different products separately', () => {
    const state = { items: [{ productId: 1, quantity: 1 }] };
    const result = cartReducer(state, addToCart(2));

    expect(result.items).toEqual([
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 },
    ]);
  });
});

describe('removeFromCart', () => {
  it('removes the specified product', () => {
    const state = {
      items: [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
      ],
    };
    const result = cartReducer(state, removeFromCart(1));

    expect(result.items).toEqual([{ productId: 2, quantity: 1 }]);
  });
});

describe('updateQuantity', () => {
  it('updates the quantity of an existing product', () => {
    const state = { items: [{ productId: 1, quantity: 2 }] };
    const result = cartReducer(state, updateQuantity({ productId: 1, quantity: 5 }));

    expect(result.items[0].quantity).toBe(5);
  });

  it('does not update quantity to zero', () => {
    const state = { items: [{ productId: 1, quantity: 2 }] };
    const result = cartReducer(state, updateQuantity({ productId: 1, quantity: 0 }));

    expect(result.items[0].quantity).toBe(2);
  });
});
