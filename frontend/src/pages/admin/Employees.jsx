import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const styles = {
  page: { minHeight: '100vh', background: '#0e0f0e', padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  title: { fontFamily: 'Syne, sans-serif', fontSize: '2rem', fontWeight: 800, color: '#f0f2ee' },
  addBtn: {
    background: '#a8e063', color: '#0e0f0e', border: 'none', borderRadius: '10px',
    padding: '12px 20px', fontWeight: 700, cursor: 'pointer', fontFamily: 'Syne, sans-serif',
  },
  form: { background: '#1c1f1c', border: '1px solid #2a2f2a', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem' },
  formTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0f2ee', marginBottom: '1.2rem', fontSize: '1.1rem' },
  grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' },
  label: { display: 'block', color: '#7a8a7a', fontSize: '0.8rem', marginBottom: '5px', fontWeight: 500 },
  input: {
    width: '100%', background: '#0e0f0e', border: '1px solid #2a2f2a', borderRadius: '8px',
    padding: '10px 14px', color: '#f0f2ee', fontSize: '0.9rem', marginBottom: '1rem', outline: 'none', fontFamily: 'DM Sans, sans-serif',
  },
  submitBtn: { background: '#a8e063', color: '#0e0f0e', border: 'none', borderRadius: '8px', padding: '11px 24px', fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  cancelBtn: { background: 'transparent', color: '#7a8a7a', border: '1px solid #2a2f2a', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', marginLeft: '0.75rem' },
  table: { width: '100%', background: '#1c1f1c', border: '1px solid #2a2f2a', borderRadius: '12px', overflow: 'hidden', borderCollapse: 'collapse', marginBottom: '3rem' },
  th: { background: '#161816', padding: '12px 16px', textAlign: 'left', color: '#7a8a7a', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid #2a2f2a' },
  td: { padding: '12px 16px', color: '#f0f2ee', fontSize: '0.9rem', borderBottom: '1px solid #2a2f2a' },
  deleteBtn: { background: 'transparent', color: '#e05252', border: '1px solid #e05252', borderRadius: '6px', padding: '5px 10px', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'DM Sans, sans-serif' },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontSize: '1.2rem', fontWeight: 700, color: '#f0f2ee', marginBottom: '1rem' },
};

const emptyForm = { full_name: '', email: '', password: '', phone: '', role: 'employee' };

export default function AdminEmployees() {
  const [employees, setEmployees]   = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState(emptyForm);
  const [loading, setLoading]       = useState(false);

  const loadData = () => {
    API.get('/employees/').then(res => setEmployees(res.data)).catch(() => {});
    API.get('/attendance/today').then(res => setAttendance(res.data.attendance || [])).catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/employees/', form);
      toast.success('Employé ajouté ! ✅');
      setForm(emptyForm);
      setShowForm(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet employé ?')) return;
    try {
      await API.delete(`/employees/${id}`);
      toast.success('Employé supprimé');
      loadData();
    } catch { toast.error('Erreur'); }
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>👨‍🍳 Gestion Employés</h1>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Annuler' : '+ Ajouter employé'}
        </button>
      </div>

      {showForm && (
        <div style={styles.form}>
          <div style={styles.formTitle}>Nouvel employé</div>
          <form onSubmit={handleSubmit}>
            <div style={styles.grid3}>
              <div>
                <label style={styles.label}>Nom complet</label>
                <input style={styles.input} name="full_name" value={form.full_name} onChange={handleChange} required placeholder="Nom complet"
                  onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
              </div>
              <div>
                <label style={styles.label}>Email</label>
                <input style={styles.input} name="email" type="email" value={form.email} onChange={handleChange} required placeholder="email@example.com"
                  onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
              </div>
              <div>
                <label style={styles.label}>Mot de passe</label>
                <input style={styles.input} name="password" type="password" value={form.password} onChange={handleChange} required placeholder="••••••"
                  onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
              </div>
            </div>
            <div style={styles.grid3}>
              <div>
                <label style={styles.label}>Téléphone</label>
                <input style={styles.input} name="phone" value={form.phone} onChange={handleChange} placeholder="+216 XX XXX XXX"
                  onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
              </div>
            </div>
            <button style={styles.submitBtn} type="submit" disabled={loading}>
              {loading ? 'Ajout...' : '✅ Ajouter'}
            </button>
            <button style={styles.cancelBtn} type="button" onClick={() => setShowForm(false)}>Annuler</button>
          </form>
        </div>
      )}

      {/* Liste employés */}
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>#</th>
            <th style={styles.th}>Nom</th>
            <th style={styles.th}>Email</th>
            <th style={styles.th}>Téléphone</th>
            <th style={styles.th}>Rôle</th>
            <th style={styles.th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(e => (
            <tr key={e.id}>
              <td style={styles.td}>#{e.id}</td>
              <td style={styles.td}>{e.full_name}</td>
              <td style={styles.td}>{e.email}</td>
              <td style={styles.td}>{e.phone || '—'}</td>
              <td style={styles.td}>{e.role}</td>
              <td style={styles.td}>
                <button style={styles.deleteBtn} onClick={() => handleDelete(e.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Présences du jour */}
      <div style={styles.sectionTitle}>📅 Présences aujourd'hui</div>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Employé</th>
            <th style={styles.th}>Statut</th>
            <th style={styles.th}>Heure d'arrivée</th>
          </tr>
        </thead>
        <tbody>
          {attendance.map(a => (
            <tr key={a.id}>
              <td style={styles.td}>{a.full_name}</td>
              <td style={styles.td}>
                <span style={{ color: a.status === 'present' ? '#63e08a' : '#e05252', fontWeight: 600 }}>
                  {a.status === 'present' ? '✅ Présent' : '❌ Absent'}
                </span>
              </td>
              <td style={{...styles.td, color: '#7a8a7a'}}>{a.check_in_time || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}