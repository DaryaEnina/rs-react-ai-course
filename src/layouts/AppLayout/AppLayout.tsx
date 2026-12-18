import { NavLink, Outlet } from 'react-router-dom';
import './AppLayout.scss';

const AppLayout = () => {
  return (
    <>
      <header className="app-header">
        <h1>Character Catalog</h1>

        <nav className="app-nav">
          <NavLink to="/characters">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
};

export default AppLayout;
