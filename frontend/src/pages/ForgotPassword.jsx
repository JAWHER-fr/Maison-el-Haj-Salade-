import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';

const S = {
  page: {
    minHeight: '100vh', background: '#0e0f0e',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem',
  },
  card: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '16px', padding: '2.5rem',
    width: '100%', maxWidth: '420px',
  },
  title: {
    fontFamily: 'Syne, sans-serif', fontSize: '1.8rem',
    fontWeight: 800, color: '#f0f2ee', marginBottom: '0.4rem',
  },
  subtitle: { color: '#7a8a7a', fontSize: '0.88rem', marginBottom: '2rem' },
  label: {
    display: 'block', color: '#7a8a7a', fontSize: '0.82rem',
    marginBottom: '6px', fontWeight: 600, textTransform: 'uppercase',
  },
  input: {
    width: '100%', background: '#0e0f0e', border: '1px solid #2a2f2a',
    borderRadius: '10px', padding: '12px 16px', color: '#f0f2ee',
    fontSize: '0.95rem', marginBottom: '1.2rem', outline: 'none',
    fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box', transition: 'border 0.2s',
  },
  btn: {
    width: '100%', background: '#a8e063', color: '#0e0f0e',
    border: 'none', borderRadius: '10px', padding: '13px',
    fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
    fontFamily: 'Syne, sans-serif', marginBottom: '1rem',
  },
  backLink: { color: '#7a8a7a', fontSize: '0.85rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' },
  steps: { display: 'flex', gap: '0.5rem', marginBottom: '2rem' },
  step: (active, done) => ({
    flex: 1, height: '4px', borderRadius: '4px',
    background: done ? '#a8e063' : active ? '#a8e06380' : '#2a2f2a',
    transition: 'background 0.3s',
  }),
  codeGrid: {
    display: 'flex', gap: '0.6rem', justifyContent: 'center', marginBottom: '1.5rem',
  },
  codeInput: {
    width: '48px', height: '56px', textAlign: 'center', fontSize: '1.5rem',
    fontWeight: 800, background: '#0e0f0e', border: '1px solid #2a2f2a',
    borderRadius: '10px', color: '#a8e063', outline: 'none',
    fontFamily: 'Syne, sans-serif',
  },
  successBox: {
    background: '#63e08a15', border: '1px solid #63e08a40',
    borderRadius: '12px', padding: '1.25rem', textAlign: 'center',
    marginBottom: '1.5rem',
  },
};

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep]       = useState(1); // 1=email 2=code 3=new password 4=success
  const [email, setEmail]     = useState('');
  const [code, setCode]       = useState(['','','','','','']);
  const [newPwd, setNewPwd]   = useState('');
  const [confPwd, setConfPwd] = useState('');
  const [loading, setLoading] = useState(false);

  /* ── Étape 1 : envoyer le code ── */
  const handleSendCode = async () => {
    if (!email) return toast.error('Entrez votre email');
    setLoading(true);
    try {
      await API.post('/auth/forgot-password', { email });
      toast.success('📧 Code envoyé ! Vérifiez votre email');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally { setLoading(false); }
  };

  /* ── Étape 2 : vérifier le code ── */
  const handleVerifyCode = async () => {
    const fullCode = code.join('');
    if (fullCode.length < 6) return toast.error('Entrez le code à 6 chiffres');
    setLoading(true);
    try {
      await API.post('/auth/verify-code', { email, code: fullCode });
      toast.success('✅ Code valide !');
      setStep(3);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Code invalide');
    } finally { setLoading(false); }
  };

  /* ── Étape 3 : nouveau mot de passe ── */
  const handleResetPassword = async () => {
    if (!newPwd || !confPwd) return toast.error('Remplissez les deux champs');
    if (newPwd !== confPwd) return toast.error('Les mots de passe ne correspondent pas');
    if (newPwd.length < 6) return toast.error('Minimum 6 caractères');
    setLoading(true);
    try {
      await API.post('/auth/reset-password', {
        email, code: code.join(''), new_password: newPwd
      });
      setStep(4);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally { setLoading(false); }
  };

  /* ── Saisie code digit par digit ── */
  const handleCodeChange = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...code];
    next[i] = val.slice(-1);
    setCode(next);
    if (val && i < 5) document.getElementById(`code-${i+1}`)?.focus();
  };
  const handleCodeKey = (i, e) => {
    if (e.key === 'Backspace' && !code[i] && i > 0)
      document.getElementById(`code-${i-1}`)?.focus();
  };

  return (
    <div style={S.page}>
      <div style={S.card}>

        {/* Barre de progression */}
        <div style={S.steps}>
          {[1,2,3].map(n => (
            <div key={n} style={S.step(step === n, step > n)} />
          ))}
        </div>

        {/* ── Étape 1 : email ── */}
        {step === 1 && (
          <>
            <h1 style={S.title}>🔐 Mot de passe oublié</h1>
            <p style={S.subtitle}>Entrez votre email — vous recevrez un code à 6 chiffres</p>
            <label style={S.label}>Email</label>
            <input
              style={S.input} type="email" placeholder="votre@email.com"
              value={email} onChange={e => setEmail(e.target.value)}
              onFocus={e => (e.target.style.borderColor = '#a8e063')}
              onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
              onKeyDown={e => e.key === 'Enter' && handleSendCode()}
            />
            <button style={{ ...S.btn, opacity: loading ? 0.6 : 1 }} onClick={handleSendCode} disabled={loading}>
              {loading ? 'Envoi...' : '📧 Envoyer le code'}
            </button>
            <div style={{ textAlign: 'center' }}>
              <Link to="/login" style={S.backLink}>← Retour à la connexion</Link>
            </div>
          </>
        )}

        {/* ── Étape 2 : code ── */}
        {step === 2 && (
          <>
            <h1 style={S.title}>📬 Vérification</h1>
            <p style={S.subtitle}>
              Code envoyé à <strong style={{ color: '#f0f2ee' }}>{email}</strong>.
              Valable 15 minutes.
            </p>
            <label style={{ ...S.label, textAlign: 'center', display: 'block', marginBottom: '1rem' }}>
              Code à 6 chiffres
            </label>
            <div style={S.codeGrid}>
              {code.map((c, i) => (
                <input
                  key={i}
                  id={`code-${i}`}
                  style={S.codeInput}
                  type="text" maxLength={1}
                  value={c}
                  onChange={e => handleCodeChange(i, e.target.value)}
                  onKeyDown={e => handleCodeKey(i, e)}
                  onFocus={e => (e.target.style.borderColor = '#a8e063')}
                  onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
                />
              ))}
            </div>
            <button style={{ ...S.btn, opacity: loading ? 0.6 : 1 }} onClick={handleVerifyCode} disabled={loading}>
              {loading ? 'Vérification...' : '✅ Vérifier le code'}
            </button>
            <div style={{ textAlign: 'center' }}>
              <button
                style={{ background: 'none', border: 'none', color: '#7a8a7a', cursor: 'pointer', fontSize: '0.85rem' }}
                onClick={() => { setStep(1); setCode(['','','','','','']); }}
              >
                ← Changer l'email
              </button>
            </div>
          </>
        )}

        {/* ── Étape 3 : nouveau mot de passe ── */}
        {step === 3 && (
          <>
            <h1 style={S.title}>🔑 Nouveau mot de passe</h1>
            <p style={S.subtitle}>Choisissez un nouveau mot de passe sécurisé</p>
            <label style={S.label}>Nouveau mot de passe</label>
            <input
              style={S.input} type="password" placeholder="Minimum 6 caractères"
              value={newPwd} onChange={e => setNewPwd(e.target.value)}
              onFocus={e => (e.target.style.borderColor = '#a8e063')}
              onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
            />
            <label style={S.label}>Confirmer le mot de passe</label>
            <input
              style={S.input} type="password" placeholder="Répéter le mot de passe"
              value={confPwd} onChange={e => setConfPwd(e.target.value)}
              onFocus={e => (e.target.style.borderColor = '#a8e063')}
              onBlur={e => (e.target.style.borderColor = '#2a2f2a')}
              onKeyDown={e => e.key === 'Enter' && handleResetPassword()}
            />
            {newPwd && confPwd && newPwd !== confPwd && (
              <div style={{ color: '#e05252', fontSize: '0.8rem', marginTop: '-0.8rem', marginBottom: '0.8rem' }}>
                ❌ Les mots de passe ne correspondent pas
              </div>
            )}
            <button style={{ ...S.btn, opacity: loading ? 0.6 : 1 }} onClick={handleResetPassword} disabled={loading}>
              {loading ? 'Modification...' : '🔑 Modifier le mot de passe'}
            </button>
          </>
        )}

        {/* ── Étape 4 : succès ── */}
        {step === 4 && (
          <>
            <h1 style={S.title}>🎉 Mot de passe modifié !</h1>
            <div style={S.successBox}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✅</div>
              <div style={{ color: '#63e08a', fontWeight: 600 }}>
                Votre mot de passe a été mis à jour avec succès
              </div>
            </div>
            <button style={S.btn} onClick={() => navigate('/login')}>
              → Se connecter
            </button>
          </>
        )}

      </div>
    </div>
  );
}