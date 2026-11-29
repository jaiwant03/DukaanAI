import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Box,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  IndianRupee,
  Layers,
  Lightbulb,
  Menu,
  Mic,
  Package,
  Play,
  Rocket,
  Send,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';

const HERO_SIX_HIGHLIGHTS = [
  { icon: Mic, label: 'Voice-Based Sales Recording' },
  { icon: Box, label: 'Smart Inventory Management' },
  { icon: BarChart3, label: 'Sales & Profit Analysis' },
  { icon: ShoppingCart, label: 'Purchase & Stock Tracking' },
  { icon: Lightbulb, label: 'Business Insights' },
  { icon: Globe, label: 'Multilingual Support' },
];

const PROBLEMS = [
  {
    title: 'Manual sales recording',
    desc: 'Writing every customer order in paper notebooks slows down your counter during busy hours.',
  },
  {
    title: 'Difficulty tracking inventory',
    desc: 'Knowing exact stock across packets, litres, and kilograms is nearly impossible without live updates.',
  },
  {
    title: 'Unclear daily profits',
    desc: 'Knowing total cash in the drawer does not tell you actual gross profit after purchase costs.',
  },
  {
    title: 'Time-consuming calculations',
    desc: 'Summing dozens of bills and checking item margins manually every night wastes valuable family time.',
  },
  {
    title: 'Missed restocking requirements',
    desc: 'Popular staples run out unexpectedly because low-stock alerts are caught too late.',
  },
  {
    title: 'Complicated business software',
    desc: 'Traditional billing tools require complex keyboard entry and training designed for large supermarkets.',
  },
];

const SOLUTIONS = [
  {
    icon: Mic,
    title: 'Voice-Based Sales Recording',
    desc: 'Speak everyday transactions naturally while serving customers at your counter.',
    preview: 'Command: "I sold 5 packets of rice and 3 litres of cooking oil."',
  },
  {
    icon: Package,
    title: 'Smart Inventory Management',
    desc: 'Every confirmed sale automatically reduces stock and writes an audit movement entry.',
    preview: 'Rice packet: 50 → 45 packets · Cooking oil: 30 → 27 litres',
  },
  {
    icon: TrendingUp,
    title: 'Sales and Profit Analysis',
    desc: 'Instant backend calculation of revenue, purchase cost, and gross profit per transaction.',
    preview: 'Revenue ₹750 − Cost ₹600 = Gross Profit ₹150',
  },
  {
    icon: Layers,
    title: 'Purchase and Stock Tracking',
    desc: 'Restock products in one click and maintain full movement history for every SKU.',
    preview: 'RESTOCK +10 packs · SALE −5 packets · Audit logged',
  },
  {
    icon: BarChart3,
    title: 'Business Insights',
    desc: 'Identify top-selling products and store trends computed strictly from recorded sales.',
    preview: 'Top product: Rice packet · Derived from confirmed bills',
  },
  {
    icon: Globe,
    title: 'Multilingual Interaction',
    desc: 'Primary English voice recognition plus selectable Hindi and Tamil browser speech modes.',
    preview: 'Languages: English (India) · हिन्दी · தமிழ்',
  },
];

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Sign up and set up your shop.',
    desc: 'Create your shop account in seconds with optional starter staples ready to test immediately.',
  },
  {
    step: '2',
    title: 'Speak naturally to DukaanAI.',
    desc: 'Tap the microphone or type a command like "I sold 5 packets of rice and 3 litres of cooking oil."',
  },
  {
    step: '3',
    title: 'Review and confirm the interpreted transaction.',
    desc: 'Verify product quantities, live selling prices, revenue, cost, and gross profit before saving.',
  },
  {
    step: '4',
    title: 'DukaanAI updates your business records and provides insights.',
    desc: 'MongoDB stores the transaction, updates stock automatically, and speaks back your confirmation.',
  },
];

const BENEFITS = [
  {
    icon: Clock,
    title: 'Less manual work',
    desc: 'Skip tedious ledger writing and end-of-day tallying.',
  },
  {
    icon: Mic,
    title: 'Faster sales recording',
    desc: 'Log multi-item customer purchases in a single spoken sentence.',
  },
  {
    icon: Package,
    title: 'Better inventory control',
    desc: 'Know exact remaining quantities across every product unit.',
  },
  {
    icon: IndianRupee,
    title: 'Clearer profit visibility',
    desc: 'Track real gross profit alongside daily sales revenue.',
  },
  {
    icon: Sparkles,
    title: 'Easy voice-based interaction',
    desc: 'Designed like a familiar chat assistant with text fallback anytime.',
  },
  {
    icon: ShoppingBag,
    title: 'More time to focus on customers',
    desc: 'Keep queues moving smoothly at your retail counter.',
  },
];

const FAQS = [
  {
    q: 'What is DukaanAI?',
    a: 'DukaanAI is a voice-first smart retail business assistant built on the MERN stack (MongoDB, Express, React, Node.js) that helps small shop owners record sales, manage inventory, and view gross profit through natural conversation.',
  },
  {
    q: 'Who can use DukaanAI?',
    a: 'Independent grocery stores, kirana shops, provision merchants, and small retail counter owners who want fast billing and inventory clarity without complex POS setups.',
  },
  {
    q: 'Can I record sales using voice?',
    a: 'Yes. In supported browsers like Chrome and Edge, DukaanAI uses the Web Speech API to transcribe your voice command and SpeechSynthesis to read back confirmations, with full text input available whenever a microphone is unavailable.',
  },
  {
    q: 'Does DukaanAI track inventory?',
    a: 'Yes. Inventory is never changed during preview; once you confirm a sale, DukaanAI atomically verifies stock availability, deducts sold quantities in MongoDB, and records an inventory movement log.',
  },
  {
    q: 'Can I view my business profit?',
    a: 'Yes. Every product stores both selling price and purchase cost, allowing the backend to compute line-item and daily gross profit accurately from your confirmed sales.',
  },
  {
    q: 'Does DukaanAI require an AI API key?',
    a: 'No. DukaanAI runs out of the box with zero external AI API keys using its deterministic local command parser. Optional external LLM integration (Groq, OpenAI, or Gemini) can be enabled in backend environment variables.',
  },
  {
    q: 'Is my business data stored securely?',
    a: 'Yes. User passwords are salted and hashed with Node.js scrypt before storage, sessions use hashed Bearer tokens stored in MongoDB, and every product, sale, inventory, and conversation query is scoped strictly to your authenticated shop account.',
  },
];

const INFO_MODALS = {
  about: {
    title: 'About DukaanAI',
    body: 'DukaanAI is a voice-first retail assistant designed to simplify daily sales logging, inventory management, and gross profit tracking for small Indian retail merchants.',
  },
  contact: {
    title: 'Contact & Support',
    body: 'For hackathon evaluation questions or pilot inquiries, please reach out via the project repository documentation or run DukaanAI locally using Docker Compose.',
  },
  privacy: {
    title: 'Privacy Policy Summary',
    body: 'Your shop inventory, sales records, and chatbot conversations are scoped strictly to your authenticated store account in MongoDB. Passwords are hashed using salted scrypt and never stored in plaintext.',
  },
  terms: {
    title: 'Terms of Service Summary',
    body: 'DukaanAI provides retail sales and inventory assistance tools. Shop owners remain responsible for reviewing and confirming each transaction preview before final database recording.',
  },
};

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { overview } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [previewStep, setPreviewStep] = useState(2);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [infoModalKey, setInfoModalKey] = useState(null);

  const scrollToSection = (id) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Use real authenticated store data when signed in; otherwise clearly labeled sample demo store preview
  const isLiveUserOverview = Boolean(isAuthenticated && overview);
  const heroSales = isLiveUserOverview ? formatINR(overview.today?.revenue || 0) : '₹750';
  const heroProducts = isLiveUserOverview
    ? overview.inventorySummary?.totalProducts ?? 0
    : 6;
  const heroLowStock = isLiveUserOverview
    ? overview.inventorySummary?.lowStockCount ?? 0
    : 0;
  const heroProfit = isLiveUserOverview
    ? formatINR(overview.today?.grossProfit || 0)
    : '₹150';

  return (
    <div className="landing-page">
      {/* 1. Clean White Sticky Navbar */}
      <header className="saas-navbar">
        <div className="saas-nav-inner">
          <button
            type="button"
            className="saas-brand"
            onClick={() => scrollToSection('home')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <span className="saas-brand-mark" aria-hidden="true">
              <ShoppingBag size={20} strokeWidth={2.3} />
            </span>
            <span className="saas-brand-text">DukaanAI</span>
          </button>

          <nav className="saas-nav-links" aria-label="Landing navigation">
            {[
              { id: 'home', label: 'Home' },
              { id: 'features', label: 'Features' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'benefits', label: 'Benefits' },
              { id: 'faq', label: 'FAQ' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`saas-nav-link ${activeNav === item.id ? 'active' : ''}`}
                onClick={() => scrollToSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="saas-nav-actions">
            {isAuthenticated ? (
              <Link to="/app" className="btn btn-primary btn-pill-sm">
                Open Chatbot
                <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-pill-sm">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary btn-pill-sm">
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
            <button type="button" className="saas-nav-link" onClick={() => scrollToSection('home')}>
              Home
            </button>
            <button
              type="button"
              className="saas-nav-link"
              onClick={() => scrollToSection('features')}
            >
              Features
            </button>
            <button
              type="button"
              className="saas-nav-link"
              onClick={() => scrollToSection('how-it-works')}
            >
              How It Works
            </button>
            <button
              type="button"
              className="saas-nav-link"
              onClick={() => scrollToSection('benefits')}
            >
              Benefits
            </button>
            <button type="button" className="saas-nav-link" onClick={() => scrollToSection('faq')}>
              FAQ
            </button>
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

      {/* 2. Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-grid">
          {/* Left Column */}
          <div>
            <span className="hero-kicker-pill">
              <Sparkles size={14} color="#2563eb" />
              AI-Powered Business Assistant
            </span>

            <h1 className="hero-title">
              <span className="hero-line hero-line-1">Your Shop. Your Voice.</span>
              <span className="hero-line hero-line-2">Your Business,</span>
              <span className="hero-line hero-line-3">
                <span className="hero-highlight-word">
                  Simplified.
                  <svg
                    className="hero-underline-svg"
                    viewBox="0 0 220 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      className="hero-underline-path"
                      d="M3 10.5C58 3.5 148 2.5 217 8.5"
                      stroke="#3B82F6"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p className="hero-subtitle">
              Meet <strong>DukaanAI</strong> – your intelligent business assistant that helps you
              manage sales, inventory, purchases and profits through simple voice commands.
            </p>

            <div className="hero-cta-row">
              <Link to={isAuthenticated ? '/app' : '/signup'} className="btn btn-primary btn-pill">
                <Rocket size={17} />
                {isAuthenticated ? 'Open Chatbot' : 'Start for Free'}
                <ArrowRight size={17} />
              </Link>

              <button
                type="button"
                className="watch-demo-btn"
                onClick={() => setDemoModalOpen(true)}
              >
                <span className="watch-demo-play" aria-hidden="true">
                  <Play size={13} fill="#ffffff" />
                </span>
                Watch Demo
              </button>
            </div>

            {/* Truthful capability highlights (no fabricated user counts or ratings) */}
            <div className="hero-capabilities-row" aria-label="Core capabilities">
              <div className="hero-cap-item">
                <span className="hero-cap-icon">
                  <Store size={18} color="#2563eb" />
                </span>
                <div>
                  <div className="hero-cap-title">Voice-First</div>
                  <div className="hero-cap-sub">Speak &amp; Confirm Sales</div>
                </div>
              </div>

              <div className="hero-cap-item">
                <span className="hero-cap-icon">
                  <ShieldCheck size={18} color="#d97706" />
                </span>
                <div>
                  <div className="hero-cap-title">Zero API Keys</div>
                  <div className="hero-cap-sub">Local Parser Built In</div>
                </div>
              </div>

              <div className="hero-cap-item">
                <span className="hero-cap-icon">
                  <Zap size={18} color="#2563eb" />
                </span>
                <div>
                  <div className="hero-cap-title">MongoDB Sync</div>
                  <div className="hero-cap-sub">Auto Stock &amp; Profit</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Indian Retail Owner + Today's Business Overview + Voice Powered + Chatbot Phone */}
          <div className="hero-showcase">
            {/* Floating Today's Business Overview Card */}
            <div className="hero-overview-float" aria-label="Today's Business Overview preview">
              <div className="hero-overview-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <TrendingUp size={15} color="#059669" />
                  <span>Today&apos;s Business Overview</span>
                </span>
                <span
                  className={`badge ${isLiveUserOverview ? 'badge-success' : 'badge-blue'}`}
                  style={{ fontSize: '0.68rem', padding: '2px 8px' }}
                >
                  {isLiveUserOverview ? 'Live Store' : 'Sample Preview'}
                </span>
              </div>

              <div className="hero-overview-tiles">
                <div className="overview-mini-tile blue">
                  <ShoppingBag size={14} color="#2563eb" />
                  <div className="overview-mini-val tabular-nums">{heroSales}</div>
                  <div className="overview-mini-lbl">Sales Today</div>
                </div>
                <div className="overview-mini-tile green">
                  <Package size={14} color="#059669" />
                  <div className="overview-mini-val tabular-nums">{heroProducts}</div>
                  <div className="overview-mini-lbl">Products</div>
                </div>
                <div className="overview-mini-tile amber">
                  <Bell size={14} color="#ea580c" />
                  <div className="overview-mini-val tabular-nums">{heroLowStock}</div>
                  <div className="overview-mini-lbl">Low Stock</div>
                </div>
                <div className="overview-mini-tile indigo">
                  <TrendingUp size={14} color="#4f46e5" />
                  <div className="overview-mini-val tabular-nums">{heroProfit}</div>
                  <div className="overview-mini-lbl">Profit</div>
                </div>
              </div>
            </div>

            {/* Indian Retail Shop Owner Photograph */}
            <div className="hero-arch-backdrop">
              <img
                src="/images/shop-owner.jpg"
                alt="Indian retail shop owner using DukaanAI voice assistant at his store counter"
                className="hero-owner-img"
              />
            </div>

            {/* Subtle Voice Arc Decoration */}
            <svg
              className="hero-sound-arcs"
              width="42"
              height="42"
              viewBox="0 0 42 42"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 14C15 17 15 25 10 28"
                stroke="#3B82F6"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M19 8C27 14 27 28 19 34"
                stroke="#60A5FA"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            {/* Floating Voice Powered Pill */}
            <div className="hero-voice-powered-pill">
              <span className="voice-powered-badge">
                <Mic size={19} />
              </span>
              <div>
                <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0f172a' }}>
                  Voice Powered
                </div>
                <div style={{ fontSize: '0.73rem', color: '#64748b', fontWeight: 500 }}>
                  Just speak, we&apos;ll handle the rest!
                </div>
              </div>
            </div>

            {/* Premium Chatbot Phone Mockup */}
            <div className="hero-phone-mockup" aria-label="DukaanAI mobile chatbot preview">
              <div className="phone-screen">
                <div className="phone-notch" />
                <div className="phone-app-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 7,
                        background: '#2563eb',
                        color: '#ffffff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ShoppingBag size={13} />
                    </span>
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0f172a' }}>
                        DukaanAI
                      </div>
                      <div
                        style={{
                          fontSize: '0.64rem',
                          color: '#059669',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: '#10b981',
                          }}
                        />
                        Online
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>•••</span>
                </div>

                <div className="phone-chat-body">
                  <div className="phone-bubble-user">I sold 5 packets of rice today.</div>

                  <div className="phone-bubble-ai">
                    Great! I&apos;ve recorded your sale of 5 packets of rice. Your inventory has
                    been updated.
                  </div>

                  <div className="phone-confirm-chip">
                    <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#065f46' }}>
                        Sale Confirmed!
                      </div>
                      <div style={{ fontSize: '0.67rem', color: '#047857', fontWeight: 600 }}>
                        ₹300 · 5 packets
                      </div>
                    </div>
                  </div>
                </div>

                <div className="phone-mic-dock">
                  <div className="phone-wave-bars" aria-hidden="true">
                    <span style={{ height: 8 }} />
                    <span style={{ height: 15 }} />
                    <span style={{ height: 10 }} />
                    <span style={{ height: 18 }} />
                    <span style={{ height: 11 }} />
                  </div>
                  <div className="phone-mic-circle" aria-hidden="true">
                    <Mic size={17} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div className="phone-wave-bars" aria-hidden="true">
                      <span style={{ height: 12 }} />
                      <span style={{ height: 17 }} />
                      <span style={{ height: 9 }} />
                    </div>
                    <Send size={14} color="#2563eb" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Feature Highlights Strip at Bottom of Hero */}
        <div className="hero-feature-strip" aria-label="Six core capabilities">
          {HERO_SIX_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                className="hero-strip-item"
                onClick={() => scrollToSection('features')}
              >
                <span className="hero-strip-icon">
                  <Icon size={22} strokeWidth={2} />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Problem Statement */}
      <section className="landing-section">
        <div className="landing-inner">
          <div className="section-center-header">
            <span className="section-kicker">The Everyday Challenge</span>
            <h2 className="section-heading">Running a Shop Shouldn&apos;t Be Complicated.</h2>
            <p className="section-lead">
              Small retail shop owners spend hours juggling customer counters, paper registers, and
              manual stock checks instead of focusing on growth.
            </p>
          </div>

          <div className="saas-grid-3">
            {PROBLEMS.map((item) => (
              <div key={item.title} className="saas-card">
                <div className="saas-icon-box danger">
                  <AlertTriangle size={20} />
                </div>
                <h3 style={{ fontSize: '1.06rem', fontWeight: 700, marginBottom: 8 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.93rem', color: '#475569', lineHeight: 1.55 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Our Solution */}
      <section className="landing-section landing-section-alt">
        <div className="landing-inner">
          <div className="section-center-header">
            <span className="section-kicker">Our Solution</span>
            <h2 className="section-heading">Meet Your Smart Retail Assistant.</h2>
            <p className="section-lead">
              DukaanAI turns natural spoken commands into accurate billing records, live inventory
              deductions, and actionable profit summaries.
            </p>
          </div>

          <div className="saas-grid-3">
            {SOLUTIONS.map((sol) => {
              const Icon = sol.icon;
              return (
                <div key={sol.title} className="saas-card">
                  <div className="saas-icon-box">
                    <Icon size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 8 }}>
                    {sol.title}
                  </h3>
                  <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.55 }}>
                    {sol.desc}
                  </p>
                  <div className="mini-ui-preview" style={{ color: '#0f172a', fontWeight: 600 }}>
                    {sol.preview}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Product Features */}
      <section id="features" className="landing-section">
        <div className="landing-inner">
          <div className="section-center-header">
            <span className="section-kicker">Product Features</span>
            <h2 className="section-heading">Everything Your Counter Needs in One Assistant</h2>
            <p className="section-lead">
              Each preview below illustrates real workflows connected to MongoDB once you sign in
              to your store workspace.
            </p>
          </div>

          <div className="saas-grid-3">
            <div className="saas-card">
              <span className="badge badge-blue" style={{ marginBottom: 10 }}>
                Feature 1 · Voice Assistant
              </span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 6 }}>
                Voice Assistant
              </h3>
              <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                Record sales naturally by speaking.
              </p>
              <div className="mini-ui-preview">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    color: '#2563eb',
                    fontWeight: 700,
                  }}
                >
                  <Mic size={15} />
                  <span>Listening (en-IN)</span>
                </div>
                <div style={{ marginTop: 8, color: '#0f172a', fontWeight: 600 }}>
                  &ldquo;2 kg sugar and 4 milk packets&rdquo;
                </div>
              </div>
            </div>

            <div className="saas-card">
              <span className="badge badge-blue" style={{ marginBottom: 10 }}>
                Feature 2 · Inventory Intelligence
              </span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 6 }}>
                Inventory Intelligence
              </h3>
              <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                Know your available stock and identify products that need restocking.
              </p>
              <div className="mini-ui-preview">
                <div className="mini-ui-row">
                  <span>Rice packet</span>
                  <strong className="badge badge-success">45 packets</strong>
                </div>
                <div className="mini-ui-row">
                  <span>Cooking oil (1L)</span>
                  <strong className="badge badge-success">27 litres</strong>
                </div>
              </div>
            </div>

            <div className="saas-card">
              <span className="badge badge-blue" style={{ marginBottom: 10 }}>
                Feature 3 · Sales Tracking
              </span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 6 }}>
                Sales Tracking
              </h3>
              <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                Monitor daily, weekly and monthly sales.
              </p>
              <div className="mini-ui-preview">
                <div className="mini-ui-row">
                  <span>TXN-20261129-A1</span>
                  <strong className="tabular-nums">₹750</strong>
                </div>
                <div className="mini-ui-row">
                  <span>TXN-20261129-B4</span>
                  <strong className="tabular-nums">₹320</strong>
                </div>
              </div>
            </div>

            <div className="saas-card">
              <span className="badge badge-blue" style={{ marginBottom: 10 }}>
                Feature 4 · Profit Insights
              </span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 6 }}>
                Profit Insights
              </h3>
              <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                Understand your revenue, costs and gross profit.
              </p>
              <div className="mini-ui-preview">
                <div className="mini-ui-row">
                  <span>Revenue</span>
                  <strong className="tabular-nums">₹750</strong>
                </div>
                <div className="mini-ui-row">
                  <span>Purchase Cost</span>
                  <strong className="tabular-nums">₹600</strong>
                </div>
                <div className="mini-ui-row">
                  <span style={{ color: '#059669', fontWeight: 700 }}>Gross Profit</span>
                  <strong className="tabular-nums" style={{ color: '#059669' }}>
                    ₹150
                  </strong>
                </div>
              </div>
            </div>

            <div className="saas-card">
              <span className="badge badge-warning" style={{ marginBottom: 10 }}>
                Feature 5 · Smart Alerts
              </span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 6 }}>
                Smart Alerts
              </h3>
              <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                Get notified about low-stock products.
              </p>
              <div className="mini-ui-preview">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    color: '#b45309',
                    fontWeight: 700,
                  }}
                >
                  <Bell size={15} />
                  <span>Threshold Reached</span>
                </div>
                <div style={{ marginTop: 6, color: '#334155' }}>
                  Tea powder (250 g): 5 packs remaining (threshold: 6)
                </div>
              </div>
            </div>

            <div className="saas-card">
              <span className="badge badge-blue" style={{ marginBottom: 10 }}>
                Feature 6 · Business Analytics
              </span>
              <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 6 }}>
                Business Analytics
              </h3>
              <p style={{ fontSize: '0.92rem', color: '#475569' }}>
                Understand your shop&apos;s performance through meaningful insights.
              </p>
              <div className="mini-ui-preview">
                <div className="mini-ui-row">
                  <span>Top Seller</span>
                  <strong>Rice packet</strong>
                </div>
                <div className="mini-ui-row">
                  <span>Realized Margin</span>
                  <strong style={{ color: '#059669' }}>20.0%</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: How It Works */}
      <section id="how-it-works" className="landing-section landing-section-alt">
        <div className="landing-inner">
          <div className="section-center-header">
            <span className="section-kicker">How It Works</span>
            <h2 className="section-heading">From Spoken Words to Updated Books in 4 Steps</h2>
            <p className="section-lead">
              A structured confirmation loop ensures accuracy before any inventory or ledger record
              changes.
            </p>
          </div>

          <div className="timeline-grid">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="timeline-step">
                <div className="timeline-num">{item.step}</div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: 8 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.55 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Interactive Chatbot Preview (Read-Only Demo) */}
      <section id="chatbot-preview" className="landing-section">
        <div className="landing-inner">
          <div className="section-center-header">
            <span className="section-kicker">Chatbot Preview</span>
            <h2 className="section-heading">See DukaanAI in Action Before Signing Up</h2>
            <p className="section-lead">
              Interactive sample conversation below demonstrates our confirm-before-save workflow
              without modifying your live store database.
            </p>
          </div>

          <div className="landing-chat-shell">
            <div className="landing-chat-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="saas-brand-mark" style={{ width: 30, height: 30 }}>
                  <Mic size={15} />
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    DukaanAI Assistant Preview
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Simulated interactive preview (no DB writes)
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${previewStep === 1 ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPreviewStep(1)}
                >
                  1. Preview Step
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${previewStep === 2 ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPreviewStep(2)}
                >
                  2. Confirmed Step
                </button>
              </div>
            </div>

            <div className="landing-chat-stream">
              <div className="chat-bubble-row user">
                <div className="chat-avatar user">You</div>
                <div className="chat-bubble user">I sold 5 packets of rice today.</div>
              </div>

              <div className="chat-bubble-row assistant">
                <div className="chat-avatar assistant">AI</div>
                <div className="chat-bubble assistant">
                  <p>
                    I understood that you sold 5 packets of rice. Would you like to confirm this
                    transaction?
                  </p>
                  <div className="mini-ui-preview" style={{ background: '#ffffff', marginTop: 10 }}>
                    <div className="mini-ui-row">
                      <span>Rice packet × 5 packets</span>
                      <strong className="tabular-nums">₹300</strong>
                    </div>
                    <div className="mini-ui-row">
                      <span>Purchase Cost</span>
                      <span className="tabular-nums">₹225</span>
                    </div>
                    <div className="mini-ui-row">
                      <span style={{ color: '#059669', fontWeight: 700 }}>Expected Profit</span>
                      <strong className="tabular-nums" style={{ color: '#059669' }}>
                        ₹75
                      </strong>
                    </div>
                  </div>
                  {previewStep === 1 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        onClick={() => setPreviewStep(2)}
                      >
                        Confirm Sale
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setPreviewStep(1)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {previewStep === 2 && (
                <>
                  <div className="chat-bubble-row user">
                    <div className="chat-avatar user">You</div>
                    <div className="chat-bubble user">Yes, confirm.</div>
                  </div>

                  <div className="chat-bubble-row assistant">
                    <div className="chat-avatar assistant">AI</div>
                    <div className="chat-bubble assistant">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          color: '#059669',
                          fontWeight: 700,
                          marginBottom: 4,
                        }}
                      >
                        <CheckCircle2 size={16} />
                        Confirmed &amp; Updated
                      </div>
                      Your sale has been recorded successfully. Your inventory has been updated.
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="landing-chat-footer">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#64748b',
                  fontSize: '0.85rem',
                }}
              >
                <Mic size={16} color="#2563eb" />
                <span>Ready for voice or text commands inside your workspace</span>
              </div>
              <Link to={isAuthenticated ? '/app' : '/signup'} className="btn btn-primary btn-sm">
                Try Live Chatbot
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Benefits */}
      <section id="benefits" className="landing-section landing-section-alt">
        <div className="landing-inner">
          <div className="section-center-header">
            <span className="section-kicker">Benefits for Shop Owners</span>
            <h2 className="section-heading">Built for Real Indian Retail Counters</h2>
            <p className="section-lead">
              Practical speed, financial clarity, and dependable offline-capable parsing that fits
              everyday shop workflows.
            </p>
          </div>

          <div className="saas-grid-3">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="saas-card">
                  <div className="saas-icon-box success">
                    <Icon size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>
                    {b.title}
                  </h3>
                  <p style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.55 }}>
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 9: FAQ */}
      <section id="faq" className="landing-section">
        <div className="landing-inner">
          <div className="section-center-header">
            <span className="section-kicker">FAQ</span>
            <h2 className="section-heading">Frequently Asked Questions</h2>
            <p className="section-lead">
              Clear answers about voice support, database security, and zero-key startup.
            </p>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-question-btn"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.18s ease',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  {isOpen && <div className="faq-answer">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 10: Final CTA */}
      <section className="cta-banner">
        <div className="landing-inner">
          <h2>Your Business Deserves a Smarter Way to Grow.</h2>
          <p>Start managing your shop with the power of voice and intelligent automation.</p>
          <Link to={isAuthenticated ? '/app' : '/signup'} className="btn btn-primary btn-pill">
            Get Started with DukaanAI
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Section 11: Footer */}
      <footer className="saas-footer">
        <div className="footer-grid">
          <div>
            <div className="saas-brand" style={{ marginBottom: 12 }}>
              <span className="saas-brand-mark" aria-hidden="true">
                <ShoppingBag size={18} />
              </span>
              <span className="saas-brand-text">DukaanAI</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#64748b', maxWidth: 320, lineHeight: 1.6 }}>
              Voice-first smart retail business assistant helping independent shopkeepers manage
              sales, inventory, and gross profit effortlessly.
            </p>
          </div>

          <div>
            <div className="footer-col-title">Product</div>
            <div className="footer-links">
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => scrollToSection('home')}
              >
                Home
              </button>
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => scrollToSection('features')}
              >
                Features
              </button>
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => scrollToSection('how-it-works')}
              >
                How It Works
              </button>
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => scrollToSection('benefits')}
              >
                Benefits
              </button>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Account</div>
            <div className="footer-links">
              <Link to="/login" className="footer-link-btn">
                Login
              </Link>
              <Link to="/signup" className="footer-link-btn">
                Get Started
              </Link>
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => scrollToSection('faq')}
              >
                FAQ
              </button>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Company &amp; Legal</div>
            <div className="footer-links">
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => setInfoModalKey('about')}
              >
                About
              </button>
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => setInfoModalKey('contact')}
              >
                Contact
              </button>
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => setInfoModalKey('privacy')}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                className="footer-link-btn"
                onClick={() => setInfoModalKey('terms')}
              >
                Terms of Service
              </button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} DukaanAI. All rights reserved.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={15} color="#059669" />
            Built with React, Express, MongoDB &amp; Docker
          </span>
        </div>
      </footer>

      {/* Watch Demo Interactive Modal */}
      {demoModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="DukaanAI Demo Walkthrough"
          onClick={() => setDemoModalOpen(false)}
        >
          <div className="modal-card" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>DukaanAI 3-Step Voice Demo</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setDemoModalOpen(false)}
                aria-label="Close demo modal"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <div className="mini-ui-preview" style={{ marginTop: 0 }}>
                <strong style={{ color: '#2563eb' }}>1. Speak or Type Command</strong>
                <p style={{ marginTop: 4, color: '#334155' }}>
                  &ldquo;I sold 5 packets of rice and 3 litres of cooking oil.&rdquo;
                </p>
              </div>
              <div className="mini-ui-preview" style={{ marginTop: 0 }}>
                <strong style={{ color: '#2563eb' }}>2. Verify Live Calculation Preview</strong>
                <p style={{ marginTop: 4, color: '#334155' }}>
                  Rice (5 × ₹60 = ₹300) + Cooking oil (3 × ₹150 = ₹450) → Revenue ₹750 · Cost ₹600 ·
                  Gross Profit ₹150. Stock stays untouched until you confirm.
                </p>
              </div>
              <div className="mini-ui-preview" style={{ marginTop: 0 }}>
                <strong style={{ color: '#059669' }}>3. Confirm &amp; Auto-Update</strong>
                <p style={{ marginTop: 4, color: '#334155' }}>
                  MongoDB saves the sale, reduces Rice to 45 packets and Oil to 27 litres, updates
                  insights, and reads back a spoken confirmation.
                </p>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 10,
                marginTop: 18,
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setDemoModalOpen(false);
                  scrollToSection('chatbot-preview');
                }}
              >
                View Interactive Preview
              </button>
              <Link
                to={isAuthenticated ? '/app' : '/login'}
                className="btn btn-primary btn-sm"
                onClick={() => setDemoModalOpen(false)}
              >
                Try Live in App
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {infoModalKey && INFO_MODALS[infoModalKey] && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setInfoModalKey(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                {INFO_MODALS[infoModalKey].title}
              </h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setInfoModalKey(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ color: '#334155', fontSize: '0.94rem', lineHeight: 1.6 }}>
              {INFO_MODALS[infoModalKey].body}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setInfoModalKey(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
