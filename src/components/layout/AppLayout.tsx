import { Outlet } from 'react-router-dom';
import { Header } from '../header/Header';
import './AppLayout.scss';

export const AppLayout = () => {
  return (
    <div className="app-layout">
      <Header />
      <main className="app-layout__main">
        <Outlet />
      </main>
    </div>
  );
};
