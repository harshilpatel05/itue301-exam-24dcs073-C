import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const LoginPage = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/api/v1/auth/register' : '/api/v1/auth/login';
      const body = isRegister ? { name, email, password, phone } : { email, password };
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      if (isRegister) {
        setIsRegister(false);
        showToast('Account registered! Please log in.');
      } else {
        login({ customer: data.customer, token: data.token });
        showToast(`Welcome back, ${data.customer.name}!`);
        navigate(data.customer.role === 'agent' || data.customer.role === 'admin' ? '/agent' : '/my-parcels');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '64px auto', padding: '0 16px' }}>
      <div className="sp-mono" style={{ color: 'var(--cobalt)', marginBottom: '8px' }}>
        SWIFTPARCEL · COURIER OPERATIONS
      </div>
      <h1 key={isRegister ? 'reg-h1' : 'log-h1'} className="sp-serif sp-text-swap" style={{ fontSize: '2.75rem', lineHeight: 1.05, margin: '0 0 8px 0' }}>
        {isRegister ? 'Create your account.' : 'Ship your parcels,'}{' '}
        <span style={{ color: 'var(--muted)' }}>{isRegister ? 'start shipping.' : 'block by block.'}</span>
      </h1>
      <p key={isRegister ? 'reg-p' : 'log-p'} className="sp-text-swap" style={{ color: 'var(--muted)', fontSize: '0.92rem', marginBottom: '24px', display: 'block' }}>
        {isRegister ? 'Register as a SwiftParcel customer to book and track deliveries.' : 'Sign in to book parcels, track live status, and manage dispatches.'}
      </p>

      <div className="sp-card" style={{ padding: '24px' }}>
        {error && (
          <p style={{
            padding: '10px 12px',
            marginBottom: '14px',
            fontSize: '0.85rem',
            border: `1px solid ${error.startsWith('Registered') ? '#16a34a' : '#dc2626'}`,
            backgroundColor: error.startsWith('Registered') ? '#f0fdf4' : '#fef2f2',
            color: error.startsWith('Registered') ? '#166534' : '#991b1b',
          }}>
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {isRegister && (
            <>
              <input className="sp-input" type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <input className="sp-input" type="text" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </>
          )}
          <input className="sp-input" type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="sp-input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" disabled={loading} className="sp-btn-primary" style={{ marginTop: '6px' }}>
            {loading ? 'Please wait...' : isRegister ? 'Register →' : 'Sign In →'}
          </button>
        </form>
        <p style={{ marginTop: '16px', fontSize: '0.85rem', color: 'var(--muted)' }}>
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            style={{ background: 'none', border: 'none', color: 'var(--cobalt)', cursor: 'pointer', fontWeight: 600, padding: 0 }}
          >
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
