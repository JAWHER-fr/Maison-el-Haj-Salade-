import React, { useState, useEffect, useCallback } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

/* ══════════════════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════════════════ */
const S = {
  page: {
    minHeight: '100vh',
    background: '#0e0f0e',
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
    fontFamily: 'DM Sans, sans-serif',
  },
  header: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '2rem',
  },
  title: {
    fontFamily: 'Syne, sans-serif', fontSize: '2rem',
    fontWeight: 800, color: '#f0f2ee', marginBottom: '0.3rem',
  },
  subtitle: { color: '#7a8a7a', fontSize: '0.88rem' },

  /* Filter bar */
  filterBar: {
    display: 'flex', gap: '0.75rem', alignItems: 'center',
    marginBottom: '1.5rem', flexWrap: 'wrap',
  },
  select: {
    background: '#1c1f1c', border: '1px solid #2a2f2a', borderRadius: '8px',
    padding: '9px 14px', color: '#f0f2ee', fontSize: '0.88rem',
    outline: 'none', fontFamily: 'DM Sans, sans-serif', cursor: 'pointer',
  },
  refreshBtn: {
    background: 'transparent', color: '#7a8a7a', border: '1px solid #2a2f2a',
    borderRadius: '8px', padding: '9px 16px', cursor: 'pointer',
    fontSize: '0.85rem', fontFamily: 'DM Sans, sans-serif',
  },

  /* Summary cards */
  summaryGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px,1fr))',
    gap: '1rem', marginBottom: '2rem',
  },
  summaryCard: (color) => ({
    background: '#1c1f1c', border: `1px solid ${color}30`,
    borderRadius: '14px', padding: '1.25rem',
  }),
  summaryVal: (color) => ({
    fontFamily: 'Syne, sans-serif', fontSize: '1.8rem',
    fontWeight: 800, color, lineHeight: 1, marginBottom: '0.3rem',
  }),
  summaryLabel: { color: '#7a8a7a', fontSize: '0.78rem' },

  /* Employee list */
  empList: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' },
  empRow: (selected) => ({
    background: selected ? '#1c1f1c' : '#161816',
    border: `1px solid ${selected ? '#a8e06360' : '#2a2f2a'}`,
    borderRadius: '12px', padding: '1rem 1.25rem',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    cursor: 'pointer', transition: 'all 0.15s',
  }),
  empInfo: { display: 'flex', alignItems: 'center', gap: '0.9rem' },
  avatar: (color) => ({
    width: '40px', height: '40px', borderRadius: '10px',
    background: `${color}20`, border: `1px solid ${color}40`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: '0.9rem', color,
    fontFamily: 'Syne, sans-serif', flexShrink: 0,
  }),
  empName: {
    color: '#f0f2ee', fontWeight: 600, fontSize: '0.95rem',
    fontFamily: 'Syne, sans-serif',
  },
  empRole: { color: '#7a8a7a', fontSize: '0.78rem', marginTop: '2px' },
  empMeta: { display: 'flex', gap: '1.5rem', alignItems: 'center' },
  metaItem: { textAlign: 'right' },
  metaVal: (color) => ({
    fontFamily: 'Syne, sans-serif', fontWeight: 700,
    fontSize: '1rem', color,
  }),
  metaLabel: { color: '#7a8a7a', fontSize: '0.72rem' },
  editRateBtn: {
    background: 'transparent', color: '#7a8a7a',
    border: '1px solid #2a2f2a', borderRadius: '6px',
    padding: '5px 10px', cursor: 'pointer', fontSize: '0.75rem',
    fontFamily: 'DM Sans, sans-serif',
  },

  /* Detail panel */
  panel: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '16px', padding: '1.75rem', marginBottom: '2rem',
  },
  panelTitle: {
    fontFamily: 'Syne, sans-serif', fontSize: '1.1rem',
    fontWeight: 700, color: '#f0f2ee',
    marginBottom: '1.5rem', display: 'flex',
    alignItems: 'center', gap: '0.5rem',
  },

  /* Calendar */
  calGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '6px', marginBottom: '1.5rem',
  },
  calHeader: {
    textAlign: 'center', color: '#7a8a7a',
    fontSize: '0.72rem', fontWeight: 700,
    padding: '6px 0', textTransform: 'uppercase',
  },
  calDay: (status) => {
    const configs = {
      present: { bg: '#63e08a20', border: '#63e08a50', color: '#63e08a' },
      absent:  { bg: '#e0524215', border: '#e0524240', color: '#e05252' },
      weekend: { bg: '#2a2f2a20', border: '#2a2f2a', color: '#3a4a3a' },
      future:  { bg: '#1c1f1c',   border: '#2a2f2a',  color: '#4a5a4a' },
    };
    const c = configs[status] || configs.future;
    return {
      background: c.bg, border: `1px solid ${c.border}`,
      borderRadius: '8px', padding: '8px 4px',
      textAlign: 'center', minHeight: '52px',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '2px',
    };
  },
  calDayNum: (status) => {
    const colors = { present: '#63e08a', absent: '#e05252', weekend: '#3a4a3a', future: '#4a5a4a' };
    return {
      fontFamily: 'Syne, sans-serif', fontWeight: 700,
      fontSize: '0.9rem', color: colors[status] || colors.future,
    };
  },
  calDayLabel: (status) => {
    const colors = { present: '#63e08a99', absent: '#e0525299', weekend: '#2a2f2a', future: '#2a2f2a' };
    return { fontSize: '0.6rem', color: colors[status] || colors.future };
  },
  calDayTime: { fontSize: '0.55rem', color: '#63e08a80' },

  /* Salary breakdown */
  salaryBox: {
    background: '#161816', border: '1px solid #2a2f2a',
    borderRadius: '12px', padding: '1.25rem',
    display: 'flex', flexDirection: 'column', gap: '0.75rem',
  },
  salRow: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', paddingBottom: '0.5rem',
    borderBottom: '1px solid #2a2f2a',
  },
  salRowLast: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: '0.25rem',
  },
  salLabel: { color: '#7a8a7a', fontSize: '0.85rem' },
  salVal: (color) => ({
    fontFamily: 'Syne, sans-serif', fontWeight: 700,
    fontSize: '1rem', color,
  }),
  salTotal: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: '#a8e06310', border: '1px solid #a8e06330',
    borderRadius: '10px', padding: '0.9rem 1rem', marginTop: '0.5rem',
  },
  salTotalLabel: {
    fontFamily: 'Syne, sans-serif', fontWeight: 700,
    color: '#f0f2ee', fontSize: '1rem',
  },
  salTotalVal: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800,
    color: '#a8e063', fontSize: '1.4rem',
  },

  /* Advance form */
  advForm: {
    display: 'flex', gap: '0.75rem', alignItems: 'flex-end',
    marginBottom: '1.25rem', flexWrap: 'wrap',
  },
  input: {
    background: '#0e0f0e', border: '1px solid #2a2f2a',
    borderRadius: '8px', padding: '9px 14px',
    color: '#f0f2ee', fontSize: '0.88rem', outline: 'none',
    fontFamily: 'DM Sans, sans-serif',
  },
  label: {
    display: 'block', color: '#7a8a7a', fontSize: '0.75rem',
    marginBottom: '5px', fontWeight: 600, textTransform: 'uppercase',
  },
  addAdvBtn: {
    background: '#e0c863', color: '#0e0f0e', border: 'none',
    borderRadius: '8px', padding: '9px 20px', fontWeight: 700,
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '0.88rem',
  },

  /* Advance list */
  advList: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  advItem: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', background: '#161816',
    border: '1px solid #2a2f2a', borderRadius: '8px',
    padding: '0.7rem 1rem',
  },
  advAmount: {
    fontFamily: 'Syne, sans-serif', fontWeight: 700,
    color: '#e0c863', fontSize: '0.95rem',
  },
  advNote: { color: '#7a8a7a', fontSize: '0.8rem' },
  advDate: { color: '#4a5a4a', fontSize: '0.75rem' },
  delAdvBtn: {
    background: 'transparent', color: '#e05252',
    border: '1px solid #e0525240', borderRadius: '6px',
    padding: '4px 10px', cursor: 'pointer', fontSize: '0.75rem',
    fontFamily: 'DM Sans, sans-serif',
  },

  /* Rate edit modal-inline */
  rateModal: {
    position: 'fixed', inset: 0, background: '#000000cc',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000,
  },
  rateBox: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '16px', padding: '2rem', minWidth: '320px',
  },
  rateTitle: {
    fontFamily: 'Syne, sans-serif', fontWeight: 700,
    color: '#f0f2ee', fontSize: '1.1rem', marginBottom: '1.25rem',
  },
  rateBtns: { display: 'flex', gap: '0.75rem', marginTop: '1.25rem' },
  saveBtn: {
    flex: 1, background: '#a8e063', color: '#0e0f0e',
    border: 'none', borderRadius: '8px', padding: '10px',
    fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
  },
  cancelBtn: {
    flex: 1, background: 'transparent', color: '#7a8a7a',
    border: '1px solid #2a2f2a', borderRadius: '8px', padding: '10px',
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
  },
};

/* ══════════════════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════════════════ */
const COLORS = ['#a8e063','#63c8e0','#e063c8','#e0c863','#63e0a8','#e08a63','#8a63e0'];
const MONTH_NAMES = ['Janvier','Février','Mars','Avril','Mai','Juin',
                     'Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const DAY_HEADERS = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];

const initials = (n) => n ? n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() : '?';

const fmt2 = (n) => parseFloat(n || 0).toFixed(2);

/* ══════════════════════════════════════════════════════════
   COMPONENT
══════════════════════════════════════════════════════════ */
export default function AdminSalary() {
  const now = new Date();
  const [month, setMonth]         = useState(now.getMonth() + 1);
  const [year, setYear]           = useState(now.getFullYear());

  const [salaries, setSalaries]   = useState([]);   // résumé tous les employés
  const [selected, setSelected]   = useState(null); // employé sélectionné
  const [detail, setDetail]       = useState(null); // détail calendrier + avances

  const [advForm, setAdvForm]     = useState({ amount: '', note: '' });
  const [loadingAdv, setLoadingAdv] = useState(false);

  const [rateModal, setRateModal] = useState(null); // { id, name, rate }
  const [newRate, setNewRate]     = useState('');

  /* ── Chargement résumé ── */
  const loadSalaries = useCallback(() => {
    API.get(`/salary/all?month=${month}&year=${year}`)
      .then(r => setSalaries(r.data.salaries || []))
      .catch(() => {});
  }, [month, year]);

  useEffect(() => { loadSalaries(); setSelected(null); setDetail(null); }, [loadSalaries]);

  /* ── Chargement détail employé ── */
  const loadDetail = (empId) => {
    API.get(`/salary/employee/${empId}?month=${month}&year=${year}`)
      .then(r => setDetail(r.data))
      .catch(() => toast.error('Erreur chargement détail'));
  };

  const handleSelectEmp = (emp) => {
    if (selected?.id === emp.id) {
      setSelected(null); setDetail(null);
    } else {
      setSelected(emp);
      loadDetail(emp.id);
    }
  };

  /* ── Ajouter avance ── */
  const handleAddAdvance = async () => {
    if (!advForm.amount || isNaN(advForm.amount)) return toast.error('Montant invalide');
    setLoadingAdv(true);
    try {
      await API.post('/salary/advances', {
        employee_id: selected.id,
        amount: parseFloat(advForm.amount),
        note: advForm.note,
      });
      toast.success(`✅ Avance de ${advForm.amount} DT enregistrée`);
      setAdvForm({ amount: '', note: '' });
      loadDetail(selected.id);
      loadSalaries();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally { setLoadingAdv(false); }
  };

  /* ── Supprimer avance ── */
  const handleDeleteAdvance = async (advId) => {
    if (!window.confirm('Supprimer cette avance ?')) return;
    try {
      await API.delete(`/salary/advances/${advId}`);
      toast.success('Avance supprimée');
      loadDetail(selected.id);
      loadSalaries();
    } catch { toast.error('Erreur'); }
  };

  /* ── Modifier tarif journalier ── */
  const handleSaveRate = async () => {
    if (!newRate || isNaN(newRate)) return toast.error('Tarif invalide');
    try {
      await API.put(`/salary/rate/${rateModal.id}`, { daily_rate: parseFloat(newRate) });
      toast.success(`✅ Tarif mis à jour : ${newRate} DT/jour`);
      setRateModal(null);
      loadSalaries();
      if (selected?.id === rateModal.id) loadDetail(rateModal.id);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    }
  };

  /* ── Stats globales ── */
  const totalBrut    = salaries.reduce((s, e) => s + (e.salaire_brut || 0), 0);
  const totalAvances = salaries.reduce((s, e) => s + (e.total_advances || 0), 0);
  const totalReste   = salaries.reduce((s, e) => s + (e.reste_a_payer || 0), 0);
  const totalJours   = salaries.reduce((s, e) => s + (e.jours_present || 0), 0);

  /* ── Calendrier : construire les cellules avec décalage ── */
  const buildCalCells = (calDays) => {
    if (!calDays || calDays.length === 0) return [];
    // Premier jour du mois → quel jour de semaine ? (0=lun…6=dim)
    const firstDate = new Date(calDays[0].date);
    const firstWeekday = (firstDate.getDay() + 6) % 7; // convertir dim=0 → lun=0
    const cells = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null); // cases vides
    calDays.forEach(d => cells.push(d));
    return cells;
  };

  /* ══════════════════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════════════════ */
  return (
    <div style={S.page}>

      {/* ── Header ── */}
      <div style={S.header}>
        <div>
          <h1 style={S.title}>💰 Salaires & Avances</h1>
          <p style={S.subtitle}>Suivi mensuel des présences, calcul automatique, gestion des avances</p>
        </div>
      </div>

      {/* ── Filtres ── */}
      <div style={S.filterBar}>
        <div>
          <label style={S.label}>Mois</label>
          <select style={S.select} value={month} onChange={e => setMonth(Number(e.target.value))}>
            {MONTH_NAMES.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
        </div>
        <div>
          <label style={S.label}>Année</label>
          <select style={S.select} value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div style={{ marginTop: '20px' }}>
          <button style={S.refreshBtn} onClick={loadSalaries}>🔄 Actualiser</button>
        </div>
        <div style={{ marginLeft: 'auto', marginTop: '20px', color: '#7a8a7a', fontSize: '0.83rem' }}>
          Période : <strong style={{ color: '#f0f2ee' }}>{MONTH_NAMES[month-1]} {year}</strong>
        </div>
      </div>

      {/* ── Résumé global ── */}
      <div style={S.summaryGrid}>
        {[
          { label: 'Total jours travaillés', val: totalJours + ' j',        color: '#63c8e0' },
          { label: 'Masse salariale brute',  val: fmt2(totalBrut) + ' DT',  color: '#a8e063' },
          { label: 'Total avances données',  val: fmt2(totalAvances) + ' DT', color: '#e0c863' },
          { label: 'Reste à payer total',    val: fmt2(totalReste) + ' DT', color: '#e063c8' },
        ].map((s, i) => (
          <div key={i} style={S.summaryCard(s.color)}>
            <div style={S.summaryVal(s.color)}>{s.val}</div>
            <div style={S.summaryLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Liste employés ── */}
      <div style={{ ...S.panelTitle, fontSize: '1rem', marginBottom: '1rem' }}>
        👨‍🍳 Employés — cliquer pour voir le détail
      </div>

      <div style={S.empList}>
        {salaries.length === 0 && (
          <div style={{ color: '#7a8a7a', textAlign: 'center', padding: '2rem',
            background: '#1c1f1c', borderRadius: '12px' }}>
            Aucun employé enregistré
          </div>
        )}
        {salaries.map((emp, i) => {
          const color    = COLORS[i % COLORS.length];
          const isSel    = selected?.id === emp.id;
          const reste    = parseFloat(emp.reste_a_payer || 0);
          const resteClr = reste <= 0 ? '#63e08a' : '#a8e063';

          return (
            <div key={emp.id}>
              <div style={S.empRow(isSel)} onClick={() => handleSelectEmp(emp)}>
                <div style={S.empInfo}>
                  <div style={S.avatar(color)}>{initials(emp.full_name)}</div>
                  <div>
                    <div style={S.empName}>{emp.full_name}</div>
                    <div style={S.empRole}>{emp.role}</div>
                  </div>
                </div>

                <div style={S.empMeta}>
                  <div style={S.metaItem}>
                    <div style={S.metaVal('#63c8e0')}>{emp.jours_present} j</div>
                    <div style={S.metaLabel}>Jours présent</div>
                  </div>
                  <div style={S.metaItem}>
                    <div style={S.metaVal('#a8e063')}>{fmt2(emp.salaire_brut)} DT</div>
                    <div style={S.metaLabel}>Salaire brut</div>
                  </div>
                  <div style={S.metaItem}>
                    <div style={S.metaVal('#e0c863')}>-{fmt2(emp.total_advances)} DT</div>
                    <div style={S.metaLabel}>Avances</div>
                  </div>
                  <div style={S.metaItem}>
                    <div style={S.metaVal(resteClr)}>{fmt2(reste)} DT</div>
                    <div style={S.metaLabel}>Reste à payer</div>
                  </div>
                  <div style={S.metaItem}>
                    <div style={S.metaVal('#7a8a7a')}>{fmt2(emp.daily_rate)} DT</div>
                    <div style={S.metaLabel}>/ jour</div>
                  </div>
                  <button
                    style={S.editRateBtn}
                    onClick={e => {
                      e.stopPropagation();
                      setRateModal({ id: emp.id, name: emp.full_name, rate: emp.daily_rate });
                      setNewRate(String(emp.daily_rate));
                    }}
                  >
                    ✏️ Tarif
                  </button>
                  <span style={{ color: isSel ? '#a8e063' : '#7a8a7a', fontSize: '1rem' }}>
                    {isSel ? '▲' : '▼'}
                  </span>
                </div>
              </div>

              {/* ── Panneau détail (accordion) ── */}
              {isSel && detail && detail.employee && (
                <div style={{ ...S.panel, marginTop: '4px', borderTopLeftRadius: '4px', borderTopRightRadius: '4px' }}>

                  {/* Titre détail */}
                  <div style={S.panelTitle}>
                    📅 Détail {MONTH_NAMES[month-1]} {year} — {detail.employee.full_name}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem' }}>

                    {/* ── Calendrier ── */}
                    <div>
                      <div style={{ color: '#7a8a7a', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                        Légende :&nbsp;
                        <span style={{ color: '#63e08a' }}>■ Présent</span>&nbsp;&nbsp;
                        <span style={{ color: '#e05252' }}>■ Absent</span>&nbsp;&nbsp;
                        <span style={{ color: '#3a4a3a' }}>■ Weekend</span>
                      </div>

                      {/* En-têtes jours */}
                      <div style={S.calGrid}>
                        {DAY_HEADERS.map(d => (
                          <div key={d} style={S.calHeader}>{d}</div>
                        ))}
                        {buildCalCells(detail.calendar).map((cell, ci) => {
                          if (!cell) return <div key={`e-${ci}`} />;
                          const st = cell.status;
                          return (
                            <div key={cell.date} style={S.calDay(st)}>
                              <span style={S.calDayNum(st)}>{cell.day}</span>
                              <span style={S.calDayLabel(st)}>
                                {st === 'present' ? '✓' : st === 'absent' ? '✗' : st === 'weekend' ? '—' : '·'}
                              </span>
                              {cell.check_in_time && (
                                <span style={S.calDayTime}>{cell.check_in_time.slice(0,5)}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* ── Colonne droite : calcul + avances ── */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                      {/* Calcul salaire */}
                      <div>
                        <div style={{ color: '#7a8a7a', fontSize: '0.75rem', fontWeight: 700,
                          textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
                          Calcul du salaire
                        </div>
                        <div style={S.salaryBox}>
                          <div style={S.salRow}>
                            <span style={S.salLabel}>Jours travaillés</span>
                            <span style={S.salVal('#63c8e0')}>{detail.jours_present} jours</span>
                          </div>
                          <div style={S.salRow}>
                            <span style={S.salLabel}>Tarif journalier</span>
                            <span style={S.salVal('#7a8a7a')}>{fmt2(detail.employee.daily_rate)} DT</span>
                          </div>
                          <div style={S.salRow}>
                            <span style={S.salLabel}>Salaire brut</span>
                            <span style={S.salVal('#a8e063')}>{fmt2(detail.salaire_brut)} DT</span>
                          </div>
                          <div style={S.salRow}>
                            <span style={S.salLabel}>Avances déduites</span>
                            <span style={S.salVal('#e0c863')}>- {fmt2(detail.total_advances)} DT</span>
                          </div>
                          <div style={S.salTotal}>
                            <span style={S.salTotalLabel}>Reste à payer</span>
                            <span style={S.salTotalVal}>{fmt2(detail.reste_a_payer)} DT</span>
                          </div>
                        </div>
                      </div>

                      {/* Formulaire avance */}
                      <div>
                        <div style={{ color: '#7a8a7a', fontSize: '0.75rem', fontWeight: 700,
                          textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
                          Ajouter une avance
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                          <div>
                            <label style={S.label}>Montant (DT)</label>
                            <input
                              style={{ ...S.input, width: '100%', boxSizing: 'border-box' }}
                              type="number" min="1" placeholder="Ex: 50"
                              value={advForm.amount}
                              onChange={e => setAdvForm({ ...advForm, amount: e.target.value })}
                              onFocus={e => (e.target.style.borderColor = '#e0c863')}
                              onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
                            />
                          </div>
                          <div>
                            <label style={S.label}>Note (optionnel)</label>
                            <input
                              style={{ ...S.input, width: '100%', boxSizing: 'border-box' }}
                              placeholder="Ex: avance sur salaire..."
                              value={advForm.note}
                              onChange={e => setAdvForm({ ...advForm, note: e.target.value })}
                              onFocus={e => (e.target.style.borderColor = '#e0c863')}
                              onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
                            />
                          </div>
                          <button
                            style={{ ...S.addAdvBtn, opacity: loadingAdv ? 0.6 : 1 }}
                            onClick={handleAddAdvance}
                            disabled={loadingAdv}
                          >
                            {loadingAdv ? 'Enregistrement...' : '💵 Donner avance'}
                          </button>
                        </div>
                      </div>

                      {/* Liste avances */}
                      {detail.advances && detail.advances.length > 0 && (
                        <div>
                          <div style={{ color: '#7a8a7a', fontSize: '0.75rem', fontWeight: 700,
                            textTransform: 'uppercase', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
                            Avances ce mois ({detail.advances.length})
                          </div>
                          <div style={S.advList}>
                            {detail.advances.map(adv => (
                              <div key={adv.id} style={S.advItem}>
                                <div>
                                  <div style={S.advAmount}>{fmt2(adv.amount)} DT</div>
                                  {adv.note && <div style={S.advNote}>{adv.note}</div>}
                                  <div style={S.advDate}>
                                    {new Date(adv.created_at).toLocaleDateString('fr-FR')}
                                  </div>
                                </div>
                                <button style={S.delAdvBtn} onClick={() => handleDeleteAdvance(adv.id)}>
                                  Supprimer
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {detail.advances && detail.advances.length === 0 && (
                        <div style={{ color: '#4a5a4a', fontSize: '0.8rem', textAlign: 'center',
                          padding: '0.75rem', background: '#161816', borderRadius: '8px' }}>
                          Aucune avance ce mois
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Modal tarif journalier ── */}
      {rateModal && (
        <div style={S.rateModal} onClick={() => setRateModal(null)}>
          <div style={S.rateBox} onClick={e => e.stopPropagation()}>
            <div style={S.rateTitle}>✏️ Modifier tarif — {rateModal.name}</div>
            <label style={S.label}>Nouveau tarif journalier (DT)</label>
            <input
              style={{ ...S.input, width: '100%', boxSizing: 'border-box', marginBottom: '0.5rem' }}
              type="number" min="0" step="0.5"
              value={newRate}
              onChange={e => setNewRate(e.target.value)}
              onFocus={e => (e.target.style.borderColor = '#a8e063')}
              onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
              autoFocus
            />
            <div style={{ color: '#7a8a7a', fontSize: '0.78rem', marginBottom: '0.25rem' }}>
              Tarif actuel : <strong style={{ color: '#f0f2ee' }}>{fmt2(rateModal.rate)} DT/jour</strong>
            </div>
            <div style={S.rateBtns}>
              <button style={S.saveBtn} onClick={handleSaveRate}>✅ Enregistrer</button>
              <button style={S.cancelBtn} onClick={() => setRateModal(null)}>Annuler</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}