import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../../../../types/product';
import { CartItem } from './CartItem';

const mockProduct: Product & { quantity: number } = {
  id: 1,
  title: 'Test Product',
  price: 19.99,
  description: 'Test description',
  category: 'electronics',
  image: 'https://example.com/image.jpg',
  rating: { rate: 4.5, count: 10 },
  quantity: 2,
};

const renderCartItem = (product = mockProduct, onUpdateQuantity = vi.fn(), onRemove = vi.fn()) => {
  render(<CartItem product={product} onUpdateQuantity={onUpdateQuantity} onRemove={onRemove} />);
};

describe('CartItem rendering', () => {
  it('renders product information', () => {
    renderCartItem();

    expect(screen.getByRole('heading', { name: 'Test Product' })).toBeInTheDocument();
    expect(screen.getByText('$19.99')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Test Product' })).toHaveAttribute(
      'src',
      mockProduct.image,
    );
  });

  it('disables decrease button when quantity is one', () => {
    renderCartItem({ ...mockProduct, quantity: 1 });

    expect(screen.getByRole('button', { name: 'Decrease quantity' })).toBeDisabled();
  });
});

describe('CartItem interactions', () => {
  it('calls onUpdateQuantity with decreased quantity', () => {
    const onUpdateQuantity = vi.fn();
    renderCartItem(mockProduct, onUpdateQuantity);

    fireEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }));

    expect(onUpdateQuantity).toHaveBeenCalledWith(1, 1);
  });

  it('calls onUpdateQuantity with increased quantity', () => {
    const onUpdateQuantity = vi.fn();
    renderCartItem(mockProduct, onUpdateQuantity);

    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity' }));

    expect(onUpdateQuantity).toHaveBeenCalledWith(1, 3);
  });

  it('calls onRemove with product id', () => {
    const onRemove = vi.fn();
    renderCartItem(mockProduct, vi.fn(), onRemove);

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onRemove).toHaveBeenCalledWith(1);
  });
});
