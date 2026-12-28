import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CatalogPage } from './CatalogPage';
import { productsReducer } from '../../store/products/productsSlice';
import { cartReducer } from '../../store/cart/cartSlice';
import type { Product } from '../../types/product';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Test Product',
    price: 99.99,
    description: 'Test description',
    category: 'electronics',
    image: 'https://example.com/image.jpg',
    rating: { rate: 4.5, count: 10 },
  },
];

const renderCatalogPage = (
  status: 'idle' | 'loading' | 'succeeded' | 'failed',
  items: Product[] = [],
  error: string | null = null,
) => {
  const store = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      products: { items, status, error },
      cart: { items: [] },
    },
  });

  return render(
    <Provider store={store}>
      <CatalogPage />
    </Provider>,
  );
};

describe('CatalogPage', () => {
  it('shows loading message when status is idle', () => {
    renderCatalogPage('idle');

    expect(screen.getByText('Loading products...')).toBeInTheDocument();
  });

  it('shows loading message when status is loading', () => {
    renderCatalogPage('loading');

    expect(screen.getByText('Loading products...')).toBeInTheDocument();
  });

  it('shows error message when status is failed', () => {
    renderCatalogPage('failed', [], 'Failed to load products');

    expect(screen.getByText('Failed to load products')).toBeInTheDocument();
  });

  it('renders catalog and products when loading succeeds', () => {
    renderCatalogPage('succeeded', mockProducts);

    expect(screen.getByRole('heading', { name: 'Discover our products' })).toBeInTheDocument();

    expect(screen.getByText('Find something special for yourself.')).toBeInTheDocument();

    expect(screen.getByText('Test Product')).toBeInTheDocument();
  });

  it('renders empty catalog when there are no products', () => {
    renderCatalogPage('succeeded');

    expect(screen.getByRole('heading', { name: 'Discover our products' })).toBeInTheDocument();

    expect(screen.queryByText('Loading products...')).not.toBeInTheDocument();
  });
});
