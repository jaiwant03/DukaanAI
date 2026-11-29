import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Mic, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    fullName: '',
    shopName: '',
    email: location.state?.prefillEmail || '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
    seedStarterCatalog: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (form.shopName.trim().length < 2) {
      setError('Please enter your shop name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.phone.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid phone number (at least 8 digits).');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return;
    }
    if (!form.acceptTerms) {
      setError('Please accept the Terms and Conditions to create your account.');
      return;
    }

    setSubmitting(true);
    try {
      await signup({
        fullName: form.fullName.trim(),
        shopName: form.shopName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        acceptTerms: form.acceptTerms,
        seedStarterCatalog: form.seedStarterCatalog,
      });
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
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
            Set up your voice-powered shop in under a minute.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1rem', lineHeight: 1.6, maxWidth: 420 }}>
            Every account receives its own isolated inventory catalog, sales ledger, profit
            analytics, and persistent assistant chat history.
          </p>

          <div style={{ display: 'grid', gap: 14, marginTop: 34 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
              <CheckCircle2 size={18} color="#34d399" />
              <span>Record multi-item sales by voice or text</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
              <CheckCircle2 size={18} color="#34d399" />
              <span>Always confirm transaction totals before updating stock</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
              <CheckCircle2 size={18} color="#34d399" />
              <span>Full control to add, edit, and restock products</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.84rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 8 }}>
          <ShieldCheck size={15} />
          <span>Built on Node.js, Express, MongoDB &amp; React</span>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card" style={{ maxWidth: 520 }}>
          <div style={{ marginBottom: 18 }}>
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
                marginBottom: 12,
              }}
            >
              <ArrowLeft size={14} />
              Back to Home
            </Link>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Create your DukaanAI account</h2>
            <p style={{ fontSize: '0.9rem', color: '#64748b', marginTop: 4 }}>
              Register your shop to start managing sales and inventory with voice.
            </p>
          </div>

          <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid" style={{ marginTop: 14 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="signup-name">
                  Full Name
                </label>
                <input
                  id="signup-name"
                  className="input"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Ramesh Kumar"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="signup-shop">
                  Shop Name
                </label>
                <input
                  id="signup-shop"
                  className="input"
                  value={form.shopName}
                  onChange={(e) => updateField('shopName', e.target.value)}
                  placeholder="Sri Lakshmi Provision Store"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="signup-email">
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="ramesh@yourshop.in"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="signup-phone">
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  className="input"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="signup-password">
                  Password
                </label>
                <div className="input-icon-wrap">
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 40 }}
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Min 6 characters"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="input-toggle-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="signup-confirm">
                  Confirm Password
                </label>
                <div className="input-icon-wrap">
                  <input
                    id="signup-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className="input"
                    style={{ paddingRight: 40 }}
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="input-toggle-btn"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-field full" style={{ gap: 10, marginTop: 4 }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    fontSize: '0.85rem',
                    color: '#334155',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    style={{ marginTop: 3 }}
                    checked={form.seedStarterCatalog}
                    onChange={(e) => updateField('seedStarterCatalog', e.target.checked)}
                  />
                  <span>
                    Pre-populate my store with 6 starter retail staples (Rice, Cooking oil, Sugar,
                    Milk, Wheat flour, Tea powder) so I can test voice commands right away.
                  </span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    fontSize: '0.85rem',
                    color: '#334155',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    style={{ marginTop: 3 }}
                    checked={form.acceptTerms}
                    onChange={(e) => updateField('acceptTerms', e.target.checked)}
                  />
                  <span>
                    I accept the DukaanAI Terms and Conditions and understand transaction previews
                    require my confirmation before saving.
                  </span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 18 }}
              disabled={submitting}
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p
            style={{
              textAlign: 'center',
              fontSize: '0.9rem',
              color: '#64748b',
              marginTop: 18,
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#2563eb', fontWeight: 700, textDecoration: 'none' }}>
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
