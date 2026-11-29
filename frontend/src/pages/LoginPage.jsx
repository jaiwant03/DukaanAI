import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, Mail, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import AuthSplitLayout from '../components/AuthSplitLayout';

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
    <AuthSplitLayout>
      <div className="login-card-header">
        <Link to="/" className="login-card-brand" aria-label="Return to DukaanAI Home">
          <span className="login-card-badge" aria-hidden="true">
            <ShoppingBag size={25} strokeWidth={2.2} />
          </span>
          <span className="login-card-wordmark">
            Dukaan<span className="login-card-ai">AI</span>
          </span>
        </Link>

        <h2 className="login-card-title">Welcome Back!</h2>
        <p className="login-card-subtitle">Sign in to continue your smart retail journey</p>
      </div>

      <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

      <form
        onSubmit={handleSubmit}
        className="login-card-form"
        style={{ marginTop: error ? 16 : 0 }}
        noValidate
      >
        <div className="login-pill-wrap">
          <span className="login-pill-icon" aria-hidden="true">
            <Mail size={17} />
          </span>
          <input
            id="login-email"
            type="email"
            className="login-pill-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            aria-label="Email Address"
            autoComplete="email"
            required
          />
        </div>

        <div className="login-pill-wrap">
          <span className="login-pill-icon" aria-hidden="true">
            <Lock size={17} />
          </span>
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            className="login-pill-input login-pill-has-toggle"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            className="login-pill-toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        <div className="login-meta-row">
          <label className="login-remember-label">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            className="login-forgot-btn"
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

        <button type="submit" className="login-signin-btn" disabled={submitting}>
          {!submitting && <LogIn size={17} />}
          <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
        </button>
      </form>

      <p className="login-create-note">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="login-create-link">
          Create Account
        </Link>
      </p>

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
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Password Recovery</h3>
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
    </AuthSplitLayout>
  );
}
