import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Mic, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import WorkspaceSidebar from './WorkspaceSidebar';
import AlertBanner from './AlertBanner';

export default function WorkspaceLayout() {
  const { business } = useAuth();
  const { loading, error, toast, refreshAll, overview } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="workspace-shell">
      <WorkspaceSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="workspace-main">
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
                {business?.shopName || 'Store Workspace'}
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

        {error && (
          <div style={{ padding: '12px 24px 0' }}>
            <AlertBanner tone="danger" message={error} />
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 8 }}
              onClick={() => refreshAll()}
            >
              <RefreshCw size={14} />
              Retry Connection
            </button>
          </div>
        )}

        {loading && !overview ? (
          <div className="workspace-subpage-scroll">
            <div className="page-container">
              <div className="card section-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
                <h2 style={{ fontSize: '1.15rem', marginBottom: 6 }}>
                  Loading DukaanAI Workspace...
                </h2>
                <p style={{ color: '#64748b', fontSize: '0.92rem' }}>
                  Connecting to your store inventory, sales, and conversation history.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </div>

      {toast && (
        <div className={`toast ${toast.tone || 'success'}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
