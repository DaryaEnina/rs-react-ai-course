import { useAppSelector } from '../../store/hooks';
import {
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from '../../store/products/productsSelectors';
import { ProductCard } from '../../components/product-card/ProductCard';
import './CatalogPage.scss';

export const CatalogPage = () => {
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  if (status === 'loading' || status === 'idle') {
    return <p>Loading products...</p>;
  }

  if (status === 'failed') {
    return <p>{error}</p>;
  }

  return (
    <section className="catalog">
      <h1 className="catalog__title">Discover our products</h1>
      <p className="catalog__description">Find something special for yourself.</p>

      <div className="catalog__grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};
