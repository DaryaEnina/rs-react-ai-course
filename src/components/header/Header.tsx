import { NavLink } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { selectCartCount } from '../../store/cart/cartSelectors';
import './Header.scss';

export const Header = () => {
  const cartCount = useAppSelector(selectCartCount);

  return (
    <header className="header">
      <div className="header__container">
        <NavLink to="/" className="header__logo">
          MiniShop<span>.</span>
        </NavLink>

        <nav className="header__nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `header__link ${isActive ? 'header__link--active' : ''}`}
          >
            Catalog
          </NavLink>
        </nav>

        <NavLink to="/cart" className="header__cart">
          <span>Cart</span>
          <span className="header__cart-count">{cartCount}</span>
        </NavLink>
      </div>
    </header>
  );
};
