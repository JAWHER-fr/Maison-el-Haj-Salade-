import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import API from '../api/axios';
import { toast } from 'react-toastify';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0e0f0e',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  card: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '20px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '500px',
    textAlign: 'center',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '2rem',
    fontWeight: 800,
    color: '#f0f2ee',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#7a8a7a',
    fontSize: '0.9rem',
    marginBottom: '2rem',
  },
  webcamBox: {
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '1.5rem',
    border: '2px solid #2a2f2a',
    position: 'relative',
  },
  webcam: {
    width: '100%',
    borderRadius: '10px',
    display: 'block',
  },
  scanOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'transparent',
    border: '2px solid #a8e063',
    borderRadius: '10px',
    pointerEvents: 'none',
    animation: 'pulse 2s infinite',
  },
  captureBtn: {
    width: '100%',
    background: '#a8e063',
    color: '#0e0f0e',
    border: 'none',
    borderRadius: '12px',
    padding: '14px',
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    fontFamily: 'Syne, sans-serif',
    marginBottom: '0.75rem',
    transition: 'opacity 0.2s',
  },
  result: (success) => ({
    background: success ? '#1c2a1c' : '#2a1c1c',
    border: `1px solid ${success ? '#63e08a' : '#e05252'}`,
    borderRadius: '12px',
    padding: '1.5rem',
    marginTop: '1.5rem',
  }),
  resultIcon: {
    fontSize: '3rem',
    marginBottom: '0.5rem',
  },
  resultName: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '1.3rem',
    fontWeight: 800,
    color: '#f0f2ee',
    marginBottom: '0.3rem',
  },
  resultMsg: (success) => ({
    color: success ? '#63e08a' : '#e05252',
    fontSize: '0.9rem',
  }),
  tabs: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '2rem',
  },
  tab: (active) => ({
    flex: 1,
    padding: '10px',
    borderRadius: '8px',
    border: 'none',
    background: active ? '#a8e063' : '#2a2f2a',
    color: active ? '#0e0f0e' : '#7a8a7a',
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '0.85rem',
  }),
};

export default function CheckIn() {
  const webcamRef = useRef(null);
  const [mode, setMode]         = useState('checkin'); // 'checkin' or 'register'
  const [employeeId, setEmployeeId] = useState('');
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);

  const capture = useCallback(async () => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) {
      toast.error('Impossible de capturer la photo');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      if (mode === 'checkin') {
        // Pointage par reconnaissance faciale
        const res = await API.post('/attendance/check-in', { image: imageSrc });
        setResult({
          success:  res.data.success,
          name:     res.data.employee?.full_name,
          message:  res.data.message,
          date:     res.data.date
        });

      } else {
        // Enregistrer le visage d'un employé
        if (!employeeId) {
          toast.error('Entrez l\'ID de l\'employé');
          setLoading(false);
          return;
        }
        const res = await API.post(`/attendance/register-face/${employeeId}`, {
          image: imageSrc
        });
        setResult({
          success: true,
          message: res.data.message
        });
      }
    } catch (err) {
      setResult({
        success: false,
        message: err.response?.data?.error || 'Erreur de reconnaissance'
      });
    } finally {
      setLoading(false);
    }
  }, [mode, employeeId]);

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>📸 Pointage</h1>
        <p style={styles.subtitle}>Reconnaissance faciale automatique</p>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button style={styles.tab(mode === 'checkin')} onClick={() => { setMode('checkin'); setResult(null); }}>
            ✅ Pointer ma présence
          </button>
          <button style={styles.tab(mode === 'register')} onClick={() => { setMode('register'); setResult(null); }}>
            📝 Enregistrer visage
          </button>
        </div>

        {/* ID employé pour enregistrement */}
        {mode === 'register' && (
          <input
            type="number"
            placeholder="ID de l'employé"
            value={employeeId}
            onChange={e => setEmployeeId(e.target.value)}
            style={{
              width: '100%',
              background: '#0e0f0e',
              border: '1px solid #2a2f2a',
              borderRadius: '10px',
              padding: '12px 16px',
              color: '#f0f2ee',
              fontSize: '0.95rem',
              marginBottom: '1rem',
              outline: 'none',
              fontFamily: 'DM Sans, sans-serif',
            }}
          />
        )}

        {/* Webcam */}
        <div style={styles.webcamBox}>
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            style={styles.webcam}
            mirrored={true}
            videoConstraints={{ facingMode: 'user', width: 440, height: 330 }}
          />
          <div style={styles.scanOverlay} />
        </div>

        {/* Bouton capture */}
        <button
          style={{...styles.captureBtn, opacity: loading ? 0.7 : 1}}
          onClick={capture}
          disabled={loading}
        >
          {loading
            ? '🔄 Analyse en cours...'
            : mode === 'checkin'
              ? '📸 Pointer ma présence'
              : '💾 Enregistrer mon visage'
          }
        </button>

        {/* Résultat */}
        {result && (
          <div style={styles.result(result.success)}>
            <div style={styles.resultIcon}>
              {result.success ? '✅' : '❌'}
            </div>
            {result.name && (
              <div style={styles.resultName}>{result.name}</div>
            )}
            <div style={styles.resultMsg(result.success)}>
              {result.message}
            </div>
            {result.date && (
              <div style={{color: '#7a8a7a', fontSize: '0.8rem', marginTop: '0.5rem'}}>
                📅 {result.date}
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}