import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from './context/theme/ThemeContext';
import { store } from './store/store';
import type { Product } from './types/product';
import { App } from './App';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Test Product',
    price: 25,
    description: 'Test description',
    category: 'electronics',
    image: 'https://example.com/product.jpg',
    rating: { rate: 4.5, count: 10 },
  },
];

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    }),
  );

  store.dispatch({ type: 'products/reset' });
});

describe('App', () => {
  it('renders the catalog page at the root route', async () => {
    render(
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>,
    );

    expect(
      await screen.findByRole('heading', {
        name: /discover our products/iu,
      }),
    ).toBeInTheDocument();
  });

  it('renders the shopping cart page', async () => {
    window.history.pushState({}, '', '/cart');

    render(
      <Provider store={store}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>,
    );

    expect(
      await screen.findByRole('heading', {
        name: /shopping cart/iu,
      }),
    ).toBeInTheDocument();
  });
});
