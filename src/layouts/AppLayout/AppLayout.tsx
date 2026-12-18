import { Link, Outlet } from 'react-router-dom';
import './AppLayout.scss';

const AppLayout = () => {
  return (
    <>
      <header className="app-header">
        <h1>Character Catalog</h1>

        <nav>
          <Link to="/characters">Characters</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>

      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
};

export default AppLayout;
