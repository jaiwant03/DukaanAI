import { useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  MessageSquare,
  Mic,
  Package,
  Plus,
  Receipt,
  Settings,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth, useLogout } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const WORKSPACE_LINKS = [
  { path: '/app/sales', label: 'Sales History', icon: Receipt },
  { path: '/app/inventory', label: 'Inventory', icon: Package },
  { path: '/app/insights', label: 'Business Insights', icon: TrendingUp },
  { path: '/app/settings', label: 'Settings', icon: Settings },
];

function getInitials(name) {
  const parts = String(name || 'SO')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SO';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function WorkspaceSidebar({ mobileOpen = false, onCloseMobile }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, business } = useAuth();
  const logoutToHome = useLogout('/');
  const {
    overview,
    conversations,
    activeConversationId,
    setActiveConversationId,
    refreshConversations,
  } = useStore();

  const lowStockCount = overview?.inventorySummary?.lowStockCount || 0;

  const handleNewChat = () => {
    setActiveConversationId(null);
    navigate('/app');
    if (onCloseMobile) onCloseMobile();
  };

  const handleSelectConversation = (convId) => {
    setActiveConversationId(convId);
    navigate('/app');
    if (onCloseMobile) onCloseMobile();
  };

  const handleDeleteConversation = async (e, convId) => {
    e.stopPropagation();
    try {
      await api.deleteConversation(convId);
      if (activeConversationId === convId) {
        setActiveConversationId(null);
      }
      await refreshConversations();
    } catch {
      // Ignore silent sidebar error
    }
  };

  const handleLogout = async () => {
    if (onCloseMobile) onCloseMobile();
    await logoutToHome();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`workspace-sidebar ${mobileOpen ? 'open' : ''}`} aria-label="App sidebar">
        <div className="workspace-sidebar-top">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              type="button"
              className="saas-brand"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={handleNewChat}
            >
              <span className="saas-brand-mark workspace-brand-mark" aria-hidden="true">
                <Mic size={18} strokeWidth={2.4} />
              </span>
              <div style={{ textAlign: 'left' }}>
                <span className="saas-brand-text" style={{ fontSize: '1.14rem', display: 'block', lineHeight: 1.1 }}>
                  DukaanAI
                </span>
                <span className="workspace-brand-sub">Smart Retail Suite</span>
              </div>
            </button>

            {mobileOpen && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={onCloseMobile}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm workspace-new-chat-btn"
            onClick={handleNewChat}
          >
            <span className="new-chat-plus-badge" aria-hidden="true">
              <Plus size={14} strokeWidth={2.6} />
            </span>
            <span>New Chat</span>
          </button>
        </div>

        <div className="workspace-sidebar-scroll">
          <div>
            <div className="sidebar-section-label">Recent Conversations</div>
            {conversations.length === 0 ? (
              <div style={{ padding: '6px 10px', fontSize: '0.82rem', color: '#64748b' }}>
                Start speaking or typing to save chats.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {conversations.map((conv) => {
                  const isActive =
                    location.pathname === '/app' && activeConversationId === conv._id;
                  return (
                    <div key={conv._id} className="conv-item-row">
                      <button
                        type="button"
                        className={`conv-item-btn ${isActive ? 'active' : ''}`}
                        onClick={() => handleSelectConversation(conv._id)}
                        title={conv.title}
                      >
                        <MessageSquare size={15} style={{ flexShrink: 0 }} />
                        <span>{conv.title}</span>
                      </button>
                      <button
                        type="button"
                        className="conv-del-btn"
                        onClick={(e) => handleDeleteConversation(e, conv._id)}
                        aria-label={`Delete ${conv.title}`}
                        title="Delete conversation"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <div className="sidebar-section-label">Business Operations</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <button
                type="button"
                className={`nav-item ${location.pathname === '/app' ? 'active' : ''}`}
                onClick={() => {
                  navigate('/app');
                  if (onCloseMobile) onCloseMobile();
                }}
              >
                <span className="nav-item-left">
                  <span className="nav-item-icon">
                    <Mic size={16} />
                  </span>
                  <span>Chatbot Assistant</span>
                </span>
              </button>

              {WORKSPACE_LINKS.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      navigate(item.path);
                      if (onCloseMobile) onCloseMobile();
                    }}
                  >
                    <span className="nav-item-left">
                      <span className="nav-item-icon">
                        <Icon size={16} />
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.path === '/app/inventory' && lowStockCount > 0 && (
                      <span className="nav-badge-count">{lowStockCount}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="workspace-profile-footer">
          <button
            type="button"
            className="profile-trigger-btn"
            onClick={() => {
              navigate('/app/settings');
              if (onCloseMobile) onCloseMobile();
            }}
            title="View Profile & Settings"
          >
            <span className="profile-avatar">{getInitials(user?.name)}</span>
            <span style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: '#0f172a',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.name || 'Shop Owner'}
              </div>
              <div
                style={{
                  fontSize: '0.74rem',
                  color: '#64748b',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {business?.shopName || 'My Store'}
              </div>
            </span>
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}
