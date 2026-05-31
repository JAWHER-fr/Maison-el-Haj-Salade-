import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0e0f0e',
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2.5rem',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '2rem',
    fontWeight: 800,
    color: '#f0f2ee',
    marginBottom: '0.3rem',
  },
  subtitle: { color: '#7a8a7a', fontSize: '0.9rem' },
  date: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '10px',
    padding: '8px 16px',
    color: '#7a8a7a',
    fontSize: '0.85rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '1.2rem',
    marginBottom: '2.5rem',
  },
  statCard: (color) => ({
    background: '#1c1f1c',
    border: `1px solid ${color}30`,
    borderRadius: '14px',
    padding: '1.5rem',
    textDecoration: 'none',
    display: 'block',
    transition: 'transform 0.2s, border-color 0.2s',
    cursor: 'pointer',
  }),
  statTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  statIcon: (color) => ({
    fontSize: '1.5rem',
    width: '44px',
    height: '44px',
    background: `${color}15`,
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  statTrend: (up) => ({
    fontSize: '0.75rem',
    color: up ? '#63e08a' : '#e05252',
    background: up ? '#1c2a1c' : '#2a1c1c',
    borderRadius: '20px',
    padding: '3px 8px',
    fontWeight: 600,
  }),
  statValue: (color) => ({
    fontFamily: 'Syne, sans-serif',
    fontSize: '2.2rem',
    fontWeight: 800,
    color: color,
    marginBottom: '0.3rem',
  }),
  statLabel: { color: '#7a8a7a', fontSize: '0.85rem' },

  grid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
    marginBottom: '1.5rem',
  },
  grid3: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '1.5rem',
    marginBottom: '1.5rem',
  },
  card: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '14px',
    padding: '1.5rem',
  },
  cardTitle: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    color: '#f0f2ee',
    fontSize: '1rem',
    marginBottom: '1.2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAll: {
    color: '#a8e063',
    fontSize: '0.8rem',
    fontWeight: 500,
    textDecoration: 'none',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    color: '#7a8a7a',
    fontSize: '0.75rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    padding: '0 0 10px 0',
    borderBottom: '1px solid #2a2f2a',
  },
  td: {
    padding: '10px 0',
    color: '#f0f2ee',
    fontSize: '0.88rem',
    borderBottom: '1px solid #2a2f2a',
  },
  badge: (status) => {
    const colors = {
      pending:   { bg: '#2a2f1c', color: '#a8e063' },
      confirmed: { bg: '#1c2a2a', color: '#63c8e0' },
      preparing: { bg: '#2a1c2a', color: '#e063c8' },
      ready:     { bg: '#2a2a1c', color: '#e0c863' },
      delivered: { bg: '#1c2a1c', color: '#63e08a' },
    };
    return {
      background: colors[status]?.bg || '#2a2f2a',
      color: colors[status]?.color || '#7a8a7a',
      borderRadius: '20px',
      padding: '3px 10px',
      fontSize: '0.72rem',
      fontWeight: 600,
    };
  },
  presenceItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #2a2f2a',
  },
  presenceName: { color: '#f0f2ee', fontSize: '0.88rem', fontWeight: 500 },
  presenceTime: { color: '#7a8a7a', fontSize: '0.78rem' },
  presenceBadge: (present) => ({
    color: present ? '#63e08a' : '#e05252',
    fontSize: '0.78rem',
    fontWeight: 600,
  }),
  productItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 0',
    borderBottom: '1px solid #2a2f2a',
  },
  stockBar: (pct) => ({
    width: '80px',
    height: '6px',
    background: '#2a2f2a',
    borderRadius: '3px',
    overflow: 'hidden',
    position: 'relative',
  }),
  stockFill: (pct) => ({
    height: '100%',
    width: `${Math.min(pct, 100)}%`,
    background: pct > 50 ? '#63e08a' : pct > 20 ? '#a8e063' : '#e05252',
    borderRadius: '3px',
  }),
  revenueBar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginTop: '0.5rem',
  },
  barRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  barLabel: { color: '#7a8a7a', fontSize: '0.78rem', width: '60px' },
  barTrack: {
    flex: 1,
    height: '8px',
    background: '#2a2f2a',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  barFill: (pct, color) => ({
    height: '100%',
    width: `${pct}%`,
    background: color,
    borderRadius: '4px',
    transition: 'width 0.8s ease',
  }),
  barValue: { color: '#f0f2ee', fontSize: '0.78rem', fontWeight: 600, width: '60px', textAlign: 'right' },
  quickActions: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '0.75rem',
    marginTop: '0.5rem',
  },
  actionBtn: (color) => ({
    background: `${color}10`,
    border: `1px solid ${color}30`,
    borderRadius: '10px',
    padding: '1rem',
    textAlign: 'center',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'block',
    transition: 'background 0.2s',
  }),
  actionIcon: { fontSize: '1.5rem', marginBottom: '0.3rem' },
  actionLabel: (color) => ({ color: color, fontSize: '0.8rem', fontWeight: 600 }),
};

export default function Dashboard() {
  const [stats, setStats]         = useState({ orders: 0, products: 0, employees: 0, revenue: 0, clients: 0 });
  const [orders, setOrders]       = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const loadDashboard = () => {
    Promise.all([
      API.get('/orders/'),
      API.get('/products/'),
      API.get('/employees/'),
      API.get('/attendance/today'),
    ]).then(([ordersRes, productsRes, empRes, attRes]) => {
      const allOrders = ordersRes.data;
      const revenue   = allOrders.reduce((s, o) => s + parseFloat(o.total_price || 0), 0);
      const todayOrders = allOrders.filter(o => {
        const d = new Date(o.created_at);
        const now = new Date();
        return d.toDateString() === now.toDateString();
      });

      setOrders(allOrders.slice(0, 6));
      setProducts(productsRes.data);
      setAttendance(attRes.data.attendance || []);
      setStats({
        orders:    allOrders.length,
        todayOrders: todayOrders.length,
        products:  productsRes.data.length,
        employees: empRes.data.length,
        revenue:   revenue,
        present:   (attRes.data.attendance || []).filter(a => a.status === 'present').length,
      });
    }).catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadDashboard(); }, []);

  const maxRevenue = 100;
  const revenueData = [
    { label: 'Salades', value: stats.revenue * 0.7, color: '#a8e063' },
    { label: 'Harissa', value: stats.revenue * 0.3, color: '#e05252' },
  ];

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <div style={styles.page}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>👑 Dashboard Admin</h1>
          <p style={styles.subtitle}>Vue d'ensemble de votre activité</p>
        </div>
        <div style={styles.date}>📅 {today}</div>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        {[
          { label: 'Total commandes', value: stats.orders, color: '#a8e063', icon: '📦', to: '/admin/orders', trend: `+${stats.todayOrders} aujourd'hui`, up: true },
          { label: 'Produits en stock', value: stats.products, color: '#63c8e0', icon: '🥗', to: '/admin/products', trend: 'actifs', up: true },
          { label: 'Employés', value: stats.employees, color: '#e063c8', icon: '👨‍🍳', to: '/admin/employees', trend: `${stats.present} présents`, up: stats.present > 0 },
          { label: 'Revenu total (DT)', value: stats.revenue.toFixed(2), color: '#e0c863', icon: '💰', to: null, trend: 'toutes périodes', up: true },
        ].map((s, i) => (
          s.to ? (
            <Link key={i} to={s.to} style={styles.statCard(s.color)}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = `${s.color}60`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = `${s.color}30`; }}>
              <div style={styles.statTop}>
                <div style={styles.statIcon(s.color)}>{s.icon}</div>
                <span style={styles.statTrend(s.up)}>{s.up ? '↑' : '↓'} {s.trend}</span>
              </div>
              <div style={styles.statValue(s.color)}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </Link>
          ) : (
            <div key={i} style={styles.statCard(s.color)}>
              <div style={styles.statTop}>
                <div style={styles.statIcon(s.color)}>{s.icon}</div>
                <span style={styles.statTrend(s.up)}>{s.up ? '↑' : '↓'} {s.trend}</span>
              </div>
              <div style={styles.statValue(s.color)}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          )
        ))}
      </div>

      {/* Ligne 1 : Commandes + Présences */}
      <div style={styles.grid3}>

        {/* Dernières commandes */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            📋 Dernières commandes
            <Link to="/admin/orders" style={styles.viewAll}>Voir tout →</Link>
          </div>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Client</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Statut</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{...styles.td, color: '#7a8a7a'}}>#{o.id}</td>
                  <td style={styles.td}>{o.full_name}</td>
                  <td style={{...styles.td, color: '#a8e063', fontWeight: 700}}>
                    {parseFloat(o.total_price).toFixed(2)} DT
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge(o.status)}>{o.status}</span>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={4} style={{...styles.td, color: '#7a8a7a', textAlign: 'center'}}>Aucune commande</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Présences du jour + Pointage rapide */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            📅 Présences aujourd'hui
            <Link to="/admin/attendance" style={styles.viewAll}>Détails →</Link>
          </div>

          {/* Compteur */}
          <div style={{marginBottom: '1rem', textAlign: 'center'}}>
            <div style={{fontFamily: 'Syne, sans-serif', fontSize: '2rem', fontWeight: 800, color: '#63e08a'}}>
              {stats.present}/{stats.employees}
            </div>
            <div style={{color: '#7a8a7a', fontSize: '0.8rem'}}>employés présents</div>
            <div style={{background: '#2a2f2a', borderRadius: '10px', height: '8px', margin: '0.75rem 0', overflow: 'hidden'}}>
              <div style={{
                height: '100%',
                width: `${stats.employees > 0 ? (stats.present / stats.employees) * 100 : 0}%`,
                background: '#63e08a',
                borderRadius: '10px',
                transition: 'width 0.8s'
              }} />
            </div>
          </div>

          {/* Liste employés avec boutons pointage rapide */}
          {attendance.map((a, i) => (
            <div key={i} style={{...styles.presenceItem, flexDirection: 'column', alignItems: 'stretch', gap: '0.5rem'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div>
                  <div style={styles.presenceName}>{a.full_name}</div>
                  <div style={styles.presenceTime}>{a.check_in_time || 'Non pointé'}</div>
                </div>
                <span style={styles.presenceBadge(a.status === 'present')}>
                  {a.status === 'present' ? '✅ Présent' : '❌ Absent'}
                </span>
              </div>
              {/* Boutons pointage rapide */}
              <div style={{display: 'flex', gap: '0.4rem'}}>
                <button
                  onClick={async () => {
                    try {
                      await API.post(`/employees/${a.id}/attendance`, { status: 'present' });
                      loadDashboard();
                    } catch(e) {}
                  }}
                  style={{
                    flex: 1, padding: '5px 0', borderRadius: '6px', border: 'none',
                    background: a.status === 'present' ? '#63e08a30' : '#63e08a15',
                    color: '#63e08a', fontSize: '0.75rem', fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif'
                  }}
                >✅ Présent</button>
                <button
                  onClick={async () => {
                    try {
                      await API.post(`/employees/${a.id}/attendance`, { status: 'absent' });
                      loadDashboard();
                    } catch(e) {}
                  }}
                  style={{
                    flex: 1, padding: '5px 0', borderRadius: '6px', border: 'none',
                    background: a.status === 'absent' ? '#e0524230' : '#e0524215',
                    color: '#e05252', fontSize: '0.75rem', fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif'
                  }}
                >❌ Absent</button>
              </div>
            </div>
          ))}
          {attendance.length === 0 && (
            <div style={{color: '#7a8a7a', textAlign: 'center', fontSize: '0.85rem'}}>
              Aucun employé enregistré
            </div>
          )}
        </div>
      </div>

      {/* Ligne 2 : Produits + Revenus + Actions rapides */}
      <div style={styles.grid2}>

        {/* Stock produits */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            🥗 État du stock
            <Link to="/admin/products" style={styles.viewAll}>Gérer →</Link>
          </div>
          {products.map((p, i) => {
            const maxStock = 100;
            const pct = Math.min((p.stock / maxStock) * 100, 100);
            return (
              <div key={i} style={styles.productItem}>
                <div style={{flex: 1}}>
                  <div style={{color: '#f0f2ee', fontSize: '0.88rem', fontWeight: 500, marginBottom: '4px'}}>
                    {p.name}
                  </div>
                  <div style={styles.stockBar(pct)}>
                    <div style={styles.stockFill(pct)} />
                  </div>
                </div>
                <div style={{marginLeft: '1rem', textAlign: 'right'}}>
                  <div style={{
                    fontFamily: 'Syne, sans-serif',
                    fontWeight: 700,
                    color: pct > 20 ? '#63e08a' : '#e05252',
                    fontSize: '0.9rem'
                  }}>
                    {p.stock}
                  </div>
                  <div style={{color: '#7a8a7a', fontSize: '0.75rem'}}>unités</div>
                </div>
              </div>
            );
          })}
          {products.length === 0 && (
            <div style={{color: '#7a8a7a', textAlign: 'center', fontSize: '0.85rem'}}>Aucun produit</div>
          )}
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>

          {/* Revenus par catégorie */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>💰 Revenus par catégorie</div>
            <div style={styles.revenueBar}>
              {revenueData.map((r, i) => (
                <div key={i} style={styles.barRow}>
                  <span style={styles.barLabel}>{r.label}</span>
                  <div style={styles.barTrack}>
                    <div style={styles.barFill(stats.revenue > 0 ? (r.value / stats.revenue) * 100 : 0, r.color)} />
                  </div>
                  <span style={styles.barValue}>{r.value.toFixed(1)} DT</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions rapides */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>⚡ Actions rapides</div>
            <div style={styles.quickActions}>
              {[
                { label: 'Ajouter produit', icon: '🥗', color: '#a8e063', to: '/admin/products' },
                { label: 'Voir commandes', icon: '📦', color: '#63c8e0', to: '/admin/orders' },
                { label: 'Gérer employés', icon: '👨‍🍳', color: '#e063c8', to: '/admin/employees' },
                { label: 'Rapport présences', icon: '📅', color: '#e0c863', to: '/admin/attendance' },
              ].map((a, i) => (
                <Link key={i} to={a.to} style={styles.actionBtn(a.color)}
                  onMouseEnter={e => e.currentTarget.style.background = `${a.color}20`}
                  onMouseLeave={e => e.currentTarget.style.background = `${a.color}10`}>
                  <div style={styles.actionIcon}>{a.icon}</div>
                  <div style={styles.actionLabel(a.color)}>{a.label}</div>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}