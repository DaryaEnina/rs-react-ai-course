import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadCartItems, saveCartItems } from './cartStorage';

const STORAGE_KEY = 'mini-shop-cart';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('loadCartItems', () => {
  it('returns empty array when storage is empty', () => {
    expect(loadCartItems()).toEqual([]);
  });

  it('returns saved cart items', () => {
    const items = [{ productId: 1, quantity: 2 }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

    expect(loadCartItems()).toEqual(items);
  });

  it('handles invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{invalid json');

    expect(loadCartItems()).toEqual([]);
  });

  it('rejects non-array values', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ productId: 1 }));

    expect(loadCartItems()).toEqual([]);
  });

  it('handles localStorage errors', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    expect(loadCartItems()).toEqual([]);
  });
});

describe('loadCartItems validation', () => {
  it.each([
    { value: [{ productId: 0, quantity: 1 }] },
    { value: [{ productId: -1, quantity: 1 }] },
    { value: [{ productId: 1.5, quantity: 1 }] },
    { value: [{ productId: '1', quantity: 1 }] },
    { value: [{ productId: 1, quantity: 0 }] },
    { value: [{ productId: 1, quantity: -1 }] },
    { value: [{ productId: 1, quantity: 1.5 }] },
    { value: [{ productId: 1, quantity: '2' }] },
    { value: [{ productId: 1 }] },
    { value: [null] },
    { value: ['invalid'] },
    { value: [{}] },
  ])('rejects invalid items: $value', ({ value }) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));

    expect(loadCartItems()).toEqual([]);
  });
});

describe('saveCartItems', () => {
  it('saves cart items to localStorage', () => {
    const items = [{ productId: 1, quantity: 2 }];

    saveCartItems(items);

    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(items));
  });

  it('handles localStorage errors', () => {
    const error = new Error('Storage unavailable');
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw error;
    });

    saveCartItems([{ productId: 1, quantity: 2 }]);

    expect(consoleSpy).toHaveBeenCalledWith('Failed to save cart to localStorage:', error);
  });
});
