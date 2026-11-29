import {
  Mic,
  Package,
  Send,
  ShoppingBag,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  Trophy,
  Wifi,
} from 'lucide-react';
import { formatINR } from '../utils/formatters';
import AnimatedNumber from './AnimatedNumber';
import LandingShoppingCartSvg from './LandingShoppingCartSvg';

/**
 * Interactive-styled tilted smartphone showcase with floating dark & light cards
 * matching the hero design aesthetic for DukaanAI.
 */
export default function HeroPhoneShowcase({
  salesValue = 750,
  productsValue = 6,
  profitValue = 150,
}) {
  const safeSales = Number(salesValue) || 0;
  const safeProfit = Number(profitValue) || 0;
  const marginPercent =
    safeSales > 0 ? Number(((safeProfit / safeSales) * 100).toFixed(1)) : 20.0;

  return (
    <div className="hero-phone-stage">
      {/* 3D Diagonal Indigo-Violet Upward Arrow Behind Top-Right */}
      <svg
        className="showcase-rising-arrow"
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="showcaseArrowMain" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="55%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="showcaseArrowSide" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
        </defs>
        <path
          d="M18 148 L96 86 L92 104 L154 22 L76 44 L94 56 L10 124 Z"
          fill="url(#showcaseArrowSide)"
          transform="translate(8, 10)"
          opacity="0.72"
        />
        <path
          d="M18 148 L96 86 L92 104 L154 22 L76 44 L94 56 L10 124 Z"
          fill="url(#showcaseArrowMain)"
        />
      </svg>

      {/* Bottom-Left 3D Shopping Cart with Gradient Bags */}
      <svg
        className="showcase-cart-svg"
        viewBox="0 0 180 155"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bagViolet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="55%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="bagCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="55%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="cartChrome" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>
        {/* Floor shadow */}
        <ellipse cx="96" cy="144" rx="54" ry="8" fill="#cbd5e1" opacity="0.48" />
        {/* Purple bag */}
        <path
          d="M66 28 C66 18 82 18 82 28"
          stroke="#7e22ce"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <rect x="52" y="28" width="44" height="58" rx="6" fill="url(#bagViolet)" />
        {/* Cyan bag */}
        <path
          d="M108 18 C108 8 128 8 128 18"
          stroke="#0284c7"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <rect x="92" y="18" width="50" height="68" rx="6" fill="url(#bagCyan)" />
        <path d="M132 18 L142 22 L142 86 L132 82 Z" fill="#0369a1" opacity="0.35" />
        {/* Wire cart body */}
        <path
          d="M12 24 H34 L50 96 H144 L158 50 H42"
          stroke="url(#cartChrome)"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M46 66 H152 M48 82 H147 M72 50 L75 96 M98 50 L98 96 M124 50 L121 96"
          stroke="#94a3b8"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Handle grip */}
        <path d="M10 24 H28" stroke="#64748b" strokeWidth="7" strokeLinecap="round" />
        {/* Lower rack & wheels */}
        <path
          d="M50 96 L44 114 H142"
          stroke="#94a3b8"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="58" cy="128" r="10" fill="#475569" />
        <circle cx="58" cy="128" r="4.5" fill="#e2e8f0" />
        <circle cx="132" cy="128" r="10" fill="#475569" />
        <circle cx="132" cy="128" r="4.5" fill="#e2e8f0" />
      </svg>

      {/* Top-Left Floating Trophy Badge Card */}
      <div className="showcase-trophy-float">
        <span className="showcase-trophy-badge" aria-hidden="true">
          <Trophy size={18} color="#d97706" />
        </span>
        <div>
          <div className="showcase-trophy-title">Voice-First</div>
          <div className="showcase-trophy-sub">
            Smart Retail Assistant
            <br />
            for Shop Owners
          </div>
        </div>
        <svg className="showcase-pointer-curve" viewBox="0 0 60 28" fill="none" aria-hidden="true">
          <path
            d="M4 6 C24 2 44 10 54 24"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
          <path
            d="M48 22 L55 25 L56 17"
            stroke="#38bdf8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Middle-Left Floating Dark Analytics Card */}
      <div className="showcase-dark-float" aria-label="Sales margin growth preview">
        <div className="showcase-dark-left">
          <div className="showcase-dark-label">Gross Margin</div>
          <div className="showcase-dark-metric">
            +
            <AnimatedNumber
              value={marginPercent}
              startImmediately
              decimals={1}
              suffix="%"
              duration={1250}
            />
          </div>
          <div className="showcase-dark-sub">
            <AnimatedNumber
              value={safeSales}
              startImmediately
              duration={1250}
              formatter={(n) => formatINR(Math.round(n))}
            />{' '}
            ·{' '}
            <AnimatedNumber
              value={safeProfit}
              startImmediately
              duration={1250}
              formatter={(n) => formatINR(Math.round(n))}
            />{' '}
            profit
          </div>
        </div>
        <div className="showcase-dark-bars" aria-hidden="true">
          <span style={{ height: '38%' }} />
          <span style={{ height: '58%' }} />
          <span style={{ height: '78%' }} />
          <span style={{ height: '100%' }} />
        </div>
      </div>

      {/* Middle-Right Floating Live Inventory Card */}
      <div className="showcase-right-float" aria-label="Tracked store inventory summary">
        <div className="showcase-avatar-row" aria-hidden="true">
          <span className="showcase-mini-circle blue">
            <Mic size={13} />
          </span>
          <span className="showcase-mini-circle violet">
            <ShoppingBag size={13} />
          </span>
          <span className="showcase-mini-circle cyan">
            <Package size={13} />
          </span>
          <span className="showcase-mini-circle emerald">
            <TrendingUp size={13} />
          </span>
        </div>
        <div className="showcase-right-val">
          <AnimatedNumber value={productsValue} startImmediately duration={1000} /> SKUs
        </div>
        <div className="showcase-right-sub">LIVE STOCK SYNCED</div>
      </div>

      {/* Main Tilted Luxury Smartphone Mockup */}
      <div className="showcase-phone" aria-label="DukaanAI mobile assistant preview">
        <div className="showcase-phone-screen">
          {/* Status bar with Dynamic Island */}
          <div className="showcase-phone-statusbar">
            <span className="showcase-phone-island" aria-hidden="true" />
            <span className="showcase-phone-signal" aria-hidden="true">
              <Wifi size={10} strokeWidth={2.5} />
              <span>5G 100%</span>
            </span>
          </div>

          {/* App Header */}
          <div className="showcase-phone-header">
            <div className="showcase-phone-app-info">
              <span className="showcase-phone-app-icon" aria-hidden="true">
                <Sparkles size={14} />
              </span>
              <div>
                <div className="showcase-phone-app-name">DukaanAI</div>
                <div className="showcase-phone-status">
                  <span className="showcase-online-dot" aria-hidden="true" />
                  <span>Online</span>
                </div>
              </div>
            </div>
          </div>

          {/* Conversation Stream */}
          <div className="showcase-phone-chat">
            {/* Row 1: AI Welcome + User Avatar Badge */}
            <div className="showcase-msg-row">
              <span className="showcase-msg-avatar violet" aria-hidden="true">
                <Sparkles size={12} />
              </span>
              <div className="showcase-bubble-white">
                Hi, Welcome to DukaanAI. How can I help?
              </div>
              <span className="showcase-user-dot" aria-hidden="true">
                RK
              </span>
            </div>

            {/* Row 2: Owner Command Bubble */}
            <div className="showcase-msg-row">
              <span className="showcase-msg-avatar sky" aria-hidden="true">
                <Mic size={12} />
              </span>
              <div className="showcase-bubble-tint">
                Hi! Log <AnimatedNumber value={5} startImmediately duration={850} /> packets of rice
                &amp; check low stock status.
              </div>
            </div>

            {/* Row 3: AI Reply with Numbers & Feedback Icons */}
            <div className="showcase-msg-row">
              <span className="showcase-msg-avatar violet" aria-hidden="true">
                <Sparkles size={12} />
              </span>
              <div className="showcase-bubble-white showcase-bubble-reply">
                <p>
                  Sure! Recorded{' '}
                  <strong>
                    <AnimatedNumber
                      value={300}
                      startImmediately
                      duration={1150}
                      formatter={(n) => formatINR(Math.round(n))}
                    />
                  </strong>{' '}
                  sale (profit{' '}
                  <strong>
                    <AnimatedNumber
                      value={75}
                      startImmediately
                      duration={1100}
                      formatter={(n) => formatINR(Math.round(n))}
                    />
                  </strong>
                  ). Rice stock updated from <AnimatedNumber value={50} startImmediately duration={950} />{' '}
                  to{' '}
                  <strong>
                    <AnimatedNumber value={45} startImmediately duration={1050} /> packs
                  </strong>
                  . Confirm bill?
                </p>
                <div className="showcase-feedback-row" aria-hidden="true">
                  <span className="showcase-thumb-btn">
                    <ThumbsUp size={11} />
                  </span>
                  <span className="showcase-thumb-btn">
                    <ThumbsDown size={11} />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Composer Pill */}
          <div className="showcase-phone-composer">
            <span className="showcase-composer-placeholder">Type a message...</span>
            <span className="showcase-composer-send" aria-hidden="true">
              <Send size={13} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
