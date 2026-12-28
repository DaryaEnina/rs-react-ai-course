import { useAppDispatch } from '../../store/hooks';
import { addToCart } from '../../store/cart/cartSlice';
import type { Product } from '../../types/product';
import './ProductCard.scss';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const dispatch = useAppDispatch();

  const handleAddToCart = () => {
    dispatch(addToCart(product.id));
  };

  return (
    <article className="product-card">
      <div className="product-card__image-wrapper">
        <img className="product-card__image" src={product.image} alt={product.title} />
      </div>

      <div className="product-card__content">
        <span className="product-card__category">{product.category}</span>

        <h2 className="product-card__title">{product.title}</h2>

        <div className="product-card__rating">
          <span>★ {product.rating.rate}</span>
          <span>({product.rating.count} reviews)</span>
        </div>

        <div className="product-card__footer">
          <span className="product-card__price">${product.price.toFixed(2)}</span>

          <button className="product-card__button" type="button" onClick={handleAddToCart}>
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
};
