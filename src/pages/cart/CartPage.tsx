import { CartItem } from './components/cart-item/CartItem';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { removeFromCart, updateQuantity } from '../../store/cart/cartSlice';
import {
  selectCartCount,
  selectCartProducts,
  selectCartTotal,
} from '../../store/cart/cartSelectors';
import './CartPage.scss';

interface CartContentProps {
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

const CartContent = ({ onUpdateQuantity, onRemove }: CartContentProps) => {
  const cartProducts = useAppSelector(selectCartProducts);
  const total = useAppSelector(selectCartTotal);
  const productsStatus = useAppSelector((state) => state.products.status);

  if (productsStatus === 'idle' || productsStatus === 'loading') {
    return <p>Loading cart...</p>;
  }

  if (productsStatus === 'failed') {
    return <p>Failed to load products. Please try again later.</p>;
  }

  return (
    <>
      <div className="cart__items">
        {cartProducts.map((product) => (
          <CartItem
            key={product.id}
            product={product}
            onUpdateQuantity={onUpdateQuantity}
            onRemove={onRemove}
          />
        ))}
      </div>

      <div className="cart__summary">
        <span>Total:</span>
        <strong>${total.toFixed(2)}</strong>
      </div>
    </>
  );
};

export const CartPage = () => {
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector(selectCartCount);

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }));
  };

  const handleRemove = (productId: number) => {
    dispatch(removeFromCart(productId));
  };

  return (
    <section className="cart">
      <h1 className="cart__title">Shopping Cart</h1>
      {cartCount === 0 ? (
        <p className="cart__empty">Your cart is empty.</p>
      ) : (
        <CartContent onUpdateQuantity={handleUpdateQuantity} onRemove={handleRemove} />
      )}
    </section>
  );
};
