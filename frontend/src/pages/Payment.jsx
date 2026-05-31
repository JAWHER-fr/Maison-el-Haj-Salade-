import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';

/* ── Styles ── */
const S = {
  page: {
    minHeight: '100vh', background: '#0e0f0e',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'DM Sans, sans-serif', padding: '2rem',
  },
  card: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '20px', padding: '3rem 2.5rem',
    maxWidth: '440px', width: '100%', textAlign: 'center',
  },
  icon:  { fontSize: '4rem', marginBottom: '1rem' },
  title: (color) => ({
    fontFamily: 'Syne, sans-serif', fontSize: '1.8rem',
    fontWeight: 800, color, marginBottom: '0.75rem',
  }),
  sub: { color: '#7a8a7a', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: 1.6 },
  btn: (bg, color) => ({
    background: bg, color, border: 'none', borderRadius: '10px',
    padding: '12px 28px', fontWeight: 700, fontSize: '0.95rem',
    cursor: 'pointer', fontFamily: 'Syne, sans-serif',
    marginTop: '0.5rem', display: 'inline-block',
  }),
  orderId: {
    background: '#0e0f0e', border: '1px solid #2a2f2a',
    borderRadius: '10px', padding: '0.75rem 1.25rem',
    color: '#a8e063', fontFamily: 'Syne, sans-serif',
    fontWeight: 800, fontSize: '1.1rem', marginBottom: '1.5rem',
    display: 'inline-block',
  },
  spinner: {
    width: '48px', height: '48px', border: '4px solid #2a2f2a',
    borderTop: '4px solid #a8e063', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto 1.5rem',
  },
};

/* ══════════════════════════════════════
   PAGE SUCCÈS
══════════════════════════════════════ */
export function PaymentSuccess() {
  const [params]   = useSearchParams();
  const navigate   = useNavigate();
  const orderId    = params.get('order');
  const paymentRef = params.get('payment_ref') || params.get('ref') || '';
  const [status, setStatus] = useState('checking'); // checking | confirmed | already

  useEffect(() => {
    if (!orderId) { navigate('/orders'); return; }

    // Vérifier le paiement côté backend (au cas où le webhook est lent)
    const check = async () => {
      try {
        if (paymentRef) {
          const res = await API.get(`/orders/${orderId}/check-payment?ref=${paymentRef}`);
          if (res.data.status === 'paid') { setStatus('confirmed'); return; }
        }
        // Vérifier aussi le statut de la commande directement
        const order = await API.get(`/orders/${orderId}`);
        if (order.data.payment_status === 'paid') {
          setStatus('already');
        } else {
          setStatus('confirmed'); // optimiste après redirect Konnect
        }
      } catch {
        setStatus('confirmed');
      }
    };

    check();
  }, [orderId]);

  if (status === 'checking') return (
    <div style={S.page}>
      <div style={S.card}>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={S.spinner} />
        <div style={{ color: '#7a8a7a' }}>Vérification du paiement...</div>
      </div>
    </div>
  );

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.icon}>✅</div>
        <h1 style={S.title('#63e08a')}>Paiement réussi !</h1>
        {orderId && <div style={S.orderId}>Commande #{orderId}</div>}
        <p style={S.sub}>
          Votre paiement a été traité avec succès via Konnect.<br />
          Un email de confirmation a été envoyé à votre adresse. 📧
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={S.btn('#a8e063', '#0e0f0e')} onClick={() => navigate('/orders')}>
            📦 Voir mes commandes
          </button>
          <button style={S.btn('#1c1f1c', '#7a8a7a')} onClick={() => navigate('/')}>
            🏠 Accueil
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   PAGE ÉCHEC
══════════════════════════════════════ */
export function PaymentFail() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId  = params.get('order');

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.icon}>❌</div>
        <h1 style={S.title('#e05252')}>Paiement échoué</h1>
        {orderId && <div style={{ ...S.orderId, color: '#e05252' }}>Commande #{orderId}</div>}
        <p style={S.sub}>
          Le paiement n'a pas pu être traité.<br />
          Votre commande est toujours active, vous pouvez réessayer.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button style={S.btn('#e0c863', '#0e0f0e')} onClick={() => navigate('/orders')}>
            🔄 Réessayer le paiement
          </button>
          <button style={S.btn('#1c1f1c', '#7a8a7a')} onClick={() => navigate('/')}>
            🏠 Accueil
          </button>
        </div>
      </div>
    </div>
  );
}