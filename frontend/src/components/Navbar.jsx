import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, ShoppingBag, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { totalCount, setIsOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-dot" />
          Velora Market
        </Link>

        <nav className="nav-links">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Shop
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {user?.role === 'admin' ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ShieldCheck size={15} /> Dashboard
                  </span>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <User size={15} /> Dashboard
                  </span>
                )}
              </NavLink>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary">
                Sign Up
              </Link>
            </>
          )}

          <button
            type="button"
            className="btn btn-outline cart-btn"
            onClick={() => setIsOpen(true)}
            aria-label="Open shopping cart"
          >
            <ShoppingBag size={16} />
            Cart
            {totalCount > 0 && <span className="cart-badge">{totalCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
