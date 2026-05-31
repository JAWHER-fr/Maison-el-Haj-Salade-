import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';

const styles = {
  page: {
    minHeight: '100vh', background: '#0e0f0e',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem',
  },
  card: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '420px',
  },
  title: {
    fontFamily: 'Syne, sans-serif', fontSize: '2rem',
    fontWeight: 800, color: '#f0f2ee', marginBottom: '0.5rem',
  },
  subtitle: { color: '#7a8a7a', fontSize: '0.9rem', marginBottom: '2rem' },
  label: {
    display: 'block', color: '#7a8a7a', fontSize: '0.85rem',
    marginBottom: '6px', fontWeight: 500,
  },
  input: {
    width: '100%', background: '#0e0f0e', border: '1px solid #2a2f2a',
    borderRadius: '10px', padding: '12px 16px', color: '#f0f2ee',
    fontSize: '0.95rem', marginBottom: '1.2rem', outline: 'none',
    transition: 'border 0.2s', boxSizing: 'border-box',
  },
  btn: {
    width: '100%', background: '#a8e063', color: '#0e0f0e',
    border: 'none', borderRadius: '10px', padding: '13px',
    fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
    fontFamily: 'Syne, sans-serif', marginBottom: '1rem',
  },
  footer: { textAlign: 'center', color: '#7a8a7a', fontSize: '0.85rem' },
  link: { color: '#a8e063', fontWeight: 600 },
  tabs: { display: 'flex', gap: '0.5rem', marginBottom: '2rem' },
  tab: (active) => ({
    flex: 1, padding: '10px', borderRadius: '8px', border: 'none',
    background: active ? '#a8e063' : '#2a2f2a',
    color: active ? '#0e0f0e' : '#7a8a7a',
    fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
    fontSize: '0.9rem', transition: 'all 0.2s',
  }),
  forgotLink: {
    display: 'block', textAlign: 'right', color: '#7a8a7a',
    fontSize: '0.82rem', marginTop: '-0.8rem', marginBottom: '1.2rem',
    cursor: 'pointer',
  },
};

export default function Login() {
  const navigate  = useNavigate();
  const [role, setRole]         = useState('client');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = role === 'admin' ? '/auth/admin/login' : '/auth/login';
      const res  = await API.post(endpoint, { email, password });
      const user = res.data.user;

      localStorage.setItem('user', JSON.stringify({ ...user, role }));
      window.dispatchEvent(new Event('storage'));
      toast.success(`Bienvenue ${user.full_name} ! 👋`);

      if (role === 'admin') navigate('/admin');
      else navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur de connexion');
    } finally { setLoading(false); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Connexion 👋</h1>
        <p style={styles.subtitle}>Bienvenue sur Salade Express</p>

        {/* Tabs — Client / Admin seulement */}
        <div style={styles.tabs}>
          {['client', 'admin'].map(r => (
            <button key={r} style={styles.tab(role === r)} onClick={() => setRole(r)}>
              {r === 'client' ? '👤 Client' : '👑 Admin'}
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin}>
          <label style={styles.label}>Email</label>
          <input
            style={styles.input} type="email" placeholder="votre@email.com"
            value={email} onChange={e => setEmail(e.target.value)} required
            onFocus={e => (e.target.style.borderColor = '#a8e063')}
            onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
          />

          <label style={styles.label}>Mot de passe</label>
          <input
            style={styles.input} type="password" placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)} required
            onFocus={e => (e.target.style.borderColor = '#a8e063')}
            onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
          />

          {/* Lien mot de passe oublié — visible uniquement pour les clients */}
          {role === 'client' && (
            <Link to="/forgot-password" style={styles.forgotLink}>
              Mot de passe oublié ?
            </Link>
          )}

          <button style={{ ...styles.btn, opacity: loading ? 0.6 : 1 }} type="submit" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter →'}
          </button>
        </form>

        <div style={styles.footer}>
          Pas de compte ?{' '}
          <Link to="/register" style={styles.link}>S'inscrire</Link>
        </div>
      </div>
    </div>
  );
}