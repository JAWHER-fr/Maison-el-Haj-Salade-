import React from 'react';
import { useNavigate } from 'react-router-dom';

const S = {
  page: {
    minHeight: '100vh', background: '#0e0f0e',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '2rem', fontFamily: 'DM Sans, sans-serif',
  },
  card: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '20px', padding: '3rem 2.5rem',
    maxWidth: '500px', width: '100%', textAlign: 'center',
  },
  icon: { fontSize: '3.5rem', marginBottom: '1rem' },
  title: {
    fontFamily: 'Syne, sans-serif', fontSize: '1.8rem',
    fontWeight: 800, color: '#f0f2ee', marginBottom: '0.5rem',
  },
  sub: {
    color: '#7a8a7a', fontSize: '0.9rem',
    marginBottom: '2.5rem', lineHeight: 1.6,
  },
  contactItem: {
    display: 'flex', alignItems: 'center', gap: '1rem',
    background: '#161816', border: '1px solid #2a2f2a',
    borderRadius: '12px', padding: '1rem 1.25rem',
    marginBottom: '0.75rem', textAlign: 'left',
    textDecoration: 'none',
    transition: 'border-color 0.2s',
  },
  contactIcon: {
    width: '42px', height: '42px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '1.3rem', flexShrink: 0,
  },
  contactLabel: { color: '#7a8a7a', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' },
  contactValue: { color: '#f0f2ee', fontWeight: 600, fontSize: '0.95rem', marginTop: '2px' },
  backBtn: {
    background: '#a8e063', color: '#0e0f0e', border: 'none',
    borderRadius: '10px', padding: '12px 28px', fontWeight: 700,
    fontSize: '0.95rem', cursor: 'pointer',
    fontFamily: 'Syne, sans-serif', marginTop: '1.5rem',
  },
};

const contacts = [
  { icon: '📞', bg: '#63e08a20', label: 'Téléphone', value: '+216 97 022 196', href: 'tel:+216 97 022 196' },
  { icon: '💬', bg: '#25D36620', label: 'WhatsApp', value: '+216 97 022 196', href: 'https://wa.me/216 97 022 196' },
  { icon: '📧', bg: '#63c8e020', label: 'Email', value: 'dridijawherr@gmail.com', href: 'mailto:dridijawherr@gmail.com' },
  { icon: '📍', bg: '#e063c820', label: 'Adresse', value: 'Goubellat,Béja', href: 'https://maps.google.com' },
];

export default function Contact() {
  const navigate = useNavigate();

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.icon}>🚫</div>
        <h1 style={S.title}>Paiement en ligne indisponible</h1>
        <p style={S.sub}>
          Le paiement en ligne n'est pas encore disponible.<br />
          Contactez-nous pour finaliser votre commande.
        </p>

        {contacts.map((c, i) => (
          <a
            key={i}
            href={c.href}
            target="_blank"
            rel="noreferrer"
            style={S.contactItem}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#a8e063'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#2a2f2a'}
          >
            <div style={{ ...S.contactIcon, background: c.bg }}>{c.icon}</div>
            <div>
              <div style={S.contactLabel}>{c.label}</div>
              <div style={S.contactValue}>{c.value}</div>
            </div>
          </a>
        ))}

        <button style={S.backBtn} onClick={() => navigate('/orders')}>
          ← Retour à mes commandes
        </button>
      </div>
    </div>
  );
}