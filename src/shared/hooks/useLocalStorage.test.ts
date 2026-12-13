import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const isString = (value: unknown): value is string => typeof value === 'string';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('useLocalStorage reading', () => {
  it('returns initialValue when storage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    expect(result.current.readStoredValue()).toBe('default');
  });

  it('reads and parses stored value', () => {
    localStorage.setItem('test-key', JSON.stringify('saved'));

    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    expect(result.current.readStoredValue()).toBe('saved');
  });

  it('returns initialValue when JSON is invalid', () => {
    localStorage.setItem('test-key', '{invalid json');

    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    expect(result.current.readStoredValue()).toBe('default');
  });
});

describe('useLocalStorage validation', () => {
  it('returns initialValue when runtime validation fails', () => {
    localStorage.setItem('test-key', JSON.stringify(123));

    const { result } = renderHook(() => useLocalStorage('test-key', 'default', isString));

    expect(result.current.readStoredValue()).toBe('default');
  });

  it('accepts stored value when runtime validation succeeds', () => {
    localStorage.setItem('test-key', JSON.stringify('saved'));

    const { result } = renderHook(() => useLocalStorage('test-key', 'default', isString));

    expect(result.current.readStoredValue()).toBe('saved');
  });
});

describe('useLocalStorage writing', () => {
  it('writes value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    result.current.writeStoredValue('saved');

    expect(localStorage.getItem('test-key')).toBe(JSON.stringify('saved'));
  });

  it('does not throw when localStorage.setItem fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));

    expect(() => {
      result.current.writeStoredValue('saved');
    }).not.toThrow();
  });

  it('does not throw when value cannot be serialized', () => {
    const circular: { self?: unknown } = {};
    circular.self = circular;

    const { result } = renderHook(() => useLocalStorage('test-key', circular));

    expect(() => {
      result.current.writeStoredValue(circular);
    }).not.toThrow();
  });
});
