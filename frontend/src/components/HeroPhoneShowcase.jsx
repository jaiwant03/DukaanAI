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
      {/* Blue & Violet Decorative Paper-Plane Element Behind Top-Right */}
      <svg
        className="showcase-rising-arrow"
        viewBox="0 0 180 180"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="showcasePlaneMain" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="55%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="showcasePlaneFold" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
        </defs>
        <path
          d="M154 22 L18 76 L62 104 Z"
          fill="url(#showcasePlaneMain)"
          opacity="0.92"
        />
        <path
          d="M154 22 L62 104 L74 146 L94 114 Z"
          fill="url(#showcasePlaneFold)"
          opacity="0.88"
        />
        <path
          d="M154 22 L94 114 L132 138 Z"
          fill="url(#showcasePlaneMain)"
        />
      </svg>

      {/* Bottom-Left 3D Shopping Cart with Gradient Bags */}
      <LandingShoppingCartSvg className="showcase-cart-svg" />

      {/* Top-Left Floating Trophy Badge Card */}
      <div className="showcase-trophy-float">
        <span className="showcase-trophy-badge" aria-hidden="true">
          <Trophy size={18} color="#d97706" />
        </span>
        <div>
          <div className="showcase-trophy-title">VOICE-FIRST</div>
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
      <div className="showcase-dark-float" aria-label="Sample illustrative margin visualization">
        <div className="showcase-dark-left">
          <div className="showcase-dark-label">GROSS MARGIN</div>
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
            Sample:{' '}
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
                Hi! Welcome to DukaanAI. How can I help?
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
                and check low stock status.
              </div>
            </div>

            {/* Row 3: AI Reply with Realistic Sales Preview Requiring Confirmation */}
            <div className="showcase-msg-row">
              <span className="showcase-msg-avatar violet" aria-hidden="true">
                <Sparkles size={12} />
              </span>
              <div className="showcase-bubble-white showcase-bubble-reply">
                <p>Sure! I understood your request. Here is your sales preview.</p>

                <div className="showcase-mini-preview" aria-label="Illustrative sales preview">
                  <div className="showcase-mini-preview-head">
                    <span>SAMPLE PREVIEW</span>
                    <span className="showcase-mini-confirm-tag">Confirm required</span>
                  </div>
                  <div className="showcase-mini-preview-row">
                    <span>
                      5 × Rice ·{' '}
                      <strong>
                        <AnimatedNumber
                          value={300}
                          startImmediately
                          duration={1100}
                          formatter={(n) => formatINR(Math.round(n))}
                        />
                      </strong>
                    </span>
                    <span style={{ color: '#059669', fontWeight: 700 }}>
                      +
                      <AnimatedNumber
                        value={75}
                        startImmediately
                        duration={1100}
                        formatter={(n) => formatINR(Math.round(n))}
                      />{' '}
                      profit
                    </span>
                  </div>
                  <div className="showcase-mini-preview-stock">
                    Stock preview: <AnimatedNumber value={50} startImmediately duration={950} />{' '}
                    &rarr; <AnimatedNumber value={45} startImmediately duration={1050} /> packs
                  </div>
                  <div className="showcase-mini-preview-actions" aria-hidden="true">
                    <span className="showcase-mini-btn-confirm">Confirm Sale</span>
                    <span className="showcase-mini-btn-cancel">Cancel</span>
                  </div>
                </div>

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
