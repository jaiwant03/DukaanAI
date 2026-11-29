import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'product', label: 'Product' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
];

/**
 * Shared top navigation bar for public pages (Landing, Login, Signup).
 */
export default function PublicNavbar({
  activeNav = 'home',
  onSectionSelect = null,
  isLanding = false,
}) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoginRoute = location.pathname === '/login';
  const isSignupRoute = location.pathname === '/signup';

  const handleNavClick = (id) => {
    setMobileMenuOpen(false);
    if (isLanding && onSectionSelect) {
      onSectionSelect(id);
      return;
    }
    navigate('/', { state: { scrollTo: id } });
  };

  const handleBrandClick = () => {
    setMobileMenuOpen(false);
    if (isLanding && onSectionSelect) {
      onSectionSelect('home');
      return;
    }
    navigate('/');
  };

  return (
    <header className="saas-navbar">
      <div className="saas-nav-inner">
        <button
          type="button"
          className="saas-brand"
          onClick={handleBrandClick}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <span className="saas-brand-mark" aria-hidden="true">
            <ShoppingBag size={20} strokeWidth={2.3} />
          </span>
          <span className="saas-brand-text">DukaanAI</span>
        </button>

        <nav className="saas-nav-links" aria-label="Public navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = isLanding && activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`saas-nav-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="saas-nav-actions">
          {isAuthenticated ? (
            <Link to="/app" className="btn btn-primary btn-pill-sm">
              Open Chatbot
              <ArrowRight size={15} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className={`btn btn-secondary btn-pill-sm saas-nav-login-btn ${
                  isLoginRoute ? 'saas-nav-pill-active' : ''
                }`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`btn btn-primary btn-pill-sm ${isSignupRoute ? 'saas-nav-cta-active' : ''}`}
              >
                Get Started
                <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm saas-mobile-menu-btn"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="saas-mobile-drawer">
          {NAV_ITEMS.map((item) => {
            const isActive = isLanding && activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`saas-nav-link ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            );
          })}
          <div style={{ display: 'flex', gap: 10, paddingTop: 8 }}>
            {isAuthenticated ? (
              <Link to="/app" className="btn btn-primary btn-pill-sm" style={{ flex: 1 }}>
                Open Chatbot
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-pill-sm" style={{ flex: 1 }}>
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary btn-pill-sm" style={{ flex: 1 }}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
