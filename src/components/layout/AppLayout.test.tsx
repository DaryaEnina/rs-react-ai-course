import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cartReducer } from '../../store/cart/cartSlice';
import { productsReducer } from '../../store/products/productsSlice';
import { AppLayout } from './AppLayout';

vi.mock('../header/Header', () => ({
  Header: () => <header>Mock Header</header>,
}));

const renderAppLayout = (status: 'idle' | 'loading' | 'succeeded' | 'failed') => {
  const store = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      products: { items: [], status, error: null },
      cart: { items: [] },
    },
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<p>Catalog content</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

  return store;
};

describe('AppLayout rendering', () => {
  it('renders Header and nested route content', () => {
    renderAppLayout('succeeded');

    expect(screen.getByText('Mock Header')).toBeInTheDocument();
    expect(screen.getByText('Catalog content')).toBeInTheDocument();
  });
});

describe('AppLayout product fetching', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve([]),
      }),
    );
  });

  it('fetches products when status is idle', async () => {
    const store = renderAppLayout('idle');

    await waitFor(() => {
      expect(store.getState().products.status).toBe('succeeded');
    });

    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(['loading', 'succeeded', 'failed'] as const)(
    'does not fetch products when status is %s',
    (status) => {
      renderAppLayout(status);

      expect(fetch).not.toHaveBeenCalled();
    },
  );
});
