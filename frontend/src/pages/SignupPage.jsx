import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Phone,
  ShoppingBag,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';
import PublicNavbar from '../components/PublicNavbar';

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
  { value: 'United Arab Emirates', label: 'United Arab Emirates (AE)' },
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
    <div className="luxury-auth-page">
      <PublicNavbar />

      <main className="luxury-auth-main">
        <div className="luxury-auth-card luxury-auth-card-wide">
          <div className="luxury-auth-header">
            <span className="luxury-auth-kicker">
              <Sparkles size={13} />
              DukaanAI Merchant Onboarding
            </span>
            <h1 className="luxury-auth-title">Create Your Shop Account</h1>
            <p className="luxury-auth-subtitle">
              Manage your shop billing, live stock tracking, and daily profit through simple voice
              commands.
            </p>
          </div>

          <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

          <form
            onSubmit={handleSubmit}
            className="luxury-auth-form"
            style={{ marginTop: error ? 16 : 0 }}
            noValidate
          >
            <div className="luxury-auth-grid-2">
              <div className="luxury-field">
                <label className="luxury-label" htmlFor="signup-name">
                  Full Name *
                </label>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <User size={17} />
                  </span>
                  <input
                    id="signup-name"
                    className="luxury-input"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Ramesh Kumar"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div className="luxury-field">
                <label className="luxury-label" htmlFor="signup-email">
                  Business Email *
                </label>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <Mail size={17} />
                  </span>
                  <input
                    id="signup-email"
                    type="email"
                    className="luxury-input"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="ramesh@yourshop.in"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="luxury-field">
                <label className="luxury-label" htmlFor="signup-shop">
                  Shop / Business Name *
                </label>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <Building2 size={17} />
                  </span>
                  <input
                    id="signup-shop"
                    className="luxury-input"
                    value={form.shopName}
                    onChange={(e) => updateField('shopName', e.target.value)}
                    placeholder="Sri Lakshmi Provision Store"
                    required
                  />
                </div>
              </div>

              <div className="luxury-field">
                <label className="luxury-label" htmlFor="signup-category">
                  Shop Type *
                </label>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <ShoppingBag size={17} />
                  </span>
                  <select
                    id="signup-category"
                    className="luxury-select"
                    value={form.businessCategory}
                    onChange={(e) => updateField('businessCategory', e.target.value)}
                  >
                    {SHOP_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <span className="luxury-select-chevron" aria-hidden="true">
                    <ChevronDown size={16} />
                  </span>
                </div>
              </div>

              <div className="luxury-field">
                <label className="luxury-label" htmlFor="signup-location">
                  Country *
                </label>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <Globe size={17} />
                  </span>
                  <select
                    id="signup-location"
                    className="luxury-select"
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                  >
                    {COUNTRY_OPTIONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <span className="luxury-select-chevron" aria-hidden="true">
                    <ChevronDown size={16} />
                  </span>
                </div>
              </div>

              <div className="luxury-field">
                <label className="luxury-label" htmlFor="signup-phone">
                  Phone Number *
                </label>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <Phone size={17} />
                  </span>
                  <input
                    id="signup-phone"
                    type="tel"
                    className="luxury-input"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                    required
                  />
                </div>
              </div>

              <div className="luxury-field">
                <div className="luxury-label-row">
                  <label className="luxury-label" htmlFor="signup-password">
                    Password *
                  </label>
                  <span className="luxury-label-hint">(Min. 6 characters)</span>
                </div>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <Lock size={17} />
                  </span>
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    className="luxury-input luxury-input-has-toggle"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Enter password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="luxury-input-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="luxury-field">
                <label className="luxury-label" htmlFor="signup-confirm">
                  Confirm Password *
                </label>
                <div className="luxury-input-wrap">
                  <span className="luxury-input-icon" aria-hidden="true">
                    <Lock size={17} />
                  </span>
                  <input
                    id="signup-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className="luxury-input luxury-input-has-toggle"
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="luxury-input-toggle"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="luxury-field full luxury-check-box">
                <label className="luxury-check-label align-top">
                  <input
                    type="checkbox"
                    checked={form.seedStarterCatalog}
                    onChange={(e) => updateField('seedStarterCatalog', e.target.checked)}
                  />
                  <span>
                    Pre-populate my store with 6 starter retail staples (Rice, Cooking oil, Sugar,
                    Milk, Wheat flour, Tea powder) to test voice commands right away.
                  </span>
                </label>

                <label className="luxury-check-label align-top">
                  <input
                    type="checkbox"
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

            <button type="submit" className="luxury-btn-dark" disabled={submitting}>
              <span>{submitting ? 'Creating Account...' : 'Register & Start Onboarding'}</span>
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="luxury-auth-footer-note">
            Already have a shop account?{' '}
            <Link to="/login" className="luxury-auth-link">
              Sign in here
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
