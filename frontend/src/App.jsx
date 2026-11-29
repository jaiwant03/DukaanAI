import { useState } from 'react';
import { Menu, Mic, RefreshCw } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import Sidebar from './components/Sidebar';
import AlertBanner from './components/AlertBanner';
import OverviewPage from './pages/OverviewPage';
import VoiceAssistantPage from './pages/VoiceAssistantPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import InventoryPage from './pages/InventoryPage';
import InsightsPage from './pages/InsightsPage';
import SettingsPage from './pages/SettingsPage';

function AppShell() {
  const { business, overview, loading, error, toast, refreshAll } = useStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const lowStockCount = overview?.inventorySummary?.lowStockCount || 0;

  const renderPage = () => {
    switch (activeTab) {
      case 'voice':
        return <VoiceAssistantPage />;
      case 'sales':
        return <SalesHistoryPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'insights':
        return <InsightsPage />;
      case 'settings':
        return <SettingsPage />;
      case 'overview':
      default:
        return <OverviewPage onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        business={business}
        lowStockCount={lowStockCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="main-area">
        <header className="mobile-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="brand-logo-box"
              style={{ width: 34, height: 34, borderRadius: 10 }}
              aria-hidden="true"
            >
              <Mic size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1rem', lineHeight: 1.1 }}>DukaanAI</div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                {business?.shopName || 'Demo Retail Store'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>
        </header>

        <main className="page-container">
          {error && (
            <div style={{ marginBottom: 18 }}>
              <AlertBanner
                tone="danger"
                message={error}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 10 }}
                onClick={() => refreshAll()}
              >
                <RefreshCw size={14} />
                Retry Connection
              </button>
            </div>
          )}

          {loading && !overview ? (
            <div className="card section-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: 6 }}>Loading DukaanAI Workspace...</h2>
              <p style={{ color: '#64748b', fontSize: '0.92rem' }}>
                Connecting to store inventory and sales database.
              </p>
            </div>
          ) : (
            renderPage()
          )}
        </main>
      </div>

      {toast && (
        <div className={`toast ${toast.tone || 'success'}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
