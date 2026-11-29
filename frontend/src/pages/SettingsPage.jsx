import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Cpu, Database, Globe, LogOut, Save, User, Volume2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import AlertBanner from '../components/AlertBanner';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, business, logout, updateUserAndBusiness } = useAuth();
  const { aiStatus, language, setLanguage, autoSpeak, setAutoSpeak, refreshAll, showToast } =
    useStore();

  const { speak, isSupported: ttsSupported } = useSpeechSynthesis();

  const [ownerName, setOwnerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [shopName, setShopName] = useState(business?.shopName || '');
  const [businessCategory, setBusinessCategory] = useState(
    business?.businessCategory || 'Grocery & Provision Store'
  );
  const [location, setLocation] = useState(business?.location || 'India');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [aiTestMsg, setAiTestMsg] = useState('');
  const [healthInfo, setHealthInfo] = useState(null);

  useEffect(() => {
    if (user) {
      setOwnerName(user.name || '');
      setPhone(user.phone || '');
    }
    if (business) {
      setShopName(business.shopName || '');
      setBusinessCategory(business.businessCategory || 'Grocery & Provision Store');
      setLocation(business.location || 'India');
    }
  }, [user, business]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const res = await api.updateProfile({
        name: ownerName,
        phone,
        preferredLanguage: language,
        shopName,
        businessCategory,
        location,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      });
      updateUserAndBusiness(res.data?.user, res.data?.business);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Profile and store settings saved.');
      await refreshAll({ silent: true });
    } catch (err) {
      setSaveError(err.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleTestAi = async () => {
    try {
      const res = await api.testOptionalAi();
      setAiTestMsg(
        res.data?.message || 'AI API key not configured. Local deterministic parser remains active.'
      );
    } catch (err) {
      setAiTestMsg(err.message);
    }
  };

  const handleCheckHealth = async () => {
    try {
      const res = await api.getHealth();
      setHealthInfo(res);
    } catch (err) {
      setHealthInfo({ status: 'degraded', error: err.message });
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="workspace-subpage-scroll">
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">User Profile &amp; Account Settings</h1>
            <p className="page-subtitle">
              Manage your owner profile, store preferences, voice settings, and system status.
            </p>
          </div>
          <button type="button" className="btn btn-danger-outline btn-sm" onClick={handleLogout}>
            <LogOut size={15} />
            Log Out
          </button>
        </div>

        <div className="two-col-grid">
          <section className="card section-card">
            <div className="section-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <User size={18} color="#2563eb" />
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Account &amp; Store Profile</h2>
              </div>
              <span className="badge badge-neutral">{user?.email || 'Shop Account'}</span>
            </div>

            <form onSubmit={handleSaveSettings}>
              <div className="form-grid" style={{ marginTop: 0 }}>
                <div className="form-field">
                  <label className="form-label" htmlFor="set-owner">
                    Full Name
                  </label>
                  <input
                    id="set-owner"
                    className="input"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="set-phone">
                    Phone Number
                  </label>
                  <input
                    id="set-phone"
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label" htmlFor="set-shop-name">
                    Shop Name
                  </label>
                  <input
                    id="set-shop-name"
                    className="input"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="set-category">
                    Business Category
                  </label>
                  <input
                    id="set-category"
                    className="input"
                    value={businessCategory}
                    onChange={(e) => setBusinessCategory(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="set-location">
                    Location
                  </label>
                  <input
                    id="set-location"
                    className="input"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label" htmlFor="set-language">
                    Default Voice Language
                  </label>
                  <select
                    id="set-language"
                    className="select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">Hindi (हिन्दी)</option>
                    <option value="ta-IN">Tamil (தமிழ்)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="set-curr-pw">
                    Current Password (optional)
                  </label>
                  <input
                    id="set-curr-pw"
                    type="password"
                    className="input"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Only to change password"
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="set-new-pw">
                    New Password (optional)
                  </label>
                  <input
                    id="set-new-pw"
                    type="password"
                    className="input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 18,
                  paddingTop: 14,
                  borderTop: '1px solid #e2e8f0',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <button
                  type="button"
                  className={`lux-filter-chip ${autoSpeak ? 'active' : ''}`}
                  onClick={() => setAutoSpeak(!autoSpeak)}
                  aria-pressed={autoSpeak}
                >
                  <Volume2 size={14} />
                  <span>{autoSpeak ? 'Auto-Speak Replies: On' : 'Auto-Speak Replies: Off'}</span>
                </button>

                <div style={{ display: 'flex', gap: 10 }}>
                  {ttsSupported && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() =>
                        speak(
                          `Hello ${ownerName || 'there'}! DukaanAI voice synthesis is active for ${
                            shopName || 'your store'
                          }.`,
                          language
                        )
                      }
                    >
                      <Volume2 size={15} />
                      Test Voice
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                    <Save size={15} />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>

              <AlertBanner tone="danger" message={saveError} onDismiss={() => setSaveError('')} />
            </form>
          </section>

          <div style={{ display: 'grid', gap: 20, alignContent: 'start' }}>
            <section className="card section-card">
              <div className="section-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Cpu size={18} color="#2563eb" />
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Command Parser &amp; AI Mode</h2>
                </div>
                <span className="badge badge-success">
                  <CheckCircle2 size={13} />
                  Zero-Key Ready
                </span>
              </div>

              <p style={{ fontSize: '0.92rem', color: '#334155', marginBottom: 12 }}>
                Primary workflow runs on DukaanAI&apos;s deterministic local command parser. No
                external AI API keys are required to record sales, update stock, or ask questions.
              </p>

              <div className="preview-stat" style={{ marginBottom: 14 }}>
                <div className="preview-stat-label">Optional External AI Provider</div>
                <div style={{ fontWeight: 700, marginTop: 4, color: '#0f172a' }}>
                  {aiStatus?.configured
                    ? `Configured (${aiStatus.provider})`
                    : 'AI API key not configured (Using local deterministic parser)'}
                </div>
              </div>

              <button type="button" className="btn btn-secondary btn-sm" onClick={handleTestAi}>
                <Globe size={15} />
                Test Optional AI Endpoint
              </button>

              {aiTestMsg && (
                <AlertBanner tone="info" message={aiTestMsg} onDismiss={() => setAiTestMsg('')} />
              )}
            </section>

            <section className="card section-card">
              <div className="section-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Database size={18} color="#2563eb" />
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Backend &amp; MongoDB Health</h2>
                </div>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleCheckHealth}>
                  Check Health
                </button>
              </div>

              {healthInfo ? (
                <div className="preview-summary-grid" style={{ marginTop: 4, marginBottom: 0 }}>
                  <div className="preview-stat">
                    <div className="preview-stat-label">API Status</div>
                    <div className="preview-stat-value" style={{ fontSize: '1rem', color: '#059669' }}>
                      {healthInfo.status}
                    </div>
                  </div>
                  <div className="preview-stat">
                    <div className="preview-stat-label">MongoDB</div>
                    <div
                      className="preview-stat-value"
                      style={{ fontSize: '0.96rem', color: '#059669' }}
                    >
                      {healthInfo.database?.status || 'disconnected'}
                    </div>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: '#64748b',
                        marginTop: 2,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {healthInfo.database?.name || 'dukaanai'}
                    </div>
                  </div>
                  <div className="preview-stat">
                    <div className="preview-stat-label">Uptime</div>
                    <div className="preview-stat-value tabular-nums" style={{ fontSize: '1rem' }}>
                      {healthInfo.uptimeSeconds ?? 0}s
                    </div>
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                  Click &ldquo;Check Health&rdquo; to inspect live Express and MongoDB status.
                </p>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
