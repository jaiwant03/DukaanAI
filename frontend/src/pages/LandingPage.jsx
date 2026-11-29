import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Box,
  Calculator,
  Check,
  CheckCircle2,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  Layers,
  Mail,
  Mic,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import PublicNavbar from '../components/PublicNavbar';
import AnimatedNumber from '../components/AnimatedNumber';
import HeroPhoneShowcase from '../components/HeroPhoneShowcase';
import LandingShoppingCartSvg from '../components/LandingShoppingCartSvg';

const TERMINAL_PROMPTS = [
  {
    id: 'restock',
    question: 'Which products need immediate restocking?',
    title: 'Low-Stock Warning · Threshold Reached',
    badge: 'Action Needed',
    response:
      'Tea powder (250 g) has 5 packs remaining (minimum threshold: 6). Suggest restocking +10 packs before evening rush.',
  },
  {
    id: 'sales',
    question: "What are today's total sales and gross profit?",
    title: "Today's Verified Ledger Summary",
    badge: 'Live Store Data',
    response:
      'Recorded 5 packets of rice (₹300) and 3 litres cooking oil (₹450). Total revenue ₹750 against ₹600 purchase cost = ₹150 gross profit (20.0% margin).',
  },
  {
    id: 'confirm',
    question: 'How does voice confirmation protect my inventory?',
    title: 'Confirm-Before-Save Safeguard',
    badge: 'Zero Silent Edits',
    response:
      'Spoken bills generate a live preview first. Stock levels and movement logs only update after you tap Confirm or say "Yes, confirm".',
  },
  {
    id: 'top',
    question: 'Which item is performing best this week?',
    title: 'Top Moving SKU Insight',
    badge: 'Computed Metrics',
    response:
      'Rice packet leads unit velocity across confirmed bills with 45 packets left in healthy stock coverage.',
  },
];

const PIPELINE_NODES = [
  {
    icon: Mic,
    boxClass: 'box-blue',
    step: '01',
    title: 'Voice Input',
    desc: 'Speak natural billing sentences at the counter',
    status: 'Speech',
    statusClass: 'status-live',
  },
  {
    icon: Cpu,
    boxClass: 'box-navy',
    step: '02',
    title: 'Command Parser',
    desc: 'Matches product names, units & exact quantities',
    status: 'Matched',
    statusClass: 'status-synced',
  },
  {
    icon: Calculator,
    boxClass: 'box-electric',
    step: '03',
    title: 'Profit Engine',
    desc: 'Calculates selling total, COGS & realized margin',
    status: 'Active',
    statusClass: 'status-active',
    highlight: true,
  },
  {
    icon: CheckCircle2,
    boxClass: 'box-purple',
    step: '04',
    title: 'Bill Confirm',
    desc: 'Owner reviews transaction totals before saving',
    status: 'Verified',
    statusClass: 'status-verified',
  },
  {
    icon: Database,
    boxClass: 'box-green',
    step: '05',
    title: 'MongoDB Sync',
    desc: 'Commits sale, deducts stock & logs movement',
    status: 'Saved',
    statusClass: 'status-completed',
  },
];

const STAGGER_FEATURES = [
  {
    num: 'FEATURE 01',
    tag: 'Voice-First POS',
    tagTone: 'blue',
    icon: Mic,
    title: 'Voice-Based Sales Recording',
    desc: 'Speak everyday shop bills naturally at your counter without halting to type SKUs into complicated POS keyboards.',
    previewTitle: 'Spoken Counter Input',
    previewBadge: 'LISTENING',
    previewTone: 'blue',
    previewLine: '"I sold 2 kg sugar and 4 milk packets today"',
    previewMeta: '✓ Matched 2 products · Preview ready to confirm',
    checks: [
      'Recognizes English (India), Hindi, and Tamil browser speech',
      'Extracts multi-item bills in a single natural sentence',
      'Refuses silent guessing when quantities or names are ambiguous',
    ],
  },
  {
    num: 'FEATURE 02',
    tag: 'Zero Blind Stockouts',
    tagTone: 'green',
    icon: Box,
    title: 'Smart Inventory Management',
    desc: 'Every confirmed bill automatically checks stock sufficiency and updates remaining packets, litres, or kilograms in real time.',
    previewTitle: 'Starter Provision Stock',
    previewBadge: 'LIVE SYNC',
    previewTone: 'green',
    previewLine: 'Rice packet: 45 packets · Cooking oil: 27 litres',
    previewMeta: '✓ Stock safety validated before bill confirmation',
    checks: [
      'Prevents overselling when requested quantity exceeds stock',
      'Supports packets, litres, kilograms, bottles & custom units',
      'Isolated catalog scoped privately to your store account',
    ],
  },
  {
    num: 'FEATURE 03',
    tag: 'True Margin Math',
    tagTone: 'blue',
    icon: TrendingUp,
    title: 'Sales & Profit Analysis',
    desc: 'Go beyond raw cash totals. Each product tracks both selling price and purchase cost to reveal true gross profit.',
    previewTitle: 'Verified Bill Breakdown',
    previewBadge: '20.0% MARGIN',
    previewTone: 'green',
    previewLine: 'Revenue ₹750 − Cost ₹600 = Gross Profit ₹150',
    previewMeta: '✓ Calculated accurately on backend from product costs',
    checks: [
      'Instant revenue, COGS & gross profit per transaction',
      'Daily, weekly, and itemized bill breakdowns',
      'Consistent financial totals across Insights and Sales ledger',
    ],
  },
  {
    num: 'FEATURE 04',
    tag: 'Complete Audit Trail',
    tagTone: 'indigo',
    icon: Layers,
    title: 'Purchase & Stock Tracking',
    desc: 'Add new stock purchases or edit inventory counts anytime while keeping an immutable history of every movement.',
    previewTitle: 'Stock Movement Log',
    previewBadge: 'AUDITED',
    previewTone: 'indigo',
    previewLine: 'RESTOCK +10 Tea powder · SALE −5 Rice packet',
    previewMeta: '✓ Before/after quantities logged on every change',
    checks: [
      'One-click restocking directly inside Inventory view',
      'Tracks INITIAL seed, RESTOCK additions & SALE deductions',
      'Searchable SKU list with editable prices & thresholds',
    ],
  },
  {
    num: 'FEATURE 05',
    tag: 'Early Warnings',
    tagTone: 'amber',
    icon: Bell,
    title: 'Low-Stock Smart Alerts',
    desc: 'Set custom reorder thresholds per staple so slow-burning stock dips surface automatically before shelves empty.',
    previewTitle: 'Threshold Alert Active',
    previewBadge: 'RESTOCK SOON',
    previewTone: 'amber',
    previewLine: 'Tea powder (250 g): 5 packs remaining (threshold: 6)',
    previewMeta: '✓ Surfaced automatically in chatbot & dashboard cards',
    checks: [
      'Per-product configurable minimum threshold counts',
      'Visual amber warnings inside Inventory and Insights',
      'Ask DukaanAI anytime which items are running low',
    ],
  },
  {
    num: 'FEATURE 06',
    tag: 'Conversational Q&A',
    tagTone: 'blue',
    icon: BarChart3,
    title: 'Grounded Business Insights',
    desc: 'Ask natural questions about today’s top seller, revenue, profit, or low stock—computed directly from your store database.',
    previewTitle: 'DukaanAI Store Q&A',
    previewBadge: 'DB GROUNDED',
    previewTone: 'blue',
    previewLine: 'Q: "How much profit did I make today?" → AI: ₹150',
    previewMeta: '✓ Persistent chat history saved across sessions',
    checks: [
      'Multiple conversation threads with saved message history',
      'Zero external paid AI keys needed for core store commands',
      'Spoken confirmation readout option for hands-free counters',
    ],
  },
];

const HOW_STEPS = [
  {
    num: '01',
    icon: Store,
    kicker: 'ONBOARDING',
    stage: 'Store Initialization',
    title: 'Create Your Shop Account',
    desc: 'Register your store name in seconds and optionally pre-load 6 starter Indian staples to test immediately.',
    previewLabel: 'STARTER CATALOG',
    previewBadge: 'READY',
    previewText: 'Pre-load 6 Indian staples in 1 click',
    pill: 'Instant isolated store setup',
  },
  {
    num: '02',
    icon: Mic,
    kicker: 'VOICE CAPTURE',
    stage: 'Natural Input',
    title: 'Speak or Type Any Sale',
    desc: 'Tap the microphone or type a simple line such as "I sold 5 packets of rice today" in natural language.',
    previewLabel: 'COUNTER INPUT',
    previewBadge: 'EN / HI / TA',
    previewText: '"I sold 5 packets of rice today"',
    pill: 'Multi-language voice ready',
  },
  {
    num: '03',
    icon: Calculator,
    kicker: 'MARGIN ENGINE',
    stage: 'Real-Time Preview',
    title: 'Review Preview & Profit',
    desc: 'DukaanAI matches products, validates available stock, and previews exact revenue, cost, and gross profit.',
    previewLabel: 'MARGIN CHECK',
    previewBadge: 'VERIFIED',
    previewText: 'Matches SKUs · Validates stock & margin',
    pill: 'Zero guesswork math',
  },
  {
    num: '04',
    icon: CheckCircle2,
    kicker: 'SAFETY GATE',
    stage: 'Zero-Error Approval',
    title: 'Confirm Before Saving',
    desc: 'Tap Confirm or say "Yes, confirm" to commit the sale—nothing modifies your database until you approve.',
    previewLabel: 'MERCHANT GATE',
    previewBadge: 'SAFEGUARD',
    previewText: 'Tap Confirm or say "Yes, confirm"',
    pill: 'Merchant-approved accuracy',
  },
  {
    num: '05',
    icon: Package,
    kicker: 'STOCK SYNC',
    stage: 'Inventory Ledger',
    title: 'Auto-Update Inventory',
    desc: 'Sold quantities deduct smoothly from inventory, movement entries are logged, and low-stock thresholds alert.',
    previewLabel: 'MOVEMENT LOG',
    previewBadge: 'LIVE SYNC',
    previewText: 'Deducts stock & flags low-stock alerts',
    pill: 'Live movement audit trail',
  },
  {
    num: '06',
    icon: BarChart3,
    kicker: 'PROFIT LEDGER',
    stage: 'Business Intelligence',
    title: 'Track Insights Anytime',
    desc: 'Inspect daily sales history, restock suppliers quickly, or ask DukaanAI questions about your business profit.',
    previewLabel: 'DAILY LEDGER',
    previewBadge: 'REAL-TIME',
    previewText: 'Sales history, restock & profit Q&A',
    pill: 'Real-time gross margin view',
  },
];

const PLAN_CARDS = [
  {
    badge: '',
    tierLabel: 'Single Counter',
    icon: Store,
    name: 'Starter',
    desc: 'Ideal for neighborhood kirana shops and single counters replacing manual registers with voice billing.',
    price: '499',
    unit: '/ month',
    sub: 'Billed monthly • Guided store setup',
    cta: 'Choose Starter',
    to: '/signup',
    popular: false,
    features: [
      'Up to 500 voice & text bills / month',
      'Smart multi-item bill parsing',
      'Confirm-before-save inventory safeguard',
      'Predictive low-stock alerts (1 store)',
      'Daily sales history & gross profit summary',
      'Email onboarding support',
    ],
  },
  {
    badge: 'Most Popular',
    tierLabel: 'Scaling Retail AI',
    icon: TrendingUp,
    name: 'Growth',
    desc: 'Designed for scaling kirana, medical, and general stores needing multi-language voice AI and live profit clarity.',
    price: '1499',
    unit: '/ month',
    sub: 'Billed monthly • Cancel anytime',
    cta: 'Choose Growth',
    to: '/signup',
    popular: true,
    features: [
      'Up to 2,500 bills & restocks / month',
      'English (IN), Hindi & Tamil voice modes',
      'AI Business Q&A grounded in live DB data',
      'One-click supplier restocking workflows',
      'Realized gross profit & COGS margin ledger',
      'Full stock movement audit history',
      'Persistent sidebar conversation threads',
      'Priority merchant support',
    ],
  },
  {
    badge: 'High Velocity',
    tierLabel: 'Multi-Counter SLA',
    icon: ShieldCheck,
    name: 'Professional',
    desc: 'Full-suite operational control for busy supermarkets, pharmacies, and multi-counter retail merchants.',
    price: '3999',
    unit: '/ month',
    sub: 'Billed monthly • Dedicated SLA',
    cta: 'Choose Professional',
    to: '/signup',
    popular: false,
    features: [
      'Up to 10,000 bills & unlimited SKUs',
      'Multi-counter retail operations support',
      'Custom low-stock thresholds & reorder alerts',
      'Private isolated MongoDB store collections',
      'Itemized revenue & profit contribution reports',
      'Optional Groq AI enrichment support',
      'Dedicated onboarding & catalog migration setup',
      '24/7 SLA reliability guarantee',
    ],
  },
];

const FAQS = [
  {
    q: 'What is DukaanAI?',
    a: 'DukaanAI is an intelligent voice-first retail assistant that lets shopkeepers record customer sales, inspect inventory, restock items, and monitor gross profits using simple spoken or typed commands.',
  },
  {
    q: 'Who can use DukaanAI?',
    a: 'Independent grocery stores, kirana shops, provision merchants, and retail counter owners who want fast billing and clear inventory tracking without complex POS setups.',
  },
  {
    q: 'Can I record sales using voice?',
    a: 'Yes. In supported browsers like Chrome and Edge, simply tap the microphone to speak your sale and hear spoken confirmation back—with fast text typing always available anytime.',
  },
  {
    q: 'Does DukaanAI track inventory?',
    a: 'Yes. Inventory never changes while previewing a bill; once you confirm a sale, DukaanAI verifies available stock, deducts sold quantities automatically, and keeps a full stock movement history.',
  },
  {
    q: 'Can I view my business profit?',
    a: 'Yes. Each product tracks both selling price and purchase cost, so DukaanAI calculates line-item and daily gross profit accurately from every confirmed transaction.',
  },
  {
    q: 'Does DukaanAI require an external paid AI API key?',
    a: 'No. Core voice-to-sale parsing, inventory validation, business Q&A, and profit calculations work out of the box with zero mandatory external API keys.',
  },
  {
    q: 'Is my business data stored securely?',
    a: 'Yes. Accounts use salted scrypt password hashing, token-based sessions, and strict store-level isolation so only your signed-in account accesses your shop records.',
  },
];

const INFO_MODALS = {
  about: {
    title: 'About DukaanAI',
    body: 'DukaanAI is a voice-first smart retail assistant built to simplify daily sales logging, inventory management, and gross profit tracking for independent retail shop owners.',
  },
  contact: {
    title: 'Contact & Support',
    body: 'Have questions about setting up your shop or onboarding your store catalog? Sign up to explore your personal assistant workspace right away.',
  },
  privacy: {
    title: 'Privacy Policy Summary',
    body: 'Your store catalog, sales records, and assistant conversations remain private to your authenticated shop account. Passwords are hashed securely and never stored in plain text.',
  },
  terms: {
    title: 'Terms of Service Summary',
    body: 'DukaanAI assists retail merchants with daily sales, stock, and profit tracking. Store owners review and confirm each transaction preview before final database updates.',
  },
};

const NAV_SPY_IDS = ['home', 'product', 'features', 'how-it-works', 'pricing', 'faq'];

export default function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { overview } = useStore();

  const [activeNav, setActiveNav] = useState('home');
  const [heroEmail, setHeroEmail] = useState('');
  const [heroEmailError, setHeroEmailError] = useState('');
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [infoModalKey, setInfoModalKey] = useState(null);
  const featureRowsRef = useRef([]);
  const manualNavLockRef = useRef({ id: null, until: 0 });

  useEffect(() => {
    const targetId = location.state?.scrollTo;
    if (!targetId) return undefined;
    manualNavLockRef.current = { id: targetId, until: Date.now() + 900 };
    setActiveNav(targetId);
    const timer = setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [location.state]);

  // Update active top navbar tab dynamically as the user scrolls between landing sections
  useEffect(() => {
    let rafId = 0;

    const updateActiveFromScroll = () => {
      rafId = 0;
      const lock = manualNavLockRef.current;
      if (lock.id && Date.now() < lock.until) {
        const targetEl = document.getElementById(lock.id);
        if (!targetEl || Math.abs(targetEl.getBoundingClientRect().top - 84) > 28) {
          return;
        }
        manualNavLockRef.current = { id: null, until: 0 };
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom) {
        const lastNavId = NAV_SPY_IDS[NAV_SPY_IDS.length - 1];
        setActiveNav((prev) => (prev === lastNavId ? prev : lastNavId));
        return;
      }

      const triggerY = Math.min(220, Math.round(window.innerHeight * 0.3));
      let nextActive = NAV_SPY_IDS[0];
      for (const id of NAV_SPY_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          nextActive = id;
        }
      }
      setActiveNav((prev) => (prev === nextActive ? prev : nextActive));
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateActiveFromScroll);
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Trigger stagger reveal animation cleanly when scrolling over Feature rows
  useEffect(() => {
    const els = featureRowsRef.current.filter(Boolean);
    if (!els.length) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('jump-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('jump-visible');
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleHeroEmailSubmit = (e) => {
    e.preventDefault();
    if (isAuthenticated) {
      navigate('/app');
      return;
    }
    const cleanEmail = heroEmail.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setHeroEmailError('Please enter a valid email address.');
      return;
    }
    setHeroEmailError('');
    navigate('/signup', {
      state: cleanEmail ? { prefillEmail: cleanEmail } : undefined,
    });
  };

  const scrollToSection = (id) => {
    manualNavLockRef.current = { id, until: Date.now() + 900 };
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isLiveUserOverview = Boolean(isAuthenticated && overview);
  const heroSalesValue = isLiveUserOverview ? overview.today?.revenue || 0 : 750;
  const heroProductsValue = isLiveUserOverview
    ? overview.inventorySummary?.totalProducts ?? 0
    : 6;
  const heroProfitValue = isLiveUserOverview ? overview.today?.grossProfit || 0 : 150;
  const heroMarginValue =
    heroSalesValue > 0 ? Number(((heroProfitValue / heroSalesValue) * 100).toFixed(1)) : 20.0;

  const activePrompt = TERMINAL_PROMPTS[activePromptIdx] || TERMINAL_PROMPTS[0];

  return (
    <div className="landing-page">
      {/* Sticky Top Navbar */}
      <PublicNavbar activeNav={activeNav} onSectionSelect={scrollToSection} isLanding />

      {/* Section 1: Home Hero Section */}
      <section id="home" className="home-hero-section">
        <div className="hero-blueprint-grid" aria-hidden="true" />
        <div className="hero-ambient-glow-center" aria-hidden="true" />
        <div className="hero-ambient-glow-right" aria-hidden="true" />

        <div className="ref-container home-hero-grid">
          <div className="home-hero-left">
            <span className="hero-kicker-pill">
              <Sparkles size={14} color="#2563eb" />
              AI-Powered Retail Assistant
            </span>

            <h1 className="hero-title">
              <span className="hero-line hero-line-1">
                <span className="hero-phrase">
                  Your <span className="hero-highlight-word">Shop</span>.
                </span>{' '}
                <span className="hero-phrase">
                  Your <span className="hero-highlight-word">Voice</span>.
                </span>
              </span>
              <span className="hero-line hero-line-2">
                <span className="hero-phrase">
                  Your <span className="hero-highlight-word">Business</span>,
                </span>
              </span>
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
                      stroke="#0284C7"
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

            <div className="hero-check-grid" aria-label="Core retail capabilities">
              {[
                'Voice Sales Recording',
                'Live Stock Tracking',
                'Instant Profit Clarity',
                'Low-Stock Alerts',
              ].map((label) => (
                <div key={label} className="hero-check-item">
                  <span className="hero-check-dot" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <form className="hero-email-form" onSubmit={handleHeroEmailSubmit} noValidate>
              <div className="hero-email-field">
                <Mail size={18} color="#94a3b8" style={{ flexShrink: 0 }} aria-hidden="true" />
                <input
                  type="email"
                  className="hero-email-input"
                  value={heroEmail}
                  onChange={(e) => {
                    setHeroEmail(e.target.value);
                    if (heroEmailError) setHeroEmailError('');
                  }}
                  placeholder="Enter your email"
                  aria-label="Enter your email to get started"
                />
              </div>
              <button type="submit" className="btn btn-primary btn-pill ref-indigo-btn">
                {isAuthenticated ? 'Open Chatbot' : 'Get Started'}
                <ArrowRight size={16} />
              </button>
            </form>

            {heroEmailError && (
              <p className="hero-email-error" role="alert">
                {heroEmailError}
              </p>
            )}

            <div className="hero-form-note">
              <span className="hero-trust-chip">
                <Check size={13} color="#2563eb" strokeWidth={3} />
                Voice-powered retail management. Confirm every bill before saving.
              </span>
            </div>
          </div>

          <div className="home-hero-right">
            <HeroPhoneShowcase
              salesValue={heroSalesValue}
              productsValue={heroProductsValue}
              profitValue={heroProfitValue}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Product Overview Hero Band (prod-hero-section) */}
      <section id="product" className="prod-hero-section">
        <div className="ref-container prod-hero-grid">
          <div className="prod-hero-left">
            <span className="prod-kicker-badge">
              <Sparkles size={13} />
              THE VOICE ENGINE FOR MODERN RETAIL
            </span>
            <h2 className="prod-hero-title">
              Your <span className="heading-blue-gradient">Shop</span> Operations.
              <br />
              On <span className="heading-blue-gradient">Voice.</span>
              <br />
              <span className="heading-blue-gradient">Powered</span> by{' '}
              <span className="heading-blue-gradient">AI.</span>
            </h2>
            <p className="prod-hero-desc">
              From instant voice-based sales recording to live stock deductions and daily profit
              analytics, DukaanAI transforms everyday shop counter work into effortless, accurate
              workflows.
            </p>

            <div className="prod-check-list">
              <div className="prod-check-row">
                <span className="prod-check-circle">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span>Record sales naturally before queues build up.</span>
              </div>
              <div className="prod-check-row">
                <span className="prod-check-circle">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span>Spot low-stock staples before shelves run dry.</span>
              </div>
              <div className="prod-check-row">
                <span className="prod-check-circle">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span>Track real gross profits without spreadsheet math.</span>
              </div>
            </div>

            <div className="prod-cta-row">
              <button
                type="button"
                className="btn btn-primary btn-pill ref-indigo-btn"
                onClick={() => scrollToSection('features')}
              >
                Explore Voice Capabilities
                <ArrowRight size={16} />
              </button>
              <Link to={isAuthenticated ? '/app' : '/signup'} className="btn btn-secondary btn-pill">
                Launch Workspace
                <ExternalLink size={15} />
              </Link>
            </div>

            <div className="prod-trust-line">
              <span className="live-pulse-dot" />
              One intelligent assistant. Four essential retail operations. Continuous store clarity.
            </div>
          </div>

          <div className="prod-hero-visual">
            <div className="collage-floating-bags">
              <LandingShoppingCartSvg className="collage-bags-svg" />
            </div>

            <div className="collage-shape-arch">
              <img
                src="/images/shop-owner.jpg"
                alt="Indian retail store owner using DukaanAI at shop counter"
                className="collage-img-arch"
              />
              <div className="collage-arch-overlay" />
            </div>

            <div className="collage-ai-chip chip-top-right">
              <span className="live-pulse-dot indigo" />
              <span>Voice Command: Verified</span>
            </div>

            <div className="collage-ai-chip chip-bottom-left-pill">
              <span className="live-pulse-dot green" />
              <span>Stock Ledger: Active 24/7</span>
            </div>

            <div className="collage-package-card">
              <span className="collage-pkg-icon">
                <ShoppingBag size={16} color="#2563eb" />
              </span>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                  Bill #DK-1024
                </div>
                <div style={{ fontSize: '0.68rem', color: '#64748b' }}>
                  <AnimatedNumber value={300} formatter={(n) => formatINR(Math.round(n))} /> · Rice
                  Verified
                </div>
              </div>
              <span className="collage-ready-pill">Saved</span>
            </div>

            <div className="collage-mobile-card">
              <div className="collage-tele-head">
                <span className="live-pulse-dot green" />
                <span>LIVE STORE METRICS</span>
              </div>
              <div className="collage-tele-row">
                <div>
                  <div className="collage-tele-lbl">SALES</div>
                  <div className="collage-tele-lbl">TODAY</div>
                </div>
                <div className="collage-tele-val sky">
                  <AnimatedNumber
                    value={heroSalesValue}
                    formatter={(n) => formatINR(Math.round(n))}
                  />
                </div>
              </div>
              <div className="collage-tele-row">
                <div>
                  <div className="collage-tele-lbl">GROSS</div>
                  <div className="collage-tele-lbl">PROFIT</div>
                </div>
                <div className="collage-tele-val emerald">
                  <AnimatedNumber
                    value={heroProfitValue}
                    formatter={(n) => formatINR(Math.round(n))}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Story Row 1 — Confirm-Before-Save Billing Gate */}
      <section className="prod-feature-story">
        <div className="prod-feature-container">
          <div className="prod-story-text">
            <span className="prod-story-kicker">PROTECT EVERY SALE</span>
            <h2 className="prod-story-title">
              Stop Losing <span className="heading-blue-gradient">Hours</span> to Paper{' '}
              <span className="heading-blue-gradient">Registers</span> and Billing{' '}
              <span className="heading-blue-gradient">Errors.</span>
            </h2>
            <p className="prod-story-desc">
              Handwritten registers slow down busy evening counters and leave margin errors hidden.
              DukaanAI understands natural speech, verifies exact stock availability, and shows a
              clean bill preview for one-tap approval before writing any record.
            </p>
            <div className="prod-story-checks">
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Multi-item parsing across rice, oil, sugar, milk &amp; staples</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Quantity &amp; stock sufficiency checks before confirmation</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Zero silent changes while previewing a transaction</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Voice reply readout plus one-click Confirm or Cancel</span>
              </div>
            </div>
            <Link to={isAuthenticated ? '/app' : '/signup'} className="btn-dark-pill">
              Try Voice Sales Recording
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="prod-story-media">
            <div className="collage-floating-bags story-cart-tl">
              <LandingShoppingCartSvg className="collage-bags-svg" />
            </div>

            <div className="organic-media-frame">
              <img
                src="/images/retail-billing.jpg"
                alt="Retail shop counter digital billing experience"
                className="organic-img"
              />
            </div>

            <div className="collage-ai-chip chip-top-right">
              <span className="live-pulse-dot indigo" />
              <span>Voice Bill Preview: Ready</span>
            </div>

            <div className="collage-ai-chip chip-bottom-left-pill">
              <span className="live-pulse-dot green" />
              <span>Counter POS: Fast &amp; Clear</span>
            </div>

            <div className="story-dark-radar">
              <div className="radar-head">
                <span>Bill Preview Gate</span>
                <span className="radar-pill green">VERIFIED</span>
              </div>
              <div className="radar-big-num">
                <AnimatedNumber value={300} formatter={(n) => formatINR(Math.round(n))} />
                <span> / bill</span>
              </div>
              <div className="radar-sub">5 × Rice packet @ ₹60 · Cost ₹225</div>
              <div className="radar-footer">
                <span>Profit: +₹75</span>
                <span className="radar-action-tag">CONFIRM TO SAVE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Story Row 2 (Reversed) — Inventory & Low-Stock Thresholds */}
      <section className="prod-feature-story reverse">
        <div className="prod-feature-container">
          <div className="prod-story-text">
            <span className="prod-story-kicker">NEVER MISS A RESTOCK MOMENT</span>
            <h2 className="prod-story-title">
              <span className="heading-blue-gradient">Your</span> Next{' '}
              <span className="heading-blue-gradient">Stockout</span> Shouldn&apos;t Be a{' '}
              <span className="heading-blue-gradient">Surprise.</span>
            </h2>
            <p className="prod-story-desc">
              DukaanAI deducts stock automatically every time a sale is confirmed, tracks minimum
              thresholds across every staple SKU, and warns you the moment inventory runs low.
            </p>
            <div className="prod-story-checks">
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Real-time stock deductions across packets, litres &amp; kg</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Per-product low-stock alert threshold settings</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>One-click supplier restocking right inside Inventory view</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Rejects overselling when customer order exceeds stock</span>
              </div>
            </div>
            <Link to={isAuthenticated ? '/app/inventory' : '/signup'} className="btn-dark-pill">
              Explore Smart Inventory
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="prod-story-media">
            <div className="collage-floating-bags story-cart-tr">
              <LandingShoppingCartSvg className="collage-bags-svg" />
            </div>

            <div className="organic-media-frame reversed">
              <img
                src="/images/retail-shelves.jpg"
                alt="Organized grocery retail store inventory shelves"
                className="organic-img"
              />
            </div>

            <div className="collage-ai-chip chip-top-right">
              <span className="live-pulse-dot green" />
              <span>Multi-Unit Stock Sync</span>
            </div>

            <div className="story-dark-radar left-anchor">
              <div className="radar-head">
                <span>Low-Stock Radar</span>
                <span className="radar-pill amber">THRESHOLD 6</span>
              </div>
              <div className="radar-sku-title">Tea powder (250 g)</div>
              <div className="radar-metrics-row">
                <div>
                  <div className="radar-m-lbl">STOCK</div>
                  <div className="radar-m-val amber">
                    <AnimatedNumber value={5} /> packs
                  </div>
                </div>
                <div>
                  <div className="radar-m-lbl">COST</div>
                  <div className="radar-m-val">
                    <AnimatedNumber value={68} formatter={(n) => formatINR(Math.round(n))} />
                  </div>
                </div>
                <div>
                  <div className="radar-m-lbl">PRICE</div>
                  <div className="radar-m-val sky">
                    <AnimatedNumber value={85} formatter={(n) => formatINR(Math.round(n))} />
                  </div>
                </div>
              </div>
              <div className="radar-footer">
                <span>Suggest +10 packs restock</span>
                <span className="radar-pill green">READY</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Story Row 3 — Purchase & Stock Movement Audit */}
      <section className="prod-feature-story">
        <div className="prod-feature-container">
          <div className="prod-story-text">
            <span className="prod-story-kicker">AUDIT EVERY STOCK CHANGE</span>
            <h2 className="prod-story-title">
              Always <span className="heading-blue-gradient">Know</span> Where Every{' '}
              <span className="heading-blue-gradient">Packet</span> and{' '}
              <span className="heading-blue-gradient">Litre</span> Went.
            </h2>
            <p className="prod-story-desc">
              Whenever new inventory arrives or customer bills confirm, DukaanAI writes a clear
              timestamped movement record with before-and-after quantities so nothing goes
              unaccounted for.
            </p>
            <div className="prod-story-checks">
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Automatic INITIAL, RESTOCK, and SALE movement audit trail</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Previous stock, delta change &amp; updated total on every event</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Editable product prices and restock amounts anytime</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Clean audit visibility right beside your catalog table</span>
              </div>
            </div>
            <Link to={isAuthenticated ? '/app/sales' : '/signup'} className="btn-dark-pill">
              Explore Sales &amp; Stock Audit
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="prod-story-media">
            <div className="collage-floating-bags story-cart-tl">
              <LandingShoppingCartSvg className="collage-bags-svg" />
            </div>

            <div className="organic-media-frame">
              <img
                src="/images/retail-restock.jpg"
                alt="Stocked retail aisle ready for purchase and sale tracking"
                className="organic-img"
              />
            </div>

            <div className="collage-ai-chip chip-top-right">
              <span className="live-pulse-dot indigo" />
              <span>Audit Ledger: Synchronized</span>
            </div>

            <div className="story-dark-radar">
              <div className="radar-head">
                <span>Movement Feed</span>
                <span className="radar-pill green">SYNCED</span>
              </div>
              <div className="movement-log-line">
                <span className="movement-badge plus">RESTOCK</span>
                <span>Tea powder: 5 → 15 packs (+<AnimatedNumber value={10} />)</span>
              </div>
              <div className="movement-log-line">
                <span className="movement-badge minus">SALE</span>
                <span>Rice packet: 50 → 45 packs (−<AnimatedNumber value={5} />)</span>
              </div>
              <div className="radar-footer">
                <span>MongoDB Journal Verified</span>
                <span className="radar-pill green">LOGGED</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Interactive AI Business Assistant Showcase */}
      <section className="prod-feature-story reverse">
        <div className="prod-feature-container">
          <div className="prod-story-text">
            <span className="prod-story-kicker">YOUR SHOP. ONE INTELLIGENT ASSISTANT.</span>
            <h2 className="prod-story-title">
              <span className="heading-blue-gradient">Stop</span> Switching{' '}
              <span className="heading-blue-gradient">Notebooks</span> to{' '}
              <span className="heading-blue-gradient">Understand</span> Your{' '}
              <span className="heading-blue-gradient">Business.</span>
            </h2>
            <p className="prod-story-desc">
              Ask direct questions about your store in plain English. DukaanAI reads your actual
              MongoDB sales and inventory collections to return trustworthy daily answers.
            </p>

            <div className="terminal-prompt-label">
              <Sparkles size={14} color="#4f46e5" />
              <span>Click a sample question to preview DukaanAI&apos;s grounded reply:</span>
            </div>

            <div className="terminal-prompts-grid">
              {TERMINAL_PROMPTS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`terminal-prompt-btn ${activePromptIdx === idx ? 'active' : ''}`}
                  onClick={() => setActivePromptIdx(idx)}
                >
                  <span className="prompt-num-chip">{idx + 1}</span>
                  <span>{item.question}</span>
                </button>
              ))}
            </div>

            <Link to={isAuthenticated ? '/app' : '/signup'} className="btn-dark-pill">
              Open Live DukaanAI Assistant
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="prod-story-media">
            <div className="copilot-terminal-card">
              <div className="terminal-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="terminal-app-icon">
                    <Sparkles size={15} />
                  </span>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#ffffff' }}>
                      DukaanAI Business Assistant
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                      Real-Time Store Operations Data
                    </div>
                  </div>
                </div>
                <span className="terminal-ready-tag">● Ready</span>
              </div>

              <div className="terminal-body">
                <div className="terminal-user-msg">{activePrompt.question}</div>

                <div className="terminal-ai-box">
                  <div className="terminal-ai-head">
                    <span>● {activePrompt.title}</span>
                    <span className="terminal-ai-pill">{activePrompt.badge}</span>
                  </div>
                  <p className="terminal-ai-text">{activePrompt.response}</p>
                </div>
              </div>

              <div className="terminal-input-mock">
                <span>Ask any question about sales, stock, or daily profit...</span>
                <span className="terminal-send-dot">
                  <ArrowRight size={14} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Verified Financial Ledger Dashboard */}
      <section className="prod-feature-story">
        <div className="prod-feature-container">
          <div className="prod-story-text">
            <span className="prod-story-kicker">DECISIONS BACKED BY LIVE DATA</span>
            <h2 className="prod-story-title">
              <span className="heading-blue-gradient">Know</span> What&apos;s{' '}
              <span className="heading-blue-gradient">Happening.</span> Know What to Do{' '}
              <span className="heading-blue-gradient">Next.</span>
            </h2>
            <p className="prod-story-desc">
              Turn raw daily customer bills into clean financial clarity. Inspect gross revenue,
              purchase costs, realized profit margins, and top-moving staples all on one screen.
            </p>
            <div className="prod-story-checks">
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>
                  Real Profit Visibility: Revenue strictly separated from purchase cost (COGS)
                </span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Top selling products ranked by units and profit contribution</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Consistent figures across Dashboard cards, Sales History &amp; Chatbot</span>
              </div>
              <div className="prod-story-check-item">
                <CheckCircle2 size={16} color="#2563eb" />
                <span>Instant low-stock attention counters with unit remaining status</span>
              </div>
            </div>
          </div>

          <div className="prod-story-media">
            <div className="analytics-visual-dashboard">
              <div className="analytics-dash-top">
                <span className="analytics-dash-badge">
                  <Check size={13} strokeWidth={3} />
                  Verified Financial Ledger
                </span>
                <span className="analytics-live-sync">
                  <span className="live-pulse-dot green" />
                  Live Sync
                </span>
              </div>

              <div className="kpi-two-col-grid">
                <div className="kpi-mini-card luxury-kpi-glass">
                  <div className="kpi-card-label">Gross Revenue</div>
                  <div className="kpi-card-val text-navy">
                    <AnimatedNumber
                      value={heroSalesValue}
                      formatter={(n) => formatINR(Math.round(n))}
                    />
                  </div>
                  <div className="kpi-card-delta sky">
                    ↑ <AnimatedNumber value={heroProductsValue} /> tracked staples
                  </div>
                </div>

                <div className="kpi-mini-card luxury-kpi-electric">
                  <div className="kpi-card-label text-white-80">Realized Gross Profit</div>
                  <div className="kpi-card-val text-white">
                    <AnimatedNumber
                      value={heroProfitValue}
                      formatter={(n) => formatINR(Math.round(n))}
                    />
                  </div>
                  <div className="kpi-card-delta light">
                    <AnimatedNumber value={heroMarginValue} decimals={1} suffix="%" /> Realized
                    Margin
                  </div>
                </div>
              </div>

              <div className="analytics-bar-section">
                <div className="analytics-bar-title">Sample Store Product Share</div>
                <div className="analytics-bar-row">
                  <span>Rice packet</span>
                  <div className="analytics-bar-track">
                    <div className="analytics-bar-fill indigo" style={{ width: '78%' }} />
                  </div>
                  <strong>₹300</strong>
                </div>
                <div className="analytics-bar-row">
                  <span>Cooking oil (1L)</span>
                  <div className="analytics-bar-track">
                    <div className="analytics-bar-fill sky" style={{ width: '58%' }} />
                  </div>
                  <strong>₹450</strong>
                </div>
                <div className="analytics-bar-row">
                  <span>Tea powder (250 g)</span>
                  <div className="analytics-bar-track">
                    <div className="analytics-bar-fill emerald" style={{ width: '32%' }} />
                  </div>
                  <strong>5 left</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Shopkeeper Storytelling Showcase (prod-storytelling-section) */}
      <section className="prod-storytelling-section">
        <div className="storytelling-container">
          <div className="storytelling-header">
            <span className="prod-story-kicker">DUKAANAI IN PRACTICE</span>
            <h2 className="section-heading">
              <span className="heading-blue-gradient">Built</span> for the Real{' '}
              <span className="heading-blue-gradient">Challenges</span> Behind Every Shop{' '}
              <span className="heading-blue-gradient">Counter.</span>
            </h2>
          </div>

          <div className="storytelling-hero-grid">
            <div className="storytelling-photo-col">
              <div className="story-media-stack">
                <div className="collage-floating-bags story-cart-tl">
                  <LandingShoppingCartSvg className="collage-bags-svg" />
                </div>

                <div className="lifestyle-image-sculpted">
                  <img
                    src="/images/retail-storefront.jpg"
                    alt="Clean gourmet spice and retail store interior"
                    className="organic-img"
                  />
                </div>

                <div className="story-floating-boutique-badge">
                  <span className="boutique-avatar-gradient">
                    <Store size={17} color="#ffffff" />
                  </span>
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff' }}>
                      Sample Kirana &amp; Provision Store
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#cbd5e1' }}>
                      Provision Goods · Live Stock &amp; Billing
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="storytelling-profile-col">
              <div className="store-profile-card">
                <div className="profile-card-topbar">
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>
                      STORE ARCHITECTURE PROFILE
                    </div>
                    <h3 style={{ fontSize: '1.22rem', fontWeight: 700, marginTop: 2 }}>
                      Your Personal Retail Workspace
                    </h3>
                  </div>
                  <span className="profile-live-tag">
                    <span className="live-pulse-dot green" />
                    Private DB
                  </span>
                </div>

                <div className="profile-lux-tiles-stack">
                  <div className="profile-lux-tile">
                    <span className="lux-tile-icon-box tile-indigo">
                      <Mic size={18} />
                    </span>
                    <div>
                      <div className="lux-tile-title">Voice-First Sale Logging</div>
                      <div className="lux-tile-desc">
                        Speak orders hands-free while bagging customer staples.
                      </div>
                    </div>
                  </div>

                  <div className="profile-lux-tile">
                    <span className="lux-tile-icon-box tile-sky">
                      <Package size={18} />
                    </span>
                    <div>
                      <div className="lux-tile-title">Multi-Unit Stock &amp; Thresholds</div>
                      <div className="lux-tile-desc">
                        Track packets, litres, kilograms &amp; instant supplier restocks.
                      </div>
                    </div>
                  </div>

                  <div className="profile-lux-tile">
                    <span className="lux-tile-icon-box tile-emerald">
                      <TrendingUp size={18} />
                    </span>
                    <div>
                      <div className="lux-tile-title">Exact Revenue &amp; Profit Math</div>
                      <div className="lux-tile-desc">
                        Real-time backend calculations from cost to selling price.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="profile-card-footer">
                  <div className="footer-metric-pill">en-IN / hi-IN / ta-IN Voice</div>
                  <div className="footer-metric-pill">Confirm Before Save</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: 5-Stage Horizontal Automation Pipeline (prod-n8n-showcase) */}
      <section className="prod-n8n-showcase">
        <div className="n8n-inner-container">
          <div className="section-center-header">
            <span className="section-kicker">Architecture &amp; Flow</span>
            <h2 className="section-heading">
              <span className="heading-blue-gradient">Voice</span> Makes It{' '}
              <span className="heading-blue-gradient">Effortless.</span>
              <br />
              <span className="heading-blue-gradient">Confirmation</span> Makes It{' '}
              <span className="heading-blue-gradient">Accurate.</span>
            </h2>
            <p className="section-lead">
              Every spoken transaction flows through a verified deterministic pipeline before any
              MongoDB collection is updated.
            </p>
          </div>

          <div className="n8n-pipeline-flow">
            {PIPELINE_NODES.map((node, i) => {
              const Icon = node.icon;
              return (
                <div key={node.step} className="pipeline-step-wrap">
                  <div className={`flow-node ${node.highlight ? 'highlight-n8n' : ''}`}>
                    <span className={`node-icon-box ${node.boxClass}`}>
                      <Icon size={18} />
                    </span>
                    <span className="node-step-tag">STEP {node.step}</span>
                    <div className="node-title">{node.title}</div>
                    <p className="node-desc">{node.desc}</p>
                    <span className={`node-status-pill ${node.statusClass}`}>{node.status}</span>
                  </div>
                  {i < PIPELINE_NODES.length - 1 && (
                    <div className="flow-connector-line" aria-hidden="true">
                      <span className={`connector-pulse pulse-${i + 1}`} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="n8n-trust-features">
            <div className="trust-feature-item">
              <CheckCircle2 size={16} color="#059669" />
              <span>Zero external paid AI keys required for core operations</span>
            </div>
            <div className="trust-feature-item">
              <CheckCircle2 size={16} color="#059669" />
              <span>Strict store isolation between registered merchant accounts</span>
            </div>
            <div className="trust-feature-item">
              <CheckCircle2 size={16} color="#059669" />
              <span>Audited inventory movements logged on every sale &amp; restock</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Staggered Feature Capabilities Island */}
      <div id="features" className="modelled-island-container">
        <div className="section-center-header">
          <span className="section-kicker">Product Capabilities</span>
          <h2 className="section-heading">
            Engineered to Solve Real
            <br />
            Shop <span className="heading-blue-gradient">Counter Friction</span>
          </h2>
          <p className="section-lead">
            Every feature in DukaanAI directly eliminates manual notebook work and gives you
            immediate visibility over stock and daily profit.
          </p>
        </div>

        <div className="features-stagger-list">
          {STAGGER_FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            const isLeft = idx % 2 === 0;
            return (
              <div
                key={feat.num}
                className={`feature-stagger-row ${isLeft ? 'row-left' : 'row-right'}`}
              >
                <div
                  ref={(el) => {
                    featureRowsRef.current[idx] = el;
                  }}
                  className={`feature-card feature-jumping-box ${
                    isLeft ? 'jump-from-left' : 'jump-from-right'
                  }`}
                >
                  <div className="feature-card-meta-row">
                    <div className="feature-card-meta-main">
                      <span className="feature-icon-circle">
                        <Icon size={18} />
                      </span>
                      <span className="feature-num-pill">{feat.num}</span>
                      <span className={`badge badge-${feat.tagTone}`}>{feat.tag}</span>
                    </div>
                  </div>

                  <h3 className="feature-card-heading">{feat.title}</h3>
                  <p className="feature-desc">{feat.desc}</p>

                  <div className="feature-mini-box">
                    <div className="feature-mini-head">
                      <span>{feat.previewTitle}</span>
                      <span className={`badge badge-${feat.previewTone}`}>{feat.previewBadge}</span>
                    </div>
                    <div className="feature-mini-line">{feat.previewLine}</div>
                    <div className="feature-mini-meta">{feat.previewMeta}</div>
                  </div>

                  <div className="feature-highlights">
                    {feat.checks.map((c) => (
                      <div key={c} className="feature-highlight-item">
                        <Check size={14} color="#059669" strokeWidth={2.8} />
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 11: How It Works 6-Step Island */}
      <div id="how-it-works" className="modelled-island-container">
        <div className="section-center-header">
          <span className="section-kicker">End-to-End Operational Pipeline</span>
          <h2 className="section-heading">
            How <span className="heading-blue-gradient">DukaanAI Works</span>
            <br />
            From Day One
          </h2>
          <p className="section-lead">
            Set up in under a minute and manage sales, restocks, and daily profit cleanly through
            voice or text.
          </p>
        </div>

        <div className="steps-container">
          {HOW_STEPS.map((st) => {
            const Icon = st.icon;
            return (
              <article key={st.num} className="step-card">
                <div className="step-card-header">
                  <div className="step-card-identity">
                    <div className="step-icon-glow">
                      <Icon size={20} strokeWidth={2.1} />
                    </div>
                    <div className="step-phase-kicker">
                      <span className="step-kicker-label">{st.kicker}</span>
                      <span className="step-stage-label">{st.stage}</span>
                    </div>
                  </div>
                  <div className="step-num-badge">
                    <AnimatedNumber
                      value={Number(st.num)}
                      duration={700}
                      formatter={(n) => String(Math.round(n)).padStart(2, '0')}
                    />
                  </div>
                </div>

                <h3 className="step-card-title">{st.title}</h3>
                <p className="step-card-desc">{st.desc}</p>

                <div className="step-preview-pod">
                  <div className="step-preview-top">
                    <span className="step-preview-label">{st.previewLabel}</span>
                    <span className="step-preview-badge">{st.previewBadge}</span>
                  </div>
                  <div className="step-preview-text">{st.previewText}</div>
                </div>

                <div className="step-meta">
                  <span className="step-meta-left">
                    <span className="step-meta-check" aria-hidden="true">
                      <Check size={11} strokeWidth={3} color="#ffffff" />
                    </span>
                    <span>{st.pill}</span>
                  </span>
                  <ArrowRight size={14} className="step-meta-arrow" aria-hidden="true" />
                </div>
              </article>
            );
          })}
        </div>

        <div className="island-cta-row">
          <Link to={isAuthenticated ? '/app' : '/signup'} className="btn btn-primary btn-pill ref-indigo-btn">
            Get Started in 1 Minute
            <ArrowRight size={16} />
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-pill"
            onClick={() => scrollToSection('faq')}
          >
            Read Frequently Asked Questions
          </button>
        </div>
      </div>

      {/* Section 12: Commercial SaaS Pricing Island */}
      <div id="pricing" className="modelled-island-container">
        <div className="section-center-header">
          <span className="section-kicker">Transparent Product Pricing</span>
          <h2 className="section-heading">
            Plans Built for
            <br />
            <span className="pricing-highlight-text">Every Stage of Growth</span>
          </h2>
          <p className="section-lead">
            Choose the operational plan that matches your monthly billing volume. No hidden
            implementation fees.
          </p>
        </div>

        <div className="pricing-grid">
          {PLAN_CARDS.map((plan) => {
            const PlanIcon = plan.icon;
            return (
              <div key={plan.name} className={`pricing-card ${plan.popular ? 'popular' : ''}`}>
                {plan.badge && <span className="popular-badge">{plan.badge}</span>}
                <div className="plan-card-head">
                  <span className="plan-tier-icon" aria-hidden="true">
                    <PlanIcon size={19} strokeWidth={2.2} />
                  </span>
                  <div className="plan-title-group">
                    <span className="plan-tier-eyebrow">{plan.tierLabel}</span>
                    <h3 className="plan-name">{plan.name}</h3>
                  </div>
                </div>
                <p className="plan-desc">{plan.desc}</p>

                <div className="plan-pricing-area">
                  <div className="plan-price-row">
                    <span className="plan-price">
                      <span className="plan-currency">
                        {plan.prefix !== undefined ? plan.prefix : '₹'}
                      </span>
                      <AnimatedNumber value={Number(plan.price)} duration={900} />
                      {plan.suffix || ''}
                    </span>
                    <span className="plan-unit">{plan.unit}</span>
                  </div>
                  <div className="plan-sub">{plan.sub}</div>
                </div>

                <Link
                  to={isAuthenticated ? '/app' : plan.to}
                  state={isAuthenticated ? undefined : { selectedPlan: plan.name }}
                  className={`btn btn-pill plan-cta ${
                    plan.popular ? 'plan-cta-popular' : 'plan-cta-outline'
                  }`}
                >
                  {plan.cta}
                  <ArrowRight size={15} />
                </Link>

                <div className="plan-features-list">
                  {plan.features.map((feat) => (
                    <div key={feat} className="plan-feature-item">
                      <span className="plan-check-badge" aria-hidden="true">
                        <Check size={12} strokeWidth={2.8} />
                      </span>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 13: FAQ Island */}
      <div id="faq" className="modelled-island-container">
        <div className="section-center-header">
          <span className="section-kicker">Frequently Asked Questions</span>
          <h2 className="section-heading">
            Everything <span className="heading-blue-gradient">You Need</span>
            <br />
            To Know
          </h2>
          <p className="section-lead">
            Clear answers about voice support, stock tracking, security, and local zero-key
            deployment.
          </p>
        </div>

        <div className="faq-split-layout">
          <div className="faq-phone-col">
            <HeroPhoneShowcase
              faqItem={FAQS[openFaqIndex >= 0 ? openFaqIndex : 0]}
              faqIndex={openFaqIndex >= 0 ? openFaqIndex : 0}
              totalFaqs={FAQS.length}
            />
          </div>

          <div className="faq-questions-col">
            <div className="faq-list-header">
              <span className="faq-list-pill">
                <Sparkles size={13} color="#2563eb" />
                <span>Click any + question to preview answer inside mobile UI</span>
              </span>
              <span className="faq-list-count">
                {String((openFaqIndex >= 0 ? openFaqIndex : 0) + 1).padStart(2, '0')} /{' '}
                {String(FAQS.length).padStart(2, '0')}
              </span>
            </div>

            <div className="faq-accordion" aria-label="Frequently Asked Questions">
              {FAQS.map((item, idx) => {
                const isActive = (openFaqIndex >= 0 ? openFaqIndex : 0) === idx;
                return (
                  <div key={item.q} className={`faq-item ${isActive ? 'active' : ''}`}>
                    <button
                      type="button"
                      className="faq-question"
                      onClick={() => setOpenFaqIndex(idx)}
                      aria-pressed={isActive}
                    >
                      <span className="faq-question-main">
                        <span className="faq-q-index">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="faq-q-text">{item.q}</span>
                      </span>
                      <span className="faq-plus-btn" aria-hidden="true">
                        <Plus size={16} strokeWidth={2.6} />
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Section 14: Final CTA Island */}
      <div id="next" className="modelled-island-container next-island">
        <div className="next-section-inner">
          <span className="section-kicker">Ready for Faster Retail Billing</span>
          <h2 className="section-heading">
            Your Business Deserves a
            <br />
            <span className="heading-blue-gradient">Smarter Way</span> to Grow
          </h2>
          <p className="section-lead">
            Start managing your shop sales, inventory alerts, and real daily profit with natural
            voice commands today.
          </p>
          <div className="island-cta-row">
            <Link
              to={isAuthenticated ? '/app' : '/signup'}
              className="btn btn-primary btn-pill ref-indigo-btn"
            >
              Get Started with DukaanAI
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="next-trust-row">
            <span>
              <CheckCircle2 size={14} color="#059669" /> Quick shop setup
            </span>
            <span>
              <CheckCircle2 size={14} color="#059669" /> Starter staples optional
            </span>
            <span>
              <CheckCircle2 size={14} color="#059669" /> Confirm every bill before saving
            </span>
          </div>
        </div>
      </div>

      {/* Section 15: 5-Column Reference-Matched Footer */}
      <footer className="saas-footer ref-footer">
        <div className="ref-container">
          <div className="ref-footer-top">
            <div className="footer-brand">
              <div className="saas-brand" style={{ marginBottom: 12 }}>
                <span className="saas-brand-mark" aria-hidden="true">
                  <ShoppingBag size={18} />
                </span>
                <span className="saas-brand-text">DukaanAI</span>
              </div>
              <p className="footer-brand-desc">
                Your Shop. Your Voice. Your Business, Simplified. Intelligent voice-based sales
                recording, live stock management, and real-time profit clarity for retail owners.
              </p>
              <div className="footer-status-pill">
                <span className="live-pulse-dot green" />
                <span>Voice &amp; Ledger Systems Ready</span>
              </div>
            </div>

            <div className="footer-column">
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
                  onClick={() => scrollToSection('product')}
                >
                  Overview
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
                  onClick={() => scrollToSection('pricing')}
                >
                  Pricing
                </button>
              </div>
            </div>

            <div className="footer-column">
              <div className="footer-col-title">Built For</div>
              <div className="footer-links">
                <span className="footer-text-item">Grocery &amp; Kirana</span>
                <span className="footer-text-item">Provision Merchants</span>
                <span className="footer-text-item">Bakery &amp; Dairy</span>
                <span className="footer-text-item">Medical &amp; General</span>
              </div>
            </div>

            <div className="footer-column">
              <div className="footer-col-title">Account</div>
              <div className="footer-links">
                <Link to="/login" className="footer-link-btn">
                  Login
                </Link>
                <Link to="/signup" className="footer-link-btn">
                  Create Account
                </Link>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => scrollToSection('faq')}
                >
                  FAQ &amp; Help
                </button>
              </div>
            </div>

            <div className="footer-column">
              <div className="footer-col-title">Company &amp; Legal</div>
              <div className="footer-links">
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => setInfoModalKey('about')}
                >
                  About DukaanAI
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
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <ShieldCheck size={15} color="#059669" />
              <span>Private Store Isolation • Confirm Before Save • Built for Indian Retail</span>
            </span>
          </div>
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
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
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
