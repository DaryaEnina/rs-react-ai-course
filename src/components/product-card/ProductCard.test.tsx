import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Product } from '../../types/product';
import { cartReducer } from '../../store/cart/cartSlice';
import { productsReducer } from '../../store/products/productsSlice';
import { ProductCard } from './ProductCard';

const mockProduct: Product = {
  id: 1,
  title: 'Test Product',
  price: 19.99,
  description: 'Test description',
  category: 'electronics',
  image: 'https://example.com/image.jpg',
  rating: { rate: 4.5, count: 10 },
};

const renderProductCard = () => {
  const store = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
  });

  render(
    <Provider store={store}>
      <ProductCard product={mockProduct} />
    </Provider>,
  );

  return store;
};

describe('ProductCard rendering', () => {
  it('renders product information', () => {
    renderProductCard();

    expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument();
    expect(screen.getByText('electronics')).toBeInTheDocument();
    expect(screen.getByText('$19.99')).toBeInTheDocument();
    expect(screen.getByText('★ 4.5')).toBeInTheDocument();
    expect(screen.getByText('(10 reviews)')).toBeInTheDocument();
  });

  it('renders product image with correct source and alt text', () => {
    renderProductCard();

    expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
      'src',
      mockProduct.image,
    );
  });
});

describe('ProductCard interactions', () => {
  it('adds product to cart when button is clicked', () => {
    const store = renderProductCard();

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(store.getState().cart.items).toEqual([{ productId: mockProduct.id, quantity: 1 }]);
  });

  it('increments quantity when the same product is added again', () => {
    const store = renderProductCard();

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(store.getState().cart.items).toEqual([{ productId: mockProduct.id, quantity: 2 }]);
  });
});
