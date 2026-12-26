import { CartItem } from './components/cart-item/CartItem';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { removeFromCart, updateQuantity } from '../../store/cart/cartSlice';
import { selectCartProducts, selectCartTotal } from '../../store/cart/cartSelectors';
import './CartPage.scss';

export const CartPage = () => {
  const dispatch = useAppDispatch();
  const cartProducts = useAppSelector(selectCartProducts);
  const total = useAppSelector(selectCartTotal);

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    dispatch(updateQuantity({ productId, quantity }));
  };

  const handleRemove = (productId: number) => {
    dispatch(removeFromCart(productId));
  };

  if (cartProducts.length === 0) {
    return (
      <section className="cart">
        <h1 className="cart__title">Shopping Cart</h1>
        <p className="cart__empty">Your cart is empty.</p>
      </section>
    );
  }

  return (
    <section className="cart">
      <h1 className="cart__title">Shopping Cart</h1>

      <div className="cart__items">
        {cartProducts.map((product) => (
          <CartItem
            key={product.id}
            product={product}
            onUpdateQuantity={handleUpdateQuantity}
            onRemove={handleRemove}
          />
        ))}
      </div>

      <div className="cart__summary">
        <span>Total:</span>
        <strong>${total.toFixed(2)}</strong>
      </div>
    </section>
  );
};
