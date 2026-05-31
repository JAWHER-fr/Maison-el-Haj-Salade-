import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';

const S = {
  page: {
    minHeight: '100vh', background: '#0e0f0e',
    padding: '2rem', maxWidth: '700px', margin: '0 auto',
    fontFamily: 'DM Sans, sans-serif',
  },
  backBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
    background: 'transparent', color: '#7a8a7a', border: '1px solid #2a2f2a',
    borderRadius: '8px', padding: '8px 16px', cursor: 'pointer',
    fontSize: '0.85rem', fontFamily: 'DM Sans, sans-serif', marginBottom: '1.5rem',
    transition: 'color 0.2s',
  },
  header: { marginBottom: '2rem' },
  title: {
    fontFamily: 'Syne, sans-serif', fontSize: '2rem',
    fontWeight: 800, color: '#f0f2ee', marginBottom: '0.3rem',
  },
  subtitle: { color: '#7a8a7a', fontSize: '0.88rem' },

  /* Avatar zone */
  avatarZone: {
    display: 'flex', alignItems: 'center', gap: '1.5rem',
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '14px', padding: '1.5rem', marginBottom: '1.5rem',
  },
  avatar: {
    width: '70px', height: '70px', borderRadius: '16px',
    background: '#a8e06320', border: '1px solid #a8e06340',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'Syne, sans-serif', fontWeight: 800,
    fontSize: '1.6rem', color: '#a8e063', flexShrink: 0,
  },
  avatarName: {
    fontFamily: 'Syne, sans-serif', fontSize: '1.3rem',
    fontWeight: 700, color: '#f0f2ee',
  },
  avatarRole: {
    background: '#a8e06315', color: '#a8e063',
    border: '1px solid #a8e06330', borderRadius: '20px',
    padding: '3px 12px', fontSize: '0.75rem',
    fontWeight: 600, display: 'inline-block', marginTop: '4px',
  },

  /* Section card */
  card: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '14px', padding: '1.5rem', marginBottom: '1.25rem',
  },
  cardTitle: {
    fontFamily: 'Syne, sans-serif', fontWeight: 700,
    color: '#f0f2ee', fontSize: '1rem',
    marginBottom: '1.25rem', display: 'flex',
    alignItems: 'center', gap: '0.5rem',
  },

  /* Form */
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  group: { marginBottom: '1rem' },
  label: {
    display: 'block', color: '#7a8a7a', fontSize: '0.75rem',
    marginBottom: '5px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em',
  },
  input: {
    width: '100%', background: '#0e0f0e', border: '1px solid #2a2f2a',
    borderRadius: '8px', padding: '10px 14px', color: '#f0f2ee',
    fontSize: '0.9rem', outline: 'none', fontFamily: 'DM Sans, sans-serif',
    boxSizing: 'border-box', transition: 'border 0.15s',
  },
  inputDisabled: {
    width: '100%', background: '#161816', border: '1px solid #1c1f1c',
    borderRadius: '8px', padding: '10px 14px', color: '#4a5a4a',
    fontSize: '0.9rem', outline: 'none', fontFamily: 'DM Sans, sans-serif',
    boxSizing: 'border-box', cursor: 'not-allowed',
  },
  disabledNote: { color: '#4a5a4a', fontSize: '0.72rem', marginTop: '4px' },
  saveBtn: {
    background: '#a8e063', color: '#0e0f0e', border: 'none',
    borderRadius: '8px', padding: '10px 24px', fontWeight: 700,
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem',
    marginTop: '0.5rem',
  },
  dangerBtn: {
    background: 'transparent', color: '#e05252', border: '1px solid #e0525240',
    borderRadius: '8px', padding: '10px 24px', fontWeight: 600,
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem',
    marginTop: '0.5rem',
  },
};

const initials = (n) => n ? n.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase() : '?';

export default function Profile() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const [profile, setProfile]   = useState({ full_name: '', email: '', phone: '', address: '' });
  const [editing, setEditing]   = useState(false);
  const [form, setForm]         = useState({});
  const [loading, setLoading]   = useState(false);

  const [pwdForm, setPwdForm]   = useState({ old: '', new: '', confirm: '' });
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    const endpoint = user.role === 'admin'
      ? `/auth/profile/admin/${user.id}`
      : `/auth/profile/client/${user.id}`;
    API.get(endpoint)
      .then(r => { setProfile(r.data.profile); setForm(r.data.profile); })
      .catch(() => toast.error('Erreur chargement profil'));
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const endpoint = user.role === 'admin'
        ? `/auth/profile/admin/${user.id}`
        : `/auth/profile/client/${user.id}`;
      const res = await API.put(endpoint, {
        full_name: form.full_name,
        email:     form.email,
        phone:     form.phone,
      });
      setProfile(res.data.profile);
      setForm(res.data.profile);
      // Mettre à jour localStorage
      const updated = { ...user, full_name: res.data.profile.full_name, email: res.data.profile.email };
      localStorage.setItem('user', JSON.stringify(updated));
      window.dispatchEvent(new Event('storage'));
      toast.success('✅ Profil mis à jour !');
      setEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally { setLoading(false); }
  };

  const handleChangePassword = async () => {
    if (!pwdForm.old || !pwdForm.new || !pwdForm.confirm)
      return toast.error('Remplissez tous les champs');
    if (pwdForm.new !== pwdForm.confirm)
      return toast.error('Les mots de passe ne correspondent pas');
    if (pwdForm.new.length < 6)
      return toast.error('Minimum 6 caractères');

    setPwdLoading(true);
    try {
      await API.post('/auth/change-password', {
        user_id:      user.id,
        role:         user.role,
        old_password: pwdForm.old,
        new_password: pwdForm.new,
      });
      toast.success('✅ Mot de passe modifié !');
      setPwdForm({ old: '', new: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally { setPwdLoading(false); }
  };

  const dashPath = user?.role === 'admin' ? '/admin' : '/';

  return (
    <div style={S.page}>

      {/* Bouton retour dashboard */}
      <button style={S.backBtn} onClick={() => navigate(dashPath)}>
        ← Retour au {user?.role === 'admin' ? 'Dashboard' : 'catalogue'}
      </button>

      <div style={S.header}>
        <h1 style={S.title}>👤 Mon Profil</h1>
        <p style={S.subtitle}>Gérez vos informations personnelles et votre mot de passe</p>
      </div>

      {/* Avatar */}
      <div style={S.avatarZone}>
        <div style={S.avatar}>{initials(profile.full_name)}</div>
        <div>
          <div style={S.avatarName}>{profile.full_name || '—'}</div>
          <div style={S.avatarRole}>
            {user?.role === 'admin' ? '👑 Administrateur' : '👤 Client'}
          </div>
          <div style={{ color: '#7a8a7a', fontSize: '0.82rem', marginTop: '4px' }}>
            {profile.email}
          </div>
        </div>
      </div>

      {/* Informations */}
      <div style={S.card}>
        <div style={S.cardTitle}>
          📋 Informations personnelles
          {!editing && (
            <button
              style={{ marginLeft: 'auto', background: 'transparent', color: '#a8e063',
                border: '1px solid #a8e06340', borderRadius: '6px', padding: '4px 12px',
                cursor: 'pointer', fontSize: '0.78rem', fontFamily: 'DM Sans, sans-serif' }}
              onClick={() => setEditing(true)}
            >
              ✏️ Modifier
            </button>
          )}
        </div>

        <div style={S.grid2}>
          <div style={S.group}>
            <label style={S.label}>Nom complet</label>
            {editing
              ? <input style={S.input} value={form.full_name || ''}
                  onChange={e => setForm({...form, full_name: e.target.value})}
                  onFocus={e => (e.target.style.borderColor='#a8e063')}
                  onBlur={e => (e.target.style.borderColor='#2a2f2a')} />
              : <div style={{ color: '#f0f2ee', padding: '10px 0', fontSize: '0.9rem' }}>{profile.full_name || '—'}</div>
            }
          </div>

          <div style={S.group}>
            <label style={S.label}>Email</label>
            {editing
              ? <input style={S.input} type="email" value={form.email || ''}
                  onChange={e => setForm({...form, email: e.target.value})}
                  onFocus={e => (e.target.style.borderColor='#a8e063')}
                  onBlur={e => (e.target.style.borderColor='#2a2f2a')} />
              : <div style={{ color: '#f0f2ee', padding: '10px 0', fontSize: '0.9rem' }}>{profile.email || '—'}</div>
            }
          </div>

          <div style={S.group}>
            <label style={S.label}>Téléphone</label>
            {editing
              ? <input style={S.input} value={form.phone || ''}
                  onChange={e => setForm({...form, phone: e.target.value})}
                  onFocus={e => (e.target.style.borderColor='#a8e063')}
                  onBlur={e => (e.target.style.borderColor='#2a2f2a')} />
              : <div style={{ color: '#f0f2ee', padding: '10px 0', fontSize: '0.9rem' }}>{profile.phone || '—'}</div>
            }
          </div>

          {/* Adresse — lecture seule pour les clients, cachée pour admins */}
          {user?.role === 'client' && (
            <div style={S.group}>
              <label style={S.label}>Adresse</label>
              <input style={S.inputDisabled} value={profile.address || ''} disabled />
              <div style={S.disabledNote}>🔒 L'adresse ne peut pas être modifiée</div>
            </div>
          )}
        </div>

        {editing && (
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button style={{ ...S.saveBtn, opacity: loading ? 0.6 : 1 }} onClick={handleSave} disabled={loading}>
              {loading ? 'Enregistrement...' : '✅ Enregistrer'}
            </button>
            <button style={S.dangerBtn} onClick={() => { setEditing(false); setForm(profile); }}>
              Annuler
            </button>
          </div>
        )}
      </div>

      {/* Changer mot de passe */}
      <div style={S.card}>
        <div style={S.cardTitle}>🔑 Changer le mot de passe</div>

        <div style={S.group}>
          <label style={S.label}>Mot de passe actuel</label>
          <input style={S.input} type="password" placeholder="••••••••"
            value={pwdForm.old} onChange={e => setPwdForm({...pwdForm, old: e.target.value})}
            onFocus={e => (e.target.style.borderColor='#a8e063')}
            onBlur={e => (e.target.style.borderColor='#2a2f2a')} />
        </div>

        <div style={S.grid2}>
          <div style={S.group}>
            <label style={S.label}>Nouveau mot de passe</label>
            <input style={S.input} type="password" placeholder="Min 6 caractères"
              value={pwdForm.new} onChange={e => setPwdForm({...pwdForm, new: e.target.value})}
              onFocus={e => (e.target.style.borderColor='#a8e063')}
              onBlur={e => (e.target.style.borderColor='#2a2f2a')} />
          </div>
          <div style={S.group}>
            <label style={S.label}>Confirmer</label>
            <input style={S.input} type="password" placeholder="Répéter"
              value={pwdForm.confirm} onChange={e => setPwdForm({...pwdForm, confirm: e.target.value})}
              onFocus={e => (e.target.style.borderColor='#a8e063')}
              onBlur={e => (e.target.style.borderColor='#2a2f2a')} />
          </div>
        </div>
        {pwdForm.new && pwdForm.confirm && pwdForm.new !== pwdForm.confirm && (
          <div style={{ color: '#e05252', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
            ❌ Les mots de passe ne correspondent pas
          </div>
        )}
        <button
          style={{ ...S.saveBtn, opacity: pwdLoading ? 0.6 : 1 }}
          onClick={handleChangePassword} disabled={pwdLoading}
        >
          {pwdLoading ? 'Modification...' : '🔑 Changer le mot de passe'}
        </button>
      </div>

    </div>
  );
}