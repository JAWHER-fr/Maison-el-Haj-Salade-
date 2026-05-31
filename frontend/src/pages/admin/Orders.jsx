import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const STATUS_CONFIG = {
  pending:   { bg: '#2a2f1c', color: '#a8e063', label: '⏳ En attente' },
  confirmed: { bg: '#1c2a2a', color: '#63c8e0', label: '✅ Confirmée' },
  preparing: { bg: '#2a1c2a', color: '#e063c8', label: '👨‍🍳 En préparation' },
  ready:     { bg: '#2a2a1c', color: '#e0c863', label: '📦 Prête' },
  delivered: { bg: '#1c2a1c', color: '#63e08a', label: '🚚 Livrée' },
};

const STEPS = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];

const styles = {
  page: {
    minHeight: '100vh', background: '#0e0f0e',
    padding: '2rem', maxWidth: '1200px', margin: '0 auto',
    fontFamily: 'DM Sans, sans-serif',
  },
  header: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '2rem',
  },
  title: {
    fontFamily: 'Syne, sans-serif', fontSize: '2rem',
    fontWeight: 800, color: '#f0f2ee',
  },
  refreshBtn: {
    background: 'transparent', color: '#7a8a7a',
    border: '1px solid #2a2f2a', borderRadius: '8px',
    padding: '8px 16px', cursor: 'pointer',
    fontSize: '0.85rem', fontFamily: 'DM Sans, sans-serif',
  },

  /* Cards */
  cards: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  card: (status) => ({
    background: '#1c1f1c',
    border: `1px solid ${status === 'ready' ? '#e0c86350' : '#2a2f2a'}`,
    borderRadius: '14px', padding: '1.5rem',
    transition: 'border-color 0.2s',
  }),
  cardTop: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: '1rem',
  },
  orderId: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800,
    color: '#f0f2ee', fontSize: '1.05rem',
  },
  clientInfo: { color: '#7a8a7a', fontSize: '0.85rem', marginTop: '4px' },
  date: { color: '#4a5a4a', fontSize: '0.78rem', marginTop: '2px' },
  badges: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  statusBadge: (status) => ({
    background: STATUS_CONFIG[status]?.bg || '#2a2f2a',
    color: STATUS_CONFIG[status]?.color || '#7a8a7a',
    borderRadius: '20px', padding: '5px 14px',
    fontSize: '0.82rem', fontWeight: 700,
  }),
  payBadge: (paid) => ({
    borderRadius: '20px', padding: '5px 12px', fontSize: '0.78rem', fontWeight: 600,
    background: paid ? '#1c2a1c' : '#2a1c1c',
    color: paid ? '#63e08a' : '#e05252',
  }),

  /* Progression steps */
  stepsRow: {
    display: 'flex', gap: '0', marginBottom: '1.25rem',
    alignItems: 'center',
  },
  stepBtn: (active, done, clickable) => ({
    flex: 1, padding: '8px 4px', textAlign: 'center',
    fontSize: '0.72rem', fontWeight: 600,
    background: done ? '#a8e06325' : active ? '#e0c86325' : '#161816',
    color: done ? '#a8e063' : active ? '#e0c863' : '#4a5a4a',
    border: `1px solid ${done ? '#a8e06340' : active ? '#e0c86340' : '#2a2f2a'}`,
    cursor: clickable ? 'pointer' : 'default',
    transition: 'all 0.15s',
    borderRadius: '0',
  }),

  /* Items */
  itemsRow: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: '1rem',
    borderTop: '1px solid #2a2f2a',
  },
  itemsList: { color: '#7a8a7a', fontSize: '0.85rem' },
  total: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800,
    color: '#a8e063', fontSize: '1.2rem',
  },

  /* Bouton "Marquer Prête" highlight */
  readyBtn: {
    background: 'linear-gradient(135deg, #e0c863, #a8e063)',
    color: '#0e0f0e', border: 'none', borderRadius: '8px',
    padding: '9px 20px', fontWeight: 800, cursor: 'pointer',
    fontFamily: 'Syne, sans-serif', fontSize: '0.88rem',
    display: 'flex', alignItems: 'center', gap: '6px',
  },
  actionRow: {
    display: 'flex', gap: '0.75rem', alignItems: 'center',
    marginTop: '1rem', flexWrap: 'wrap',
  },
  select: {
    background: '#2a2f2a', color: '#f0f2ee', border: 'none',
    borderRadius: '6px', padding: '8px 12px', fontSize: '0.85rem',
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', outline: 'none',
  },
  readyAlert: {
    background: '#e0c86310', border: '1px solid #e0c86330',
    borderRadius: '8px', padding: '0.75rem 1rem', marginTop: '0.75rem',
    color: '#e0c863', fontSize: '0.85rem', fontWeight: 600,
    display: 'flex', alignItems: 'center', gap: '0.5rem',
  },
  emptyState: {
    textAlign: 'center', padding: '4rem', color: '#7a8a7a',
    background: '#1c1f1c', borderRadius: '14px',
  },
};

const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit'
}) : '';

export default function AdminOrders() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = () => {
    setLoading(true);
    API.get('/orders/')
      .then(res => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadOrders(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/orders/${id}/status`, { status });
      if (status === 'ready') {
        toast.success('📦 Commande marquée prête ! Email envoyé au client 📧');
      } else {
        toast.success(`Statut → ${STATUS_CONFIG[status]?.label || status}`);
      }
      loadOrders();
    } catch { toast.error('Erreur mise à jour statut'); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>📦 Gestion des Commandes</h1>
        <button style={styles.refreshBtn} onClick={loadOrders}>
          {loading ? '⏳' : '🔄'} Actualiser
        </button>
      </div>

      {orders.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          Aucune commande pour l'instant
        </div>
      ) : (
        <div style={styles.cards}>
          {orders.map(o => {
            const stepIdx   = STEPS.indexOf(o.status);
            const isReady   = o.status === 'ready';
            const isPaid    = o.payment_status === 'paid';
            const canReady  = o.status === 'preparing' || o.status === 'confirmed' || o.status === 'pending';

            return (
              <div key={o.id} style={styles.card(o.status)}>

                {/* ── Top ── */}
                <div style={styles.cardTop}>
                  <div>
                    <div style={styles.orderId}>Commande #{o.id}</div>
                    <div style={styles.clientInfo}>
                      👤 {o.full_name}
                      {o.phone && <span> · 📞 {o.phone}</span>}
                      {o.email && <span style={{ color: '#4a5a4a' }}> · {o.email}</span>}
                    </div>
                    <div style={styles.date}>{formatDate(o.created_at)}</div>
                  </div>
                  <div style={styles.badges}>
                    <span style={styles.payBadge(isPaid)}>
                      {isPaid ? '✅ Payée' : '💰 Impayée'}
                    </span>
                    <span style={styles.statusBadge(o.status)}>
                      {STATUS_CONFIG[o.status]?.label || o.status}
                    </span>
                  </div>
                </div>

                {/* ── Barre de progression ── */}
                <div style={styles.stepsRow}>
                  {STEPS.map((s, i) => (
                    <div
                      key={s}
                      style={{
                        ...styles.stepBtn(i === stepIdx, i < stepIdx, i > stepIdx && i <= stepIdx + 1),
                        borderRadius: i === 0 ? '6px 0 0 6px' : i === STEPS.length - 1 ? '0 6px 6px 0' : '0',
                      }}
                      onClick={() => i > stepIdx && i <= stepIdx + 1 && updateStatus(o.id, s)}
                    >
                      {STATUS_CONFIG[s]?.label.split(' ')[0]}{' '}
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </div>
                  ))}
                </div>

                {/* ── Articles + Total ── */}
                <div style={styles.itemsRow}>
                  <div style={styles.itemsList}>
                    Contenu non affiché dans la liste —{' '}
                    <span style={{ color: '#a8e063', cursor: 'pointer' }}
                      onClick={() => API.get(`/orders/${o.id}`).then(r => {
                        const names = r.data.items?.map(it => `${it.name} ×${it.quantity}`).join(', ');
                        toast.info(names || 'Aucun article');
                      })}
                    >
                      voir détail
                    </span>
                  </div>
                  <div style={styles.total}>
                    {parseFloat(o.total_price).toFixed(2)} DT
                  </div>
                </div>

                {/* ── Actions ── */}
                <div style={styles.actionRow}>
                  <select
                    style={styles.select}
                    value={o.status}
                    onChange={e => updateStatus(o.id, e.target.value)}
                  >
                    {STEPS.map(s => (
                      <option key={s} value={s}>{STATUS_CONFIG[s]?.label}</option>
                    ))}
                  </select>

                  {/* Bouton spécial "Marquer Prête" très visible */}
                  {canReady && !isPaid && (
                    <button
                      style={styles.readyBtn}
                      onClick={() => updateStatus(o.id, 'ready')}
                    >
                      📦 Marquer Prête
                    </button>
                  )}
                </div>

                {/* ── Alerte si commande prête en attente de paiement ── */}
                {isReady && !isPaid && (
                  <div style={styles.readyAlert}>
                    🔔 Email envoyé au client — en attente du paiement en ligne
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}