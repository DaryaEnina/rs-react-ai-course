import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../types/product';
import { cartReducer } from '../../store/cart/cartSlice';
import { productsReducer } from '../../store/products/productsSlice';
import { CartSummary } from './CartSummary';

const mockProduct: Product = {
  id: 1,
  title: 'Test Product',
  price: 19.99,
  description: 'Test description',
  category: 'electronics',
  image: 'https://example.com/image.jpg',
  rating: { rate: 4.5, count: 10 },
};

const renderCartSummary = (
  status: 'idle' | 'loading' | 'succeeded' | 'failed',
  cartItems: { productId: number; quantity: number }[] = [],
  onClose = vi.fn(),
) => {
  const store = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      products: { items: [mockProduct], status, error: null },
      cart: { items: cartItems },
    },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <CartSummary onClose={onClose} />
      </MemoryRouter>
    </Provider>,
  );
};

describe('CartSummary rendering', () => {
  it('renders title and loading message', () => {
    renderCartSummary('loading');

    expect(screen.getByRole('heading', { name: 'Your cart' })).toBeInTheDocument();
    expect(screen.getByText('Loading cart...')).toBeInTheDocument();
  });

  it('renders error message when products failed to load', () => {
    renderCartSummary('failed', [{ productId: 1, quantity: 1 }]);

    expect(screen.getByText('Failed to load cart items.')).toBeInTheDocument();
  });

  it('renders empty message when cart has no items', () => {
    renderCartSummary('succeeded');

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('renders cart items and totals', () => {
    renderCartSummary('succeeded', [{ productId: 1, quantity: 2 }]);

    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('2 × $19.99')).toBeInTheDocument();
    expect(screen.getByText('2 items')).toBeInTheDocument();
    expect(screen.getByText('$39.98')).toBeInTheDocument();
  });
});

describe('CartSummary navigation', () => {
  it('renders link to cart page', () => {
    renderCartSummary('succeeded');

    expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute('href', '/cart');
  });

  it('calls onClose when cart link is clicked', () => {
    const onClose = vi.fn();
    renderCartSummary('succeeded', [], onClose);

    fireEvent.click(screen.getByRole('link', { name: 'View cart' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
