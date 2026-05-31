import React, { useState, useEffect } from 'react';
import API from '../api/axios';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0e0f0e',
    padding: '2rem',
    maxWidth: '900px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '2rem',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '2rem',
    fontWeight: 800,
    color: '#f0f2ee',
    marginBottom: '0.3rem',
  },
  subtitle: {
    color: '#7a8a7a',
    fontSize: '0.9rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    marginBottom: '2rem',
  },
  statCard: (color) => ({
    background: '#1c1f1c',
    border: `1px solid ${color}30`,
    borderRadius: '14px',
    padding: '1.5rem',
    textAlign: 'center',
  }),
  statValue: (color) => ({
    fontFamily: 'Syne, sans-serif',
    fontSize: '2.5rem',
    fontWeight: 800,
    color: color,
    marginBottom: '0.3rem',
  }),
  statLabel: {
    color: '#7a8a7a',
    fontSize: '0.85rem',
  },
  filterRow: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    alignItems: 'center',
  },
  select: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '8px',
    padding: '10px 16px',
    color: '#f0f2ee',
    fontSize: '0.9rem',
    outline: 'none',
    fontFamily: 'DM Sans, sans-serif',
    cursor: 'pointer',
  },
  filterLabel: {
    color: '#7a8a7a',
    fontSize: '0.85rem',
  },
  table: {
    width: '100%',
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '12px',
    overflow: 'hidden',
    borderCollapse: 'collapse',
  },
  th: {
    background: '#161816',
    padding: '12px 16px',
    textAlign: 'left',
    color: '#7a8a7a',
    fontSize: '0.78rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    borderBottom: '1px solid #2a2f2a',
  },
  td: {
    padding: '12px 16px',
    color: '#f0f2ee',
    fontSize: '0.9rem',
    borderBottom: '1px solid #2a2f2a',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    color: '#a8e063',
  },
  progressBar: {
    background: '#2a2f2a',
    borderRadius: '10px',
    height: '8px',
    overflow: 'hidden',
    marginTop: '0.5rem',
  },
  progressFill: (pct) => ({
    height: '100%',
    width: `${pct}%`,
    background: pct > 75 ? '#63e08a' : pct > 50 ? '#a8e063' : '#e05252',
    borderRadius: '10px',
    transition: 'width 0.5s',
  }),
};

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export default function MyAttendance() {
  const user    = JSON.parse(localStorage.getItem('user') || 'null');
  const now     = new Date();
  const [month, setMonth]       = useState(now.getMonth() + 1);
  const [year, setYear]         = useState(now.getFullYear());
  const [records, setRecords]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    API.get(`/employees/${user.id}/attendance`)
      .then(res => setRecords(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Filtrer par mois/année
  const filtered = records.filter(r => {
    const d = new Date(r.date);
    return d.getMonth() + 1 === parseInt(month) && d.getFullYear() === parseInt(year);
  });

  const present = filtered.filter(r => r.status === 'present').length;
  const absent  = filtered.filter(r => r.status === 'absent').length;
  const total   = filtered.length;
  const pct     = total > 0 ? Math.round((present / total) * 100) : 0;

  // Jours ouvrables du mois (approximatif)
  const daysInMonth = new Date(year, month, 0).getDate();

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' });
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>📅 Mes Présences</h1>
        <p style={styles.subtitle}>
          Bonjour {user?.full_name} — voici votre historique de présences
        </p>
      </div>

      {/* Filtres mois/année */}
      <div style={styles.filterRow}>
        <span style={styles.filterLabel}>Filtrer par :</span>
        <select style={styles.select} value={month} onChange={e => setMonth(e.target.value)}>
          {MONTHS.map((m, i) => (
            <option key={i+1} value={i+1}>{m}</option>
          ))}
        </select>
        <select style={styles.select} value={year} onChange={e => setYear(e.target.value)}>
          {[2024, 2025, 2026].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard('#63e08a')}>
          <div style={styles.statValue('#63e08a')}>{present}</div>
          <div style={styles.statLabel}>✅ Jours présent</div>
        </div>
        <div style={styles.statCard('#e05252')}>
          <div style={styles.statValue('#e05252')}>{absent}</div>
          <div style={styles.statLabel}>❌ Jours absent</div>
        </div>
        <div style={styles.statCard('#a8e063')}>
          <div style={styles.statValue('#a8e063')}>{pct}%</div>
          <div style={styles.statLabel}>📊 Taux de présence</div>
          <div style={styles.progressBar}>
            <div style={styles.progressFill(pct)} />
          </div>
        </div>
      </div>

      {/* Tableau */}
      {loading ? (
        <div style={styles.loading}>Chargement... ⏳</div>
      ) : filtered.length === 0 ? (
        <div style={{textAlign: 'center', padding: '3rem', color: '#7a8a7a'}}>
          <div style={{fontSize: '3rem', marginBottom: '1rem'}}>📅</div>
          <p>Aucune donnée pour {MONTHS[month-1]} {year}</p>
        </div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Statut</th>
              <th style={styles.th}>Heure d'arrivée</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => (
              <tr key={i}>
                <td style={styles.td}>{formatDate(r.date)}</td>
                <td style={styles.td}>
                  <span style={{
                    color: r.status === 'present' ? '#63e08a' : '#e05252',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                  }}>
                    {r.status === 'present' ? '✅ Présent' : '❌ Absent'}
                  </span>
                </td>
                <td style={{...styles.td, color: '#7a8a7a'}}>
                  {r.check_in_time || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}