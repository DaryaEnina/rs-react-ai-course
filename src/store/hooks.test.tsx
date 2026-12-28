import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { store } from './store';
import { useAppDispatch, useAppSelector } from './hooks';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('Redux hooks', () => {
  it('provides access to Redux state', () => {
    const { result } = renderHook(() => useAppSelector((state) => state.cart.items), { wrapper });

    expect(result.current).toEqual(store.getState().cart.items);
  });

  it('provides Redux dispatch', () => {
    const { result } = renderHook(() => useAppDispatch(), { wrapper });

    expect(typeof result.current).toBe('function');
  });
});
