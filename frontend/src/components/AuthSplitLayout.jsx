import { Link } from 'react-router-dom';
import { BarChart3, Box, Mic, ShoppingBag, Zap } from 'lucide-react';

const AUTH_FEATURE_TILES = [
  { icon: Mic, line1: 'Voice', line2: 'Assistant' },
  { icon: BarChart3, line1: 'Sales', line2: 'Analytics' },
  { icon: Box, line1: 'Inventory', line2: 'Management' },
  { icon: Zap, line1: 'Smart', line2: 'Insights' },
];

/**
 * Shared split-screen auth shell used by Login and Signup pages.
 */
export default function AuthSplitLayout({ cardClassName = '', children }) {
  return (
    <div className="login-split-shell">
      {/* Left Showcase Panel */}
      <section className="login-split-left" aria-label="DukaanAI overview">
        <div className="login-left-bg" aria-hidden="true" />
        <div className="login-left-scrim" aria-hidden="true" />

        <div className="login-left-inner">
          <div>
            <Link to="/" className="login-brand-link" aria-label="DukaanAI Home">
              <span className="login-brand-badge" aria-hidden="true">
                <ShoppingBag size={22} strokeWidth={2.2} />
              </span>
              <span className="login-brand-wordmark">
                Dukaan<span className="login-brand-ai">AI</span>
              </span>
            </Link>

            <h1 className="login-left-title">
              <span>Your Shop.</span>
              <span>Your Voice.</span>
              <span>Your Business,</span>
              <span className="login-simplified-wrap">
                <span className="login-simplified-word">Simplified.</span>
                <svg
                  className="login-simplified-underline"
                  viewBox="0 0 240 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="authUnderlineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M4 12C62 4 152 3 236 9"
                    stroke="url(#authUnderlineGrad)"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="login-left-subtitle">
              Meet <strong>DukaanAI</strong> – your intelligent business assistant that helps you
              manage sales, inventory, purchases and profits through simple voice commands.
            </p>

            <div className="login-feature-grid" aria-label="Key capabilities">
              {AUTH_FEATURE_TILES.map((tile) => {
                const Icon = tile.icon;
                return (
                  <div key={tile.line1} className="login-feature-tile">
                    <span className="login-feature-tile-icon" aria-hidden="true">
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="login-feature-tile-label">
                      {tile.line1}
                      <br />
                      {tile.line2}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="login-script-wrap">
            <p className="login-script-tagline">Smarter Store. Stronger Business.</p>
            <svg
              className="login-script-underline"
              viewBox="0 0 260 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 10C84 3 176 3 256 9"
                stroke="#38bdf8"
                strokeWidth="2.8"
                strokeLinecap="round"
                opacity="0.9"
              />
            </svg>
          </div>
        </div>

        {/* Organic Flowing Curve Seam */}
        <svg
          className="login-wave-divider"
          viewBox="0 0 120 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M56,0 C14,210 108,430 62,670 C36,810 12,920 38,1000 L120,1000 L120,0 Z" />
        </svg>
      </section>

      {/* Right Card Panel */}
      <main className="login-split-right">
        <div className={`login-right-card ${cardClassName}`.trim()}>{children}</div>
      </main>
    </div>
  );
}
