import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const s = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' },
  card: { background: '#fff', borderRadius: 12, padding: 40, width: 360, boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
  title: { fontSize: 24, fontWeight: 700, marginBottom: 8, color: '#1e293b' },
  subtitle: { color: '#64748b', marginBottom: 32, fontSize: 14 },
  label: { display: 'block', fontSize: 14, fontWeight: 500, marginBottom: 6, color: '#374151' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', marginBottom: 16 },
  btn: { width: '100%', padding: '11px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer' },
  btnDev: { width: '100%', padding: '11px', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer', marginTop: 10 },
  error: { background: '#fee2e2', color: '#b91c1c', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 },
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, devSignIn, profile } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error: err } = await signIn(email, password);
    if (err) {
      setError('帳號或密碼錯誤，請再試一次。');
      setLoading(false);
    } else {
      navigate(profile?.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h1 style={s.title}>任務管理系統</h1>
        <p style={s.subtitle}>請登入您的帳號以繼續</p>
        {error && <div style={s.error}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label style={s.label}>電子郵件</label>
          <input
            style={s.input}
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
          <label style={s.label}>密碼</label>
          <input
            style={s.input}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <button style={s.btn} type="submit" disabled={loading}>
            {loading ? '登入中...' : '登入'}
          </button>
        </form>
        <button style={s.btnDev} onClick={() => { devSignIn(); navigate('/admin', { replace: true }); }}>
          🔧 測試管理員登入（開發用）
        </button>
      </div>
    </div>
  );
}
