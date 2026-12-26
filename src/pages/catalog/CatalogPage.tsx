import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchProducts } from '../../store/products/productsThunks';
import {
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from '../../store/products/productsSelectors';
import { ProductCard } from '../../components/product-card/ProductCard';
import './CatalogPage.scss';

export const CatalogPage = () => {
  const dispatch = useAppDispatch();

  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  if (status === 'loading') {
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
