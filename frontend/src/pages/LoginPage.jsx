import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mic, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import AlertBanner from '../components/AlertBanner';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/app';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: cleanEmail, password, rememberMe });
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please verify your email and password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemoAccount = () => {
    setEmail('demo@dukaanai.in');
    setPassword('Demo@1234');
    setError('');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotMessage('');
    setForgotLoading(true);
    try {
      const res = await api.forgotPassword(forgotEmail);
      setForgotMessage(res.data?.message || 'Check recovery guidance above.');
    } catch (err) {
      setForgotError(err.message || 'Enter a valid email address.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brand-panel">
        <div>
          <Link
            to="/"
            className="saas-brand"
            style={{ color: '#ffffff', marginBottom: 42, display: 'inline-flex' }}
          >
            <span className="saas-brand-mark">
              <Mic size={19} />
            </span>
            <span className="saas-brand-text">DukaanAI</span>
          </Link>

          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, lineHeight: 1.15, marginBottom: 16 }}>
            Welcome back to your smart retail assistant.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.6, maxWidth: 420 }}>
            Log in to speak sales transactions, track real-time inventory, and check gross profit
            from any device.
          </p>

          <div style={{ display: 'grid', gap: 14, marginTop: 34 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
              <CheckCircle2 size={18} color="#34d399" />
              <span>Instant voice-to-sale confirmation flow</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
              <CheckCircle2 size={18} color="#34d399" />
              <span>Automatic MongoDB inventory &amp; profit updates</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
              <CheckCircle2 size={18} color="#34d399" />
              <span>Zero external AI API keys required</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.84rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={14} />
          <span>Salted scrypt password hashing &amp; isolated store records</span>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <div style={{ marginBottom: 22 }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.84rem',
                color: '#64748b',
                textDecoration: 'none',
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              <ArrowLeft size={14} />
              Back to Home
            </Link>
            <h2 style={{ fontSize: '1.55rem', fontWeight: 800 }}>Log in to DukaanAI</h2>
            <p style={{ fontSize: '0.92rem', color: '#64748b', marginTop: 4 }}>
              Enter your store credentials to open your assistant workspace.
            </p>
          </div>

          <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16, marginTop: 16 }} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@yourshop.in"
                autoComplete="email"
                required
              />
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" htmlFor="login-password">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotMessage('');
                    setForgotError('');
                    setForgotOpen(true);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2563eb',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div className="input-icon-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  style={{ paddingRight: 42 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-toggle-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: '0.88rem',
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me on this device
            </label>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="auth-divider">or test immediately with demo store</div>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ width: '100%' }}
            onClick={handleFillDemoAccount}
          >
            <Sparkles size={16} color="#2563eb" />
            Fill Demo Retail Store Account
          </button>

          <p
            style={{
              textAlign: 'center',
              fontSize: '0.9rem',
              color: '#64748b',
              marginTop: 20,
            }}
          >
            Don&apos;t have a shop account yet?{' '}
            <Link to="/signup" style={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>
              Sign up for free
            </Link>
          </p>
        </div>
      </div>

      {forgotOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setForgotOpen(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 10,
              }}
            >
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Password Recovery</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setForgotOpen(false)}
                aria-label="Close recovery modal"
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: 14 }}>
              Enter your registered email address to check recovery options.
            </p>
            <form onSubmit={handleForgotSubmit} style={{ display: 'grid', gap: 12 }}>
              <input
                type="email"
                className="input"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="owner@yourshop.in"
                required
              />
              {forgotError && <AlertBanner tone="danger" message={forgotError} />}
              {forgotMessage && <AlertBanner tone="info" message={forgotMessage} />}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setForgotOpen(false)}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={forgotLoading}>
                  {forgotLoading ? 'Checking...' : 'Request Recovery Info'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
