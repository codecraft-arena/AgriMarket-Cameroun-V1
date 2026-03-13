import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Leaf, LogOut, User, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Déconnexion réussie');
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Accueil' },
    { to: '/products', label: 'Produits' },
  ];

  return (
    <nav className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="container navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <Leaf size={24} />
          <span>AgriMarket</span>
          <span className="navbar-logo-sub">Cameroun</span>
        </Link>

        {/* Desktop nav links */}
        <ul className="navbar-links">
          {navLinks.map(link => (
            <li key={link.to}>
              <Link
                to={link.to}
                className={`navbar-link ${location.pathname === link.to ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right side */}
        <div className="navbar-actions">
          {user && (
            <Link to="/cart" className="navbar-cart">
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="cart-badge">{totalItems}</span>
              )}
            </Link>
          )}

          {user ? (
            <div className="user-menu-wrapper">
              <button
                className="user-menu-trigger"
                onClick={() => setUserMenuOpen(o => !o)}
              >
                <div className="user-avatar">
                  {user.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="user-name">{user.full_name?.split(' ')[0]}</span>
              </button>

              {userMenuOpen && (
                <div className="user-menu-dropdown" onClick={() => setUserMenuOpen(false)}>
                  <div className="user-menu-header">
                    <p className="font-semibold">{user.full_name}</p>
                    <p className="text-sm text-muted">{user.email}</p>
                    <span className={`badge badge-${user.role === 'seller' ? 'lime' : 'primary'}`}>
                      {user.role === 'seller' ? 'Vendeur' : user.role === 'admin' ? 'Admin' : 'Acheteur'}
                    </span>
                  </div>
                  <div className="user-menu-items">
                    {user.role === 'seller' && (
                      <Link to="/seller" className="user-menu-item">
                        <LayoutDashboard size={16} /> Tableau de bord
                      </Link>
                    )}
                    <Link to="/orders" className="user-menu-item">
                      <User size={16} /> Mes commandes
                    </Link>
                    <button onClick={handleLogout} className="user-menu-item user-menu-logout">
                      <LogOut size={16} /> Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">Connexion</Link>
              <Link to="/register" className="btn btn-primary btn-sm">S'inscrire</Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button className="mobile-menu-btn" onClick={() => setMenuOpen(o => !o)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mobile-menu" onClick={() => setMenuOpen(false)}>
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} className="mobile-menu-link">{link.label}</Link>
          ))}
          {user ? (
            <>
              {user.role === 'seller' && (
                <Link to="/seller" className="mobile-menu-link">Tableau de bord</Link>
              )}
              <Link to="/orders" className="mobile-menu-link">Mes commandes</Link>
              <Link to="/cart" className="mobile-menu-link">Panier ({totalItems})</Link>
              <button onClick={handleLogout} className="mobile-menu-link" style={{textAlign:'left',background:'none',border:'none',width:'100%'}}>
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-menu-link">Connexion</Link>
              <Link to="/register" className="mobile-menu-link">S'inscrire</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
