import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const styles = {
  nav: {
    background: '#0e0f0e',
    borderBottom: '1px solid #2a2f2a',
    padding: '0 2rem',
    height: '65px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: '1.4rem',
    color: '#a8e063',
    letterSpacing: '-0.5px',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  link: {
    color: '#7a8a7a',
    fontSize: '0.9rem',
    fontWeight: 500,
    transition: 'color 0.2s',
    textDecoration: 'none',
  },
  cartBtn: {
    background: '#a8e063',
    color: '#0e0f0e',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 16px',
    fontWeight: 700,
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
  },
  logoutBtn: {
    background: 'transparent',
    color: '#e05252',
    border: '1px solid #e05252',
    borderRadius: '8px',
    padding: '7px 14px',
    fontSize: '0.85rem',
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
  },
  badge: {
    background: '#0e0f0e',
    color: '#a8e063',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.7rem',
    fontWeight: 700,
  },
  profileBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '8px',
    padding: '6px 12px',
    cursor: 'pointer',
    textDecoration: 'none',
    color: '#f0f2ee',
    fontSize: '0.85rem',
    fontWeight: 600,
    fontFamily: 'DM Sans, sans-serif',
  },
  profileAvatar: {
    width: '26px',
    height: '26px',
    borderRadius: '6px',
    background: '#a8e06325',
    border: '1px solid #a8e06340',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    fontSize: '0.7rem',
    color: '#a8e063',
    flexShrink: 0,
  },
};

const initials = (n) => n ? n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?';

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCart = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const count = cart.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
      setUser(JSON.parse(localStorage.getItem('user') || 'null'));
    };
    updateCart();
    window.addEventListener('storage', updateCart);
    return () => window.removeEventListener('storage', updateCart);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('cart');
    setUser(null);
    setCartCount(0);
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>🥗 Bienvennue a Dar el Haj </Link>

      <div style={styles.links}>
        <Link to="/" style={styles.link}>Accueil</Link>

        {user ? (
          <>
            {user.role === 'client' && (
              <>
                <Link to="/orders" style={styles.link}>Mes commandes</Link>
                <Link to="/cart">
                  <button style={styles.cartBtn}>
                    🛒 Panier
                    {cartCount > 0 && <span style={styles.badge}>{cartCount}</span>}
                  </button>
                </Link>
              </>
            )}

            {user.role === 'admin' && (
              <>
                <Link to="/admin" style={styles.link}>Dashboard</Link>
                <Link to="/admin/products" style={styles.link}>Produits</Link>
                <Link to="/admin/orders" style={styles.link}>Commandes</Link>
                <Link to="/admin/employees" style={styles.link}>Employés</Link>
                <Link to="/admin/attendance" style={styles.link}>Présences</Link>
                <Link to="/admin/salary" style={styles.link}>Salaires</Link>
              </>
            )}

            {user.role === 'employee' && (
              <>
                <Link to="/checkin" style={styles.link}>Pointage</Link>
                <Link to="/my-attendance" style={styles.link}>Mes présences</Link>
              </>
            )}

            {/* Bouton profil — visible pour client et admin seulement */}
            {(user.role === 'client' || user.role === 'admin') && (
              <Link to="/profile" style={styles.profileBtn}>
                <div style={styles.profileAvatar}>{initials(user.full_name)}</div>
                {user.full_name}
              </Link>
            )}

            <button style={styles.logoutBtn} onClick={handleLogout}>
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Connexion</Link>
            <Link to="/register">
              <button style={styles.cartBtn}>S'inscrire</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}