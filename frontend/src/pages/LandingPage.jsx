import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  IndianRupee,
  Layers,
  Menu,
  Mic,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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
    a: 'No. DukaanAI runs out of the box with zero external AI API keys using its deterministic local command parser. Optional external LLM integration can be configured in backend environment variables if desired.',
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [previewStep, setPreviewStep] = useState(2); // 1 = preview awaiting confirm, 2 = confirmed
  const [infoModalKey, setInfoModalKey] = useState(null);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="landing-page">
      {/* Section 1: Sticky Navbar */}
      <header className="saas-navbar">
        <div className="saas-nav-inner">
          <button
            type="button"
            className="saas-brand"
            onClick={() => scrollToSection('home')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <span className="saas-brand-mark" aria-hidden="true">
              <Mic size={19} strokeWidth={2.4} />
            </span>
            <span className="saas-brand-text">DukaanAI</span>
          </button>

          <nav className="saas-nav-links" aria-label="Landing navigation">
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
          </nav>

          <div className="saas-nav-actions">
            {isAuthenticated ? (
              <Link to="/app" className="btn btn-primary btn-sm">
                Open DukaanAI Chatbot
                <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Get Started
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
                <Link to="/app" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                  Open Chatbot
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                    Login
                  </Link>
                  <Link to="/signup" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Section 2: Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-grid">
          <div>
            <span className="section-kicker">
              <Sparkles size={13} />
              Voice-First Retail Assistant
            </span>
            <h1 className="hero-title">Your Shop. Your Voice. Your Business, Simplified.</h1>
            <p className="hero-subtitle">
              Meet DukaanAI – your intelligent business assistant that helps you manage sales,
              inventory, purchases and profits through simple voice commands.
            </p>
            <div className="hero-cta-row">
              <Link to={isAuthenticated ? '/app' : '/signup'} className="btn btn-primary">
                {isAuthenticated ? 'Go to Chatbot Workspace' : 'Start for Free'}
                <ArrowRight size={17} />
              </Link>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => scrollToSection('features')}
              >
                Explore Features
              </button>
            </div>
            <div className="hero-trust-row">
              <span className="hero-trust-item">
                <CheckCircle2 size={15} color="#059669" />
                Zero external AI API keys required
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={15} color="#059669" />
                Confirm before saving to MongoDB
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={15} color="#059669" />
                Voice + text command fallback
              </span>
            </div>
          </div>

          {/* Realistic Product Dashboard Preview */}
          <div className="hero-visual-stack">
            <div className="hero-product-frame" aria-label="Sample Store Preview">
              <div className="hero-frame-topbar">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span>DukaanAI Workspace · Sample Store Preview</span>
                <span className="badge badge-blue" style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                  Illustrative
                </span>
              </div>

              <div className="hero-frame-body">
                <div className="hero-kpi-mini-grid">
                  <div className="hero-kpi-mini">
                    <div className="hero-kpi-mini-label">Today&apos;s Sales</div>
                    <div className="hero-kpi-mini-val tabular-nums">₹4,850</div>
                  </div>
                  <div className="hero-kpi-mini">
                    <div className="hero-kpi-mini-label">Total Products</div>
                    <div className="hero-kpi-mini-val tabular-nums">24 SKUs</div>
                  </div>
                  <div className="hero-kpi-mini">
                    <div className="hero-kpi-mini-label">Inventory Alerts</div>
                    <div className="hero-kpi-mini-val tabular-nums" style={{ color: '#d97706' }}>
                      2 Low
                    </div>
                  </div>
                  <div className="hero-kpi-mini" style={{ background: '#ecfdf5', borderColor: '#a7f3d0' }}>
                    <div className="hero-kpi-mini-label" style={{ color: '#047857' }}>
                      Gross Profit
                    </div>
                    <div className="hero-kpi-mini-val tabular-nums" style={{ color: '#059669' }}>
                      ₹940
                    </div>
                  </div>
                </div>

                <div className="hero-voice-card">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: '#2563eb',
                      }}
                    >
                      <Mic size={14} />
                      Voice Command Captured
                    </span>
                    <span style={{ fontSize: '0.74rem', color: '#64748b' }}>Verified Preview</span>
                  </div>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0f172a', marginBottom: 10 }}>
                    &ldquo;I sold 5 packets of rice and 3 litres of cooking oil.&rdquo;
                  </p>
                  <div className="mini-ui-preview" style={{ marginTop: 0, background: '#ffffff' }}>
                    <div className="mini-ui-row">
                      <span>Rice packet (5 × ₹60)</span>
                      <strong className="tabular-nums">₹300</strong>
                    </div>
                    <div className="mini-ui-row">
                      <span>Cooking oil (3 × ₹150)</span>
                      <strong className="tabular-nums">₹450</strong>
                    </div>
                    <div className="mini-ui-row">
                      <span style={{ color: '#059669', fontWeight: 700 }}>Gross Profit</span>
                      <strong className="tabular-nums" style={{ color: '#059669' }}>
                        ₹150
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="hero-floating-pill">
              <CheckCircle2 size={16} color="#34d399" />
              <span>Stock updated automatically on confirmation</span>
            </div>
          </div>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#2563eb', fontWeight: 700 }}>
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#b45309', fontWeight: 700 }}>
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
      <section className="landing-section">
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
                  <div
                    className="mini-ui-preview"
                    style={{ background: '#ffffff', marginTop: 10 }}
                  >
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#64748b', fontSize: '0.85rem' }}>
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
          <p>
            Start managing your shop with the power of voice and intelligent automation.
          </p>
          <Link to={isAuthenticated ? '/app' : '/signup'} className="btn btn-primary">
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
                <Mic size={18} />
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
