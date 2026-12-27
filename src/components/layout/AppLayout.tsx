import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../header/Header';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchProducts } from '../../store/products/productsThunks';
import './AppLayout.scss';

export const AppLayout = () => {
  const dispatch = useAppDispatch();
  const productsStatus = useAppSelector((state) => state.products.status);

  useEffect(() => {
    if (productsStatus === 'idle') {
      dispatch(fetchProducts());
    }
  }, [dispatch, productsStatus]);

  return (
    <div className="app-layout">
      <Header />
      <main className="app-layout__main">
        <Outlet />
      </main>
    </div>
  );
};
