import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0e0f0e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  card: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '16px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '460px',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '2rem',
    fontWeight: 800,
    color: '#f0f2ee',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#7a8a7a',
    fontSize: '0.9rem',
    marginBottom: '2rem',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  label: {
    display: 'block',
    color: '#7a8a7a',
    fontSize: '0.85rem',
    marginBottom: '6px',
    fontWeight: 500,
  },
  input: {
    width: '100%',
    background: '#0e0f0e',
    border: '1px solid #2a2f2a',
    borderRadius: '10px',
    padding: '12px 16px',
    color: '#f0f2ee',
    fontSize: '0.95rem',
    marginBottom: '1.2rem',
    outline: 'none',
    transition: 'border 0.2s',
  },
  btn: {
    width: '100%',
    background: '#a8e063',
    color: '#0e0f0e',
    border: 'none',
    borderRadius: '10px',
    padding: '13px',
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    fontFamily: 'Syne, sans-serif',
    marginBottom: '1rem',
  },
  footer: {
    textAlign: 'center',
    color: '#7a8a7a',
    fontSize: '0.85rem',
  },
  link: {
    color: '#a8e063',
    fontWeight: 600,
  },
};

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm]     = useState({
    full_name: '', email: '', password: '', phone: '', address: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/auth/register', form);
      toast.success('Compte créé avec succès ! 🎉');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Inscription 🌱</h1>
        <p style={styles.subtitle}>Créez votre compte client</p>

        <form onSubmit={handleRegister}>
          <label style={styles.label}>Nom complet</label>
          <input
            style={styles.input}
            name="full_name"
            placeholder="Votre nom complet"
            value={form.full_name}
            onChange={handleChange}
            required
            onFocus={e => e.target.style.borderColor = '#a8e063'}
            onBlur={e => e.target.style.borderColor = '#2a2f2a'}
          />

          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            name="email"
            type="email"
            placeholder="votre@email.com"
            value={form.email}
            onChange={handleChange}
            required
            onFocus={e => e.target.style.borderColor = '#a8e063'}
            onBlur={e => e.target.style.borderColor = '#2a2f2a'}
          />

          <label style={styles.label}>Mot de passe</label>
          <input
            style={styles.input}
            name="password"
            type="password"
            placeholder="Minimum 6 caractères"
            value={form.password}
            onChange={handleChange}
            required
            onFocus={e => e.target.style.borderColor = '#a8e063'}
            onBlur={e => e.target.style.borderColor = '#2a2f2a'}
          />

          <div style={styles.row}>
            <div>
              <label style={styles.label}>Téléphone</label>
              <input
                style={styles.input}
                name="phone"
                placeholder="+216 XX XXX XXX"
                value={form.phone}
                onChange={handleChange}
                onFocus={e => e.target.style.borderColor = '#a8e063'}
                onBlur={e => e.target.style.borderColor = '#2a2f2a'}
              />
            </div>
            <div>
              <label style={styles.label}>Adresse</label>
              <input
                style={styles.input}
                name="address"
                placeholder="Votre ville"
                value={form.address}
                onChange={handleChange}
                onFocus={e => e.target.style.borderColor = '#a8e063'}
                onBlur={e => e.target.style.borderColor = '#2a2f2a'}
              />
            </div>
          </div>

          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Création...' : 'Créer mon compte →'}
          </button>
        </form>

        <div style={styles.footer}>
          Déjà un compte ?{' '}
          <Link to="/login" style={styles.link}>Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
