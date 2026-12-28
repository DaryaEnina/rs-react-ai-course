import { Link } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import {
  selectCartCount,
  selectCartProducts,
  selectCartTotal,
} from '../../store/cart/cartSelectors';
import './CartSummary.scss';

interface CartSummaryProps {
  onClose: () => void;
}

export const CartSummary = ({ onClose }: CartSummaryProps) => {
  const items = useAppSelector(selectCartProducts);
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);
  const status = useAppSelector((state) => state.products.status);

  const isLoading = status === 'idle' || status === 'loading';

  return (
    <div className="cart-summary">
      <h2 className="cart-summary__title">Your cart</h2>

      {isLoading ? (
        <p>Loading cart...</p>
      ) : status === 'failed' ? (
        <p>Failed to load cart items.</p>
      ) : items.length === 0 ? (
        <p className="cart-summary__empty">Your cart is empty</p>
      ) : (
        <ul className="cart-summary__list">
          {items.map((item) => (
            <li className="cart-summary__item" key={item.id}>
              <span>{item.title}</span>
              <span>
                {item.quantity} × ${item.price.toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="cart-summary__footer">
        <span>{count} items</span>
        <strong>${total.toFixed(2)}</strong>
      </div>

      <Link className="cart-summary__link" to="/cart" onClick={onClose}>
        View cart
      </Link>
    </div>
  );
};
