import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Phone,
  ShoppingBag,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';
import AuthSplitLayout from '../components/AuthSplitLayout';

const SHOP_CATEGORIES = [
  'Grocery & Provision Store',
  'Supermarket & Kirana',
  'Pharmacy & Medical',
  'Bakery & Dairy',
  'Apparel & Footwear',
  'Electronics & Mobile',
  'Hardware & General Store',
  'Other Retail Shop',
];

const COUNTRY_OPTIONS = [
  { value: 'India', label: 'India (IN)' },
  { value: 'United Arab Emirates', label: 'UAE (AE)' },
  { value: 'Singapore', label: 'Singapore (SG)' },
  { value: 'United Kingdom', label: 'United Kingdom (GB)' },
  { value: 'United States', label: 'United States (US)' },
  { value: 'Other', label: 'Other Region' },
];

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    fullName: '',
    shopName: '',
    businessCategory: SHOP_CATEGORIES[0],
    location: COUNTRY_OPTIONS[0].value,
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
        businessCategory: form.businessCategory,
        location: form.location,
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
    <AuthSplitLayout cardClassName="signup-split-card">
      <div className="login-card-header signup-card-header">
        <Link to="/" className="login-card-brand" aria-label="Return to DukaanAI Home">
          <span className="login-card-badge signup-card-badge" aria-hidden="true">
            <ShoppingBag size={22} strokeWidth={2.2} />
          </span>
          <span className="login-card-wordmark signup-card-wordmark">
            Dukaan<span className="login-card-ai">AI</span>
          </span>
        </Link>

        <h2 className="login-card-title signup-card-title">Create Account</h2>
        <p className="login-card-subtitle">Start managing your shop with voice today</p>
      </div>

      <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

      <form
        onSubmit={handleSubmit}
        className="login-card-form signup-card-form"
        style={{ marginTop: error ? 12 : 0 }}
        noValidate
      >
        <div className="signup-pill-grid">
          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <User size={16} />
            </span>
            <input
              id="signup-name"
              className="login-pill-input signup-pill-input"
              value={form.fullName}
              onChange={(e) => updateField('fullName', e.target.value)}
              placeholder="Full Name"
              aria-label="Full Name"
              autoComplete="name"
              required
            />
          </div>

          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <Mail size={16} />
            </span>
            <input
              id="signup-email"
              type="email"
              className="login-pill-input signup-pill-input"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="Email Address"
              aria-label="Email Address"
              autoComplete="email"
              required
            />
          </div>

          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <Building2 size={16} />
            </span>
            <input
              id="signup-shop"
              className="login-pill-input signup-pill-input"
              value={form.shopName}
              onChange={(e) => updateField('shopName', e.target.value)}
              placeholder="Shop Name"
              aria-label="Shop Name"
              required
            />
          </div>

          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <ShoppingBag size={16} />
            </span>
            <select
              id="signup-category"
              className="login-pill-input signup-pill-input signup-pill-select"
              value={form.businessCategory}
              onChange={(e) => updateField('businessCategory', e.target.value)}
              aria-label="Shop Category"
            >
              {SHOP_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <span className="signup-select-arrow" aria-hidden="true">
              <ChevronDown size={15} />
            </span>
          </div>

          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <Globe size={16} />
            </span>
            <select
              id="signup-location"
              className="login-pill-input signup-pill-input signup-pill-select"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              aria-label="Country"
            >
              {COUNTRY_OPTIONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <span className="signup-select-arrow" aria-hidden="true">
              <ChevronDown size={15} />
            </span>
          </div>

          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <Phone size={16} />
            </span>
            <input
              id="signup-phone"
              type="tel"
              className="login-pill-input signup-pill-input"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="Phone (+91 98765 43210)"
              aria-label="Phone Number"
              autoComplete="tel"
              required
            />
          </div>

          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <Lock size={16} />
            </span>
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              className="login-pill-input signup-pill-input login-pill-has-toggle"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              placeholder="Password (min 6)"
              aria-label="Password"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="login-pill-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <div className="login-pill-wrap">
            <span className="login-pill-icon" aria-hidden="true">
              <Lock size={16} />
            </span>
            <input
              id="signup-confirm"
              type={showConfirm ? 'text' : 'password'}
              className="login-pill-input signup-pill-input login-pill-has-toggle"
              value={form.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              placeholder="Confirm Password"
              aria-label="Confirm Password"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="login-pill-toggle"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="signup-check-group">
          <label className="signup-check-row">
            <input
              type="checkbox"
              checked={form.seedStarterCatalog}
              onChange={(e) => updateField('seedStarterCatalog', e.target.checked)}
            />
            <span>Add 6 starter staples (Rice, Oil, Sugar, Milk, Flour, Tea)</span>
          </label>

          <label className="signup-check-row">
            <input
              type="checkbox"
              checked={form.acceptTerms}
              onChange={(e) => updateField('acceptTerms', e.target.checked)}
            />
            <span>I accept the DukaanAI Terms &amp; confirm bills before saving</span>
          </label>
        </div>

        <button type="submit" className="login-signin-btn signup-submit-btn" disabled={submitting}>
          {!submitting && <UserPlus size={17} />}
          <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
        </button>
      </form>

      <p className="login-create-note signup-login-note">
        Already have an account?{' '}
        <Link to="/login" className="login-create-link">
          Sign In
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
