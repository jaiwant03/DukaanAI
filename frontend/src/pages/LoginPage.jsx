import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import PublicNavbar from '../components/PublicNavbar';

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
    <div className="luxury-auth-page">
      <PublicNavbar />

      <main className="luxury-auth-main">
        <div className="luxury-auth-card">
          <div className="luxury-auth-header">
            <span className="luxury-auth-kicker">
              <Sparkles size={13} />
              Voice Retail Console
            </span>
            <h1 className="luxury-auth-title">Log in to DukaanAI</h1>
            <p className="luxury-auth-subtitle">
              Enter your credentials to access your voice-powered shop operations.
            </p>
          </div>

          <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

          <form
            onSubmit={handleSubmit}
            className="luxury-auth-form"
            style={{ marginTop: error ? 16 : 0 }}
            noValidate
          >
            <div className="luxury-field">
              <label className="luxury-label" htmlFor="login-email">
                Business Email
              </label>
              <div className="luxury-input-wrap">
                <span className="luxury-input-icon" aria-hidden="true">
                  <Mail size={17} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  className="luxury-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@yourshop.in"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="luxury-field">
              <div className="luxury-label-row">
                <label className="luxury-label" htmlFor="login-password">
                  Password
                </label>
                <button
                  type="button"
                  className="luxury-forgot-link"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotMessage('');
                    setForgotError('');
                    setForgotOpen(true);
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div className="luxury-input-wrap">
                <span className="luxury-input-icon" aria-hidden="true">
                  <Lock size={17} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="luxury-input luxury-input-has-toggle"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="luxury-input-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <label className="luxury-check-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember this device for 30 days</span>
            </label>

            <button type="submit" className="luxury-btn-dark" disabled={submitting}>
              <span>{submitting ? 'Signing In...' : 'Sign In to Console'}</span>
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="auth-divider">or preview with sample store</div>

          <button
            type="button"
            className="luxury-btn-secondary"
            onClick={handleFillDemoAccount}
          >
            <Sparkles size={15} color="#0284c7" />
            <span>Fill Demo Retail Store Account</span>
          </button>

          <p className="luxury-auth-footer-note">
            Don&apos;t have an account yet?{' '}
            <Link to="/signup" className="luxury-auth-link">
              Register here
            </Link>
          </p>
        </div>
      </main>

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
