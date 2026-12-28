import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../../context/theme/ThemeContext';
import { cartReducer } from '../../store/cart/cartSlice';
import { productsReducer } from '../../store/products/productsSlice';
import { Header } from './Header';

vi.mock('../cart-summary/CartSummary', () => ({
  CartSummary: ({ onClose }: { onClose: () => void }) => (
    <div>
      <p>Mock cart summary</p>
      <button onClick={onClose}>Close summary</button>
    </div>
  ),
}));

const renderHeader = (cartItems: { productId: number; quantity: number }[] = []) => {
  const store = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      products: { items: [], status: 'succeeded' as const, error: null },
      cart: { items: cartItems },
    },
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      </MemoryRouter>
    </Provider>,
  );
};

describe('Header navigation', () => {
  it('renders logo and catalog link', () => {
    renderHeader();

    expect(screen.getByRole('link', { name: 'MiniShop.' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Catalog' })).toHaveAttribute('href', '/');
  });
});

describe('Header theme toggle', () => {
  it('switches from light to dark theme', () => {
    renderHeader();

    expect(screen.getByLabelText('Switch to dark theme')).toBeInTheDocument();
    expect(document.querySelector('[data-theme="light"]')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Switch to dark theme'));

    expect(screen.getByLabelText('Switch to light theme')).toBeInTheDocument();
    expect(document.querySelector('[data-theme="dark"]')).toBeInTheDocument();
  });
});

describe('Header cart', () => {
  it('displays the cart item count', () => {
    renderHeader([{ productId: 1, quantity: 2 }]);

    expect(screen.getByRole('button', { name: 'Cart, 2 items' })).toBeInTheDocument();
  });

  it('opens cart summary when cart button is clicked', () => {
    renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'Cart, 0 items' }));

    expect(screen.getByText('Mock cart summary')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cart, 0 items' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('closes cart summary when close callback is called', () => {
    renderHeader();

    fireEvent.click(screen.getByRole('button', { name: 'Cart, 0 items' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close summary' }));

    expect(screen.queryByText('Mock cart summary')).not.toBeInTheDocument();
  });
});
