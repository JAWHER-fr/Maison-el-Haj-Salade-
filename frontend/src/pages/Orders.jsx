import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';

const statusColors = {
  pending:   { bg: '#2a2f1c', color: '#a8e063', label: '⏳ En attente' },
  confirmed: { bg: '#1c2a2a', color: '#63c8e0', label: '✅ Confirmée' },
  preparing: { bg: '#2a1c2a', color: '#e063c8', label: '👨‍🍳 En préparation' },
  ready:     { bg: '#2a2a1c', color: '#e0c863', label: '📦 Prête — Paiement requis' },
  delivered: { bg: '#1c2a1c', color: '#63e08a', label: '🚚 Livrée' },
};

const styles = {
  page: {
    minHeight: '100vh', background: '#0e0f0e',
    padding: '2rem', maxWidth: '900px', margin: '0 auto',
    fontFamily: 'DM Sans, sans-serif',
  },
  title: {
    fontFamily: 'Syne, sans-serif', fontSize: '2rem',
    fontWeight: 800, color: '#f0f2ee', marginBottom: '2rem',
  },
  card: (isReady) => ({
    background: '#1c1f1c',
    border: `1px solid ${isReady ? '#e0c86350' : '#2a2f2a'}`,
    borderRadius: '14px', padding: '1.5rem', marginBottom: '1rem',
    transition: 'border-color 0.3s',
  }),
  cardHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: '1rem',
  },
  orderId: {
    fontFamily: 'Syne, sans-serif', fontWeight: 700,
    color: '#f0f2ee', fontSize: '1rem',
  },
  date: { color: '#7a8a7a', fontSize: '0.8rem', marginTop: '3px' },
  badges: { display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' },
  statusBadge: (status) => ({
    background: statusColors[status]?.bg || '#2a2f2a',
    color: statusColors[status]?.color || '#7a8a7a',
    borderRadius: '20px', padding: '4px 12px',
    fontSize: '0.8rem', fontWeight: 600,
  }),
  payBadge: (paid) => ({
    fontSize: '0.75rem', padding: '3px 10px', borderRadius: '20px',
    background: paid ? '#1c2a1c' : '#2a1c1c',
    color: paid ? '#63e08a' : '#e05252',
    fontWeight: 600,
  }),
  items: {
    borderTop: '1px solid #2a2f2a',
    paddingTop: '1rem', marginTop: '0.5rem',
  },
  item: {
    display: 'flex', justifyContent: 'space-between',
    color: '#7a8a7a', fontSize: '0.9rem', marginBottom: '0.4rem',
  },
  total: {
    display: 'flex', justifyContent: 'space-between',
    borderTop: '1px solid #2a2f2a',
    paddingTop: '0.75rem', marginTop: '0.75rem',
  },
  totalLabel: {
    fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0f2ee',
  },
  totalPrice: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800,
    color: '#a8e063', fontSize: '1.1rem',
  },

  /* Bouton payer */
  payBtn: {
    width: '100%', marginTop: '1.25rem',
    background: 'linear-gradient(135deg, #e0c863, #a8e063)',
    color: '#0e0f0e', border: 'none', borderRadius: '10px',
    padding: '14px', fontWeight: 800, fontSize: '1rem',
    cursor: 'pointer', fontFamily: 'Syne, sans-serif',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
    transition: 'opacity 0.2s',
  },
  readyBox: {
    background: '#e0c86310', border: '1px solid #e0c86330',
    borderRadius: '10px', padding: '0.9rem 1rem',
    marginTop: '1rem', display: 'flex',
    alignItems: 'center', gap: '0.75rem',
  },
  readyText: { color: '#e0c863', fontSize: '0.88rem', fontWeight: 600 },
  readySub:  { color: '#7a8a7a', fontSize: '0.78rem', marginTop: '2px' },

  empty: { textAlign: 'center', padding: '4rem', color: '#7a8a7a' },
  loading: { textAlign: 'center', padding: '4rem', color: '#a8e063' },
};

export default function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [paying, setPaying]     = useState(null); // order id en cours de paiement

  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const loadOrders = () => {
    if (!user) { navigate('/login'); return; }
    API.get(`/orders/client/${user.id}`)
      .then(res => setOrders(res.data))
      .catch(() => toast.error('Erreur chargement commandes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, []);

  // Rafraîchir automatiquement toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(loadOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const handlePay = (orderId) => {
    // Paiement en ligne désactivé — redirection vers la page contact
    navigate('/contact');
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }) : '';

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>📦 Mes Commandes</h1>

      {loading ? (
        <div style={styles.loading}>Chargement... ⏳</div>
      ) : orders.length === 0 ? (
        <div style={styles.empty}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📦</div>
          <p style={{ marginBottom: '1rem' }}>Aucune commande pour l'instant</p>
          <button onClick={() => navigate('/')} style={{
            background: '#a8e063', color: '#0e0f0e', border: 'none',
            borderRadius: '10px', padding: '12px 24px',
            fontWeight: 700, cursor: 'pointer', fontFamily: 'Syne, sans-serif',
          }}>Commander maintenant →</button>
        </div>
      ) : (
        orders.map(order => {
          const isReady    = order.status === 'ready' && order.payment_status !== 'paid';
          const isPaid     = order.payment_status === 'paid';
          const isPayingNow = paying === order.id;

          return (
            <div key={order.id} style={styles.card(isReady)}>
              {/* Header */}
              <div style={styles.cardHeader}>
                <div>
                  <div style={styles.orderId}>Commande #{order.id}</div>
                  <div style={styles.date}>{formatDate(order.created_at)}</div>
                </div>
                <div style={styles.badges}>
                  <span style={styles.payBadge(isPaid)}>
                    {isPaid ? '✅ Payée' : '💰 À payer'}
                  </span>
                  <span style={styles.statusBadge(order.status)}>
                    {statusColors[order.status]?.label || order.status}
                  </span>
                </div>
              </div>

              {/* Articles */}
              {order.items && (
                <div style={styles.items}>
                  {order.items.map((item, i) => (
                    <div key={i} style={styles.item}>
                      <span>{item.name} × {item.quantity}</span>
                      <span>{(item.price * item.quantity).toFixed(2)} DT</span>
                    </div>
                  ))}
                  <div style={styles.total}>
                    <span style={styles.totalLabel}>Total</span>
                    <span style={styles.totalPrice}>
                      {parseFloat(order.total_price).toFixed(2)} DT
                    </span>
                  </div>
                </div>
              )}

              {/* ── Alerte commande prête ── */}
              {isReady && (
                <>
                  <div style={styles.readyBox}>
                    <span style={{ fontSize: '1.5rem' }}>🔔</span>
                    <div>
                      <div style={styles.readyText}>
                        Votre commande est prête !
                      </div>
                      <div style={styles.readySub}>
                        Cliquez sur "Payer" pour finaliser votre commande.
                        Un email de confirmation vous sera envoyé.
                      </div>
                    </div>
                  </div>
                  <button
                    style={{ ...styles.payBtn, opacity: isPayingNow ? 0.6 : 1 }}
                    onClick={() => handlePay(order.id)}
                    disabled={isPayingNow}
                  >
                    {isPayingNow
                      ? '⏳ Redirection Konnect...'
                      : `💳 Payer ${parseFloat(order.total_price).toFixed(2)} DT`}
                  </button>
                </>
              )}

              {/* ── Confirmation paiement ── */}
              {isPaid && order.status === 'delivered' && (
                <div style={{
                  background: '#63e08a10', border: '1px solid #63e08a30',
                  borderRadius: '10px', padding: '0.9rem 1rem', marginTop: '1rem',
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                }}>
                  <span style={{ fontSize: '1.5rem' }}>✅</span>
                  <div>
                    <div style={{ color: '#63e08a', fontSize: '0.88rem', fontWeight: 600 }}>
                      Commande payée et livrée
                    </div>
                    <div style={{ color: '#7a8a7a', fontSize: '0.78rem', marginTop: '2px' }}>
                      Un email de confirmation a été envoyé sur votre adresse email.
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}