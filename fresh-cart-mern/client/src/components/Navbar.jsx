import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">🥬</span> Fresh Cart
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end>Shop</NavLink>
          {user && <NavLink to="/orders">My Orders</NavLink>}
          {user?.role === 'vendor' && (
            <NavLink to="/vendor">Vendor Dashboard</NavLink>
          )}
          <NavLink to="/cart" className="cart-link">
            Cart {count > 0 && <span className="pill">{count}</span>}
          </NavLink>
        </nav>

        <div className="nav-auth">
          {user ? (
            <>
              <span className="who">
                {user.role === 'vendor'
                  ? user.vendorName || user.name
                  : user.name}
                <em>{user.role}</em>
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">Login</Link>
              <Link className="btn btn-primary" to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
