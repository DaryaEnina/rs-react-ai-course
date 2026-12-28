import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../types/product';
import { cartReducer } from '../../store/cart/cartSlice';
import { productsReducer } from '../../store/products/productsSlice';
import { CartPage } from './CartPage';

vi.mock('./components/cart-item/CartItem', () => ({
  CartItem: ({
    product,
    onUpdateQuantity,
    onRemove,
  }: {
    product: Product & { quantity: number };
    onUpdateQuantity: (productId: number, quantity: number) => void;
    onRemove: (productId: number) => void;
  }) => (
    <div>
      <span>{product.title}</span>
      <span>Quantity: {product.quantity}</span>
      <button onClick={() => onUpdateQuantity(product.id, product.quantity + 1)}>
        Increase quantity
      </button>
      <button onClick={() => onRemove(product.id)}>Remove product</button>
    </div>
  ),
}));

const mockProduct: Product = {
  id: 1,
  title: 'Test Product',
  price: 19.99,
  description: 'Test description',
  category: 'electronics',
  image: 'https://example.com/image.jpg',
  rating: { rate: 4.5, count: 10 },
};

const renderCartPage = (
  status: 'idle' | 'loading' | 'succeeded' | 'failed',
  cartItems: { productId: number; quantity: number }[] = [],
) => {
  const store = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      products: {
        items: [mockProduct],
        status,
        error: null,
      },
      cart: { items: cartItems },
    },
  });

  render(
    <Provider store={store}>
      <CartPage />
    </Provider>,
  );

  return store;
};

describe('CartPage', () => {
  it('renders empty message when cart has no items', () => {
    renderCartPage('succeeded');

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });

  it('shows loading message while products are loading', () => {
    renderCartPage('loading', [{ productId: 1, quantity: 1 }]);

    expect(screen.getByText('Loading cart...')).toBeInTheDocument();
  });

  it('shows error message when products failed to load', () => {
    renderCartPage('failed', [{ productId: 1, quantity: 1 }]);

    expect(
      screen.getByText('Failed to load products. Please try again later.'),
    ).toBeInTheDocument();
  });

  it('renders cart items and total after successful loading', () => {
    renderCartPage('succeeded', [{ productId: 1, quantity: 2 }]);

    expect(screen.getByRole('heading', { name: 'Shopping Cart' })).toBeInTheDocument();
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('$39.98')).toBeInTheDocument();
  });

  it('updates item quantity', () => {
    renderCartPage('succeeded', [{ productId: 1, quantity: 1 }]);

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));

    expect(screen.getByText('Quantity: 2')).toBeInTheDocument();
    expect(screen.getByText('$39.98')).toBeInTheDocument();
  });

  it('removes item from cart', () => {
    renderCartPage('succeeded', [{ productId: 1, quantity: 1 }]);

    fireEvent.click(screen.getByRole('button', { name: 'Remove product' }));

    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });
});
