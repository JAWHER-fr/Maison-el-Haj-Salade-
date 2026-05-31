import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

/* ─────────────── Styles ─────────────── */
const S = {
  page: {
    minHeight: '100vh',
    background: '#0e0f0e',
    padding: '2rem',
    maxWidth: '1100px',
    margin: '0 auto',
    fontFamily: 'DM Sans, sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '2rem',
    fontWeight: 800,
    color: '#f0f2ee',
    marginBottom: '0.3rem',
  },
  subtitle: { color: '#7a8a7a', fontSize: '0.88rem' },
  dateBadge: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '10px',
    padding: '8px 16px',
    color: '#7a8a7a',
    fontSize: '0.85rem',
  },

  /* ── Pointage manuel section ── */
  section: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '16px',
    padding: '1.75rem',
    marginBottom: '2rem',
  },
  sectionTitle: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#f0f2ee',
    marginBottom: '1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },

  /* ── Grille formulaire ── */
  grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', alignItems: 'end' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' },
  label: {
    display: 'block',
    color: '#7a8a7a',
    fontSize: '0.78rem',
    marginBottom: '6px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  input: {
    width: '100%',
    background: '#0e0f0e',
    border: '1px solid #2a2f2a',
    borderRadius: '8px',
    padding: '10px 14px',
    color: '#f0f2ee',
    fontSize: '0.9rem',
    outline: 'none',
    fontFamily: 'DM Sans, sans-serif',
    boxSizing: 'border-box',
    transition: 'border-color 0.15s',
  },
  select: {
    width: '100%',
    background: '#0e0f0e',
    border: '1px solid #2a2f2a',
    borderRadius: '8px',
    padding: '10px 14px',
    color: '#f0f2ee',
    fontSize: '0.9rem',
    outline: 'none',
    fontFamily: 'DM Sans, sans-serif',
    cursor: 'pointer',
  },
  submitBtn: {
    background: '#a8e063',
    color: '#0e0f0e',
    border: 'none',
    borderRadius: '8px',
    padding: '11px 28px',
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '0.9rem',
    transition: 'opacity 0.15s',
    whiteSpace: 'nowrap',
  },

  /* ── Employé cards ── */
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem',
  },
  card: (status) => ({
    background: '#1c1f1c',
    border: `1px solid ${status === 'present' ? '#63e08a40' : '#2a2f2a'}`,
    borderRadius: '14px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    transition: 'border-color 0.2s',
  }),
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  avatar: (color) => ({
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    background: `${color}20`,
    border: `1px solid ${color}50`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '1rem',
    color: color,
    fontFamily: 'Syne, sans-serif',
    flexShrink: 0,
  }),
  badge: (present) => ({
    background: present ? '#63e08a20' : '#e0524220',
    color: present ? '#63e08a' : '#e05252',
    border: `1px solid ${present ? '#63e08a40' : '#e0524240'}`,
    borderRadius: '20px',
    padding: '3px 10px',
    fontSize: '0.75rem',
    fontWeight: 600,
  }),
  empName: {
    color: '#f0f2ee',
    fontWeight: 600,
    fontSize: '0.95rem',
    fontFamily: 'Syne, sans-serif',
  },
  empRole: { color: '#7a8a7a', fontSize: '0.78rem' },
  empTime: { color: '#7a8a7a', fontSize: '0.8rem' },
  cardBtns: { display: 'flex', gap: '0.5rem', marginTop: '0.25rem' },
  btnPresent: {
    flex: 1,
    background: '#63e08a15',
    color: '#63e08a',
    border: '1px solid #63e08a40',
    borderRadius: '7px',
    padding: '7px',
    fontSize: '0.78rem',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
    transition: 'background 0.15s',
  },
  btnAbsent: {
    flex: 1,
    background: '#e0524215',
    color: '#e05252',
    border: '1px solid #e0524240',
    borderRadius: '7px',
    padding: '7px',
    fontSize: '0.78rem',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
    transition: 'background 0.15s',
  },

  /* ── Rapport tableau ── */
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.88rem',
  },
  th: {
    background: '#161816',
    padding: '11px 16px',
    textAlign: 'left',
    color: '#7a8a7a',
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid #2a2f2a',
  },
  td: {
    padding: '11px 16px',
    color: '#f0f2ee',
    borderBottom: '1px solid #1c1f1c',
  },
  filterRow: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
    marginBottom: '1rem',
    flexWrap: 'wrap',
  },
  filterInput: {
    background: '#0e0f0e',
    border: '1px solid #2a2f2a',
    borderRadius: '8px',
    padding: '8px 14px',
    color: '#f0f2ee',
    fontSize: '0.85rem',
    outline: 'none',
    fontFamily: 'DM Sans, sans-serif',
  },
  refreshBtn: {
    background: 'transparent',
    color: '#7a8a7a',
    border: '1px solid #2a2f2a',
    borderRadius: '8px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontFamily: 'DM Sans, sans-serif',
  },
  summaryRow: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
  },
  statPill: (color) => ({
    background: `${color}15`,
    border: `1px solid ${color}30`,
    borderRadius: '10px',
    padding: '0.75rem 1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  }),
  statPillVal: (color) => ({
    fontFamily: 'Syne, sans-serif',
    fontSize: '1.6rem',
    fontWeight: 800,
    color: color,
    lineHeight: 1,
  }),
  statPillLabel: { color: '#7a8a7a', fontSize: '0.75rem' },
};

/* ─────────────── Helpers ─────────────── */
const COLORS = ['#a8e063','#63c8e0','#e063c8','#e0c863','#63e0a8','#e08a63'];
const initials = (name) => name ? name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() : '?';

const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

/* ─────────────── Component ─────────────── */
export default function AdminAttendance() {
  const [employees, setEmployees]     = useState([]);
  const [attendance, setAttendance]   = useState([]);   // aujourd'hui
  const [report, setReport]           = useState([]);   // rapport mensuel
  const [loading, setLoading]         = useState(false);

  // Pointage manuel par identifiant
  const [manualForm, setManualForm]   = useState({ employeeId: '', note: '' });

  // Filtres rapport
  const now = new Date();
  const [repMonth, setRepMonth]       = useState(now.getMonth() + 1);
  const [repYear, setRepYear]         = useState(now.getFullYear());

  const today = now.toLocaleDateString('fr-FR', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  /* ── Chargement ── */
  const loadAll = () => {
    API.get('/employees/')
      .then(r => setEmployees(r.data))
      .catch(() => {});

    API.get('/attendance/today')
      .then(r => setAttendance(r.data.attendance || []))
      .catch(() => {});
  };

  const loadReport = () => {
    API.get(`/employees/attendance/report?month=${repMonth}&year=${repYear}`)
      .then(r => setReport(r.data.report || []))
      .catch(() => {});
  };

  useEffect(() => { loadAll(); }, []);
  useEffect(() => { loadReport(); }, [repMonth, repYear]);

  /* ── Trouver statut présence d'un employé ── */
  const getStatus = (empId) => {
    const rec = attendance.find(a => a.id === empId);
    return rec ? rec.status : null;
  };
  const getCheckIn = (empId) => {
    const rec = attendance.find(a => a.id === empId);
    return rec?.check_in_time || null;
  };

  /* ── Marquer présence depuis carte ── */
  const markFromCard = async (empId, status) => {
    try {
      await API.post(`/employees/${empId}/attendance`, { status });
      toast.success(status === 'present' ? '✅ Présence marquée !' : '❌ Absence enregistrée');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    }
  };

  /* ── Pointage manuel (saisie ID + statut) ── */
  const handleManualSubmit = async () => {
    if (!manualForm.employeeId) return toast.error('Sélectionnez un employé');
    setLoading(true);
    try {
      await API.post(`/employees/${manualForm.employeeId}/attendance`, { status: 'present' });
      toast.success('✅ Présence enregistrée avec succès !');
      setManualForm({ employeeId: '', note: '' });
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors du pointage');
    } finally {
      setLoading(false);
    }
  };

  /* ── Stats du jour ── */
  const presentCount = attendance.filter(a => a.status === 'present').length;
  const absentCount  = employees.length - presentCount;

  /* ── Rapport stats ── */
  const totalJours = report.reduce((s, r) => s + (r.jours_present || 0), 0);

  return (
    <div style={S.page}>

      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.title}>📅 Gestion des Présences</h1>
          <p style={S.subtitle}>Pointage manuel et suivi des présences employés</p>
        </div>
        <div style={S.dateBadge}>📆 {today}</div>
      </div>

      {/* ── Résumé du jour ── */}
      <div style={S.summaryRow}>
        <div style={S.statPill('#63e08a')}>
          <span style={S.statPillVal('#63e08a')}>{presentCount}</span>
          <span style={S.statPillLabel}>Présents aujourd'hui</span>
        </div>
        <div style={S.statPill('#e05252')}>
          <span style={S.statPillVal('#e05252')}>{absentCount}</span>
          <span style={S.statPillLabel}>Absents / Non pointés</span>
        </div>
        <div style={S.statPill('#a8e063')}>
          <span style={S.statPillVal('#a8e063')}>{employees.length}</span>
          <span style={S.statPillLabel}>Total employés</span>
        </div>
        <div style={S.statPill('#63c8e0')}>
          <span style={S.statPillVal('#63c8e0')}>
            {employees.length > 0 ? Math.round((presentCount / employees.length) * 100) : 0}%
          </span>
          <span style={S.statPillLabel}>Taux de présence</span>
        </div>
      </div>

      {/* ── Section pointage manuel ── */}
      <div style={S.section}>
        <div style={S.sectionTitle}>
          <span>✍️</span> Pointage Manuel — Saisie Employé
        </div>
        <p style={{ color: '#7a8a7a', fontSize: '0.83rem', marginBottom: '1.25rem', marginTop: '-0.5rem' }}>
          Sélectionnez un employé dans la liste pour enregistrer sa présence manuellement.
        </p>
        <div style={S.grid3}>
          <div>
            <label style={S.label}>Employé</label>
            <select
              style={S.select}
              value={manualForm.employeeId}
              onChange={e => setManualForm({ ...manualForm, employeeId: e.target.value })}
            >
              <option value="">— Choisir un employé —</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  #{emp.id} — {emp.full_name} ({emp.role})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={S.label}>Note (optionnel)</label>
            <input
              style={S.input}
              placeholder="Ex: arrivée tardive, télétravail..."
              value={manualForm.note}
              onChange={e => setManualForm({ ...manualForm, note: e.target.value })}
              onFocus={e => (e.target.style.borderColor = '#a8e063')}
              onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
            />
          </div>
          <div>
            <label style={S.label}>&nbsp;</label>
            <button
              style={{ ...S.submitBtn, opacity: loading ? 0.6 : 1 }}
              onClick={handleManualSubmit}
              disabled={loading}
            >
              {loading ? 'Enregistrement...' : '✅ Marquer Présent'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Cartes employés ── */}
      <div style={{ ...S.sectionTitle, marginBottom: '1rem', fontFamily: 'Syne, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: '#f0f2ee' }}>
        👨‍🍳 Pointage Rapide — Employés d'aujourd'hui
      </div>
      <div style={{ color: '#7a8a7a', fontSize: '0.83rem', marginBottom: '1.25rem' }}>
        Cliquez sur ✅ Présent ou ❌ Absent pour chaque employé directement depuis sa carte.
      </div>

      {employees.length === 0 ? (
        <div style={{ color: '#7a8a7a', textAlign: 'center', padding: '2rem', background: '#1c1f1c', borderRadius: '14px', marginBottom: '2rem' }}>
          Aucun employé enregistré
        </div>
      ) : (
        <div style={S.cardsGrid}>
          {employees.map((emp, i) => {
            const color  = COLORS[i % COLORS.length];
            const status = getStatus(emp.id);
            const time   = getCheckIn(emp.id);
            return (
              <div key={emp.id} style={S.card(status)}>
                <div style={S.cardTop}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={S.avatar(color)}>{initials(emp.full_name)}</div>
                    <div>
                      <div style={S.empName}>{emp.full_name}</div>
                      <div style={S.empRole}>{emp.role} — #{emp.id}</div>
                    </div>
                  </div>
                  {status && (
                    <span style={S.badge(status === 'present')}>
                      {status === 'present' ? '✅ Présent' : '❌ Absent'}
                    </span>
                  )}
                </div>

                {time && (
                  <div style={S.empTime}>🕐 Arrivée : {time}</div>
                )}

                <div style={S.cardBtns}>
                  <button
                    style={{ ...S.btnPresent, background: status === 'present' ? '#63e08a30' : '#63e08a15' }}
                    onClick={() => markFromCard(emp.id, 'present')}
                  >
                    ✅ Présent
                  </button>
                  <button
                    style={{ ...S.btnAbsent, background: status === 'absent' ? '#e0524230' : '#e0524215' }}
                    onClick={() => markFromCard(emp.id, 'absent')}
                  >
                    ❌ Absent
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Rapport mensuel ── */}
      <div style={S.section}>
        <div style={S.sectionTitle}>
          <span>📊</span> Rapport Mensuel des Présences
        </div>

        <div style={S.filterRow}>
          <div>
            <label style={{ ...S.label, display: 'inline-block', marginRight: '0.5rem' }}>Mois</label>
            <select
              style={{ ...S.filterInput, minWidth: '140px' }}
              value={repMonth}
              onChange={e => setRepMonth(Number(e.target.value))}
            >
              {monthNames.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ ...S.label, display: 'inline-block', marginRight: '0.5rem' }}>Année</label>
            <select
              style={{ ...S.filterInput, minWidth: '100px' }}
              value={repYear}
              onChange={e => setRepYear(Number(e.target.value))}
            >
              {[2023, 2024, 2025, 2026].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <button style={S.refreshBtn} onClick={loadReport}>🔄 Actualiser</button>
          <span style={{ color: '#7a8a7a', fontSize: '0.83rem', marginLeft: 'auto' }}>
            Total présences ce mois : <strong style={{ color: '#a8e063' }}>{totalJours} jours</strong>
          </span>
        </div>

        <table style={S.table}>
          <thead>
            <tr>
              <th style={S.th}>#</th>
              <th style={S.th}>Employé</th>
              <th style={S.th}>Jours Présent</th>
              <th style={S.th}>Jours Absent</th>
              <th style={S.th}>Taux</th>
              <th style={S.th}>Salaire estimé (DT)</th>
            </tr>
          </thead>
          <tbody>
            {report.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ ...S.td, textAlign: 'center', color: '#7a8a7a' }}>
                  Aucune donnée pour cette période
                </td>
              </tr>
            ) : (
              report.map((r, i) => {
                const total = (r.jours_present || 0) + (r.jours_absent || 0);
                const taux  = total > 0 ? Math.round(((r.jours_present || 0) / total) * 100) : 0;
                // Trouver le daily_rate de l'employé
                const emp   = employees.find(e => e.id === r.id);
                const rate  = emp?.daily_rate || 0;
                const sal   = ((r.jours_present || 0) * rate).toFixed(2);

                return (
                  <tr key={r.id || i}>
                    <td style={{ ...S.td, color: '#7a8a7a' }}>#{r.id}</td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <div style={{ ...S.avatar(COLORS[i % COLORS.length]), width: '30px', height: '30px', fontSize: '0.75rem' }}>
                          {initials(r.full_name)}
                        </div>
                        {r.full_name}
                      </div>
                    </td>
                    <td style={{ ...S.td, color: '#63e08a', fontWeight: 700 }}>
                      {r.jours_present || 0}
                    </td>
                    <td style={{ ...S.td, color: '#e05252' }}>
                      {r.jours_absent || 0}
                    </td>
                    <td style={S.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ background: '#2a2f2a', borderRadius: '10px', height: '6px', width: '60px', overflow: 'hidden', flexShrink: 0 }}>
                          <div style={{ height: '100%', width: `${taux}%`, background: taux >= 80 ? '#63e08a' : taux >= 50 ? '#e0c863' : '#e05252', borderRadius: '10px' }} />
                        </div>
                        <span style={{ color: taux >= 80 ? '#63e08a' : taux >= 50 ? '#e0c863' : '#e05252', fontWeight: 600, fontSize: '0.83rem' }}>{taux}%</span>
                      </div>
                    </td>
                    <td style={{ ...S.td, color: '#a8e063', fontWeight: 700, fontFamily: 'Syne, sans-serif' }}>
                      {rate > 0 ? `${sal} DT` : <span style={{ color: '#7a8a7a', fontWeight: 400, fontFamily: 'DM Sans, sans-serif' }}>N/A</span>}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}