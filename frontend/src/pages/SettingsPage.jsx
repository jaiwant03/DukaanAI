import { useState } from 'react';
import { CheckCircle2, Cpu, Database, Globe, Save, Volume2 } from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import AlertBanner from '../components/AlertBanner';

export default function SettingsPage() {
  const {
    business,
    user,
    aiStatus,
    language,
    setLanguage,
    autoSpeak,
    setAutoSpeak,
    refreshAll,
    showToast,
  } = useStore();

  const { speak, isSupported: ttsSupported } = useSpeechSynthesis();

  const [shopName, setShopName] = useState(business?.shopName || 'Demo Retail Store');
  const [businessCategory, setBusinessCategory] = useState(
    business?.businessCategory || 'Grocery & Provision Store'
  );
  const [location, setLocation] = useState(business?.location || 'Bengaluru, India');
  const [ownerName, setOwnerName] = useState(user?.name || 'Demo Store Owner');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [aiTestMsg, setAiTestMsg] = useState('');
  const [healthInfo, setHealthInfo] = useState(null);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await api.updateBusinessSettings({
        shopName,
        businessCategory,
        location,
        ownerName,
        preferredLanguage: language,
      });
      showToast('Store settings saved.');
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Manage store profile, voice preferences, and verify offline-ready AI &amp; database health.
          </p>
        </div>
      </div>

      <div className="two-col-grid">
        <section className="card section-card">
          <div className="section-header">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Store Profile</h2>
          </div>

          <form onSubmit={handleSaveSettings}>
            <div className="form-grid" style={{ marginTop: 0 }}>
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

              <div className="form-field">
                <label className="form-label" htmlFor="set-owner">
                  Owner Name
                </label>
                <input
                  id="set-owner"
                  className="input"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                />
              </div>

              <div className="form-field">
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
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(e) => setAutoSpeak(e.target.checked)}
                />
                Automatically speak responses aloud
              </label>

              <div style={{ display: 'flex', gap: 10 }}>
                {ttsSupported && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      speak(
                        'Hello! DukaanAI voice synthesis is working properly for Demo Retail Store.',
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
                  {saving ? 'Saving...' : 'Save Settings'}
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
                <Cpu size={18} color="#6d28d9" />
                <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Command Parser &amp; AI Mode</h2>
              </div>
              <span className="badge badge-success">
                <CheckCircle2 size={13} />
                Zero-Key Ready
              </span>
            </div>

            <p style={{ fontSize: '0.92rem', color: '#334155', marginBottom: 12 }}>
              Primary workflow uses DukaanAI&apos;s deterministic local command parser. No external AI
              API keys are required to record sales, update stock, or answer business questions.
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
              <div style={{ fontSize: '0.88rem', color: '#334155', display: 'grid', gap: 6 }}>
                <div>
                  <strong>API Status:</strong> {healthInfo.status}
                </div>
                <div>
                  <strong>MongoDB:</strong> {healthInfo.database?.status || 'disconnected'} (
                  {healthInfo.database?.name || 'dukaanai'})
                </div>
                <div>
                  <strong>Uptime:</strong> {healthInfo.uptimeSeconds ?? 0}s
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
  );
}
