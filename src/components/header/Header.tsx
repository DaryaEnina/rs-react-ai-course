import { NavLink } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { selectCartCount } from '../../store/cart/cartSelectors';
import { useState } from 'react';
import { CartSummary } from '../cart-summary/CartSummary';
import { useTheme } from '../../context/theme/ThemeContext';
import './Header.scss';

export const Header = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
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

        <button
          className="header__theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        >
          {theme === 'light' ? '☾' : '☀'}
        </button>

        <div className="header__cart-wrapper">
          <button
            className="header__cart"
            type="button"
            onClick={() => setIsCartOpen((prev) => !prev)}
            aria-expanded={isCartOpen}
            aria-label={`Cart, ${cartCount} items`}
          >
            <span>Cart</span>
            <span className="header__cart-count">{cartCount}</span>
          </button>

          {isCartOpen && <CartSummary onClose={() => setIsCartOpen(false)} />}
        </div>
      </div>
    </header>
  );
};
