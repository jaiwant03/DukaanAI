import {
  LayoutDashboard,
  Mic,
  Receipt,
  Package,
  TrendingUp,
  Settings,
  Store,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'voice', label: 'Voice Assistant', icon: Mic },
  { id: 'sales', label: 'Sales History', icon: Receipt },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'insights', label: 'Business Insights', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  business,
  lowStockCount = 0,
  mobileOpen = false,
  onCloseMobile,
}) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-logo-box" aria-hidden="true">
              <Mic size={21} strokeWidth={2.4} />
            </div>
            <div>
              <div className="brand-title">DukaanAI</div>
              <div className="brand-subtitle">Smart Retail Voice Assistant</div>
            </div>
          </div>
          {mobileOpen && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="sidebar-store-chip">
          <div className="sidebar-store-name">
            {business?.shopName || 'Demo Retail Store'}
          </div>
          <div className="sidebar-store-meta">
            <Store size={13} />
            <span>{business?.isDemo ? 'Demo Dataset Active' : business?.businessCategory}</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
              >
                <span className="nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {item.id === 'inventory' && lowStockCount > 0 && (
                  <span className="nav-badge-count">{lowStockCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
            <span className="status-dot" />
            <span>Offline-Ready Parser Active</span>
          </div>
          <div style={{ marginTop: 4 }}>Zero external API keys required</div>
        </div>
      </aside>
    </>
  );
}
