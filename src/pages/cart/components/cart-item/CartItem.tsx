import type { Product } from '../../../../types/product';
import './CartItem.scss';

interface CartItemProps {
  product: Product & { quantity: number };
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

export const CartItem = ({ product, onUpdateQuantity, onRemove }: CartItemProps) => {
  const { id, title, image, price, quantity } = product;

  return (
    <article className="cart-item">
      <img className="cart-item__image" src={image} alt={title} />

      <div className="cart-item__info">
        <h2 className="cart-item__title">{title}</h2>
        <p className="cart-item__price">${price.toFixed(2)}</p>

        <div className="cart-item__quantity">
          <button
            type="button"
            onClick={() => onUpdateQuantity(id, quantity - 1)}
            disabled={quantity === 1}
            aria-label="Decrease quantity"
          >
            −
          </button>

          <span>{quantity}</span>

          <button
            type="button"
            onClick={() => onUpdateQuantity(id, quantity + 1)}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      <button className="cart-item__remove" type="button" onClick={() => onRemove(id)}>
        Remove
      </button>
    </article>
  );
};
