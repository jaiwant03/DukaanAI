import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  Info,
  Mic,
  Package,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import EmptyState from '../components/EmptyState';

export default function InsightsPage() {
  const navigate = useNavigate();
  const { overview, refreshAll, refreshTick } = useStore();
  const [salesSeries, setSalesSeries] = useState([]);
  const [productMetrics, setProductMetrics] = useState([]);
  const [hasSalesData, setHasSalesData] = useState(false);

  const loadAnalytics = useCallback(async () => {
    try {
      const [salesRes, prodRes] = await Promise.all([
        api.getSalesAnalytics(7),
        api.getProductAnalytics(),
      ]);
      setSalesSeries(salesRes.data?.series || []);
      setProductMetrics((prodRes.data?.products || []).filter((p) => p.unitsSold > 0));
      setHasSalesData(Boolean(salesRes.data?.hasData || prodRes.data?.hasSalesData));
    } catch {
      // Overview banner handles connectivity issues
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics, refreshTick]);

  const insights = overview?.insights || [];
  const allTime = overview?.allTime || { revenue: 0, grossProfit: 0, transactionCount: 0 };
  const marginPercent =
    allTime.revenue > 0 ? ((allTime.grossProfit / allTime.revenue) * 100).toFixed(1) : '0.0';
  const lowStockCount = overview?.inventorySummary?.lowStockCount || 0;
  const maxProductRev = Math.max(...productMetrics.map((p) => p.revenue || 0), 1);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Business Insights</h1>
          <p className="page-subtitle">
            Real metrics and actionable insights computed directly from confirmed MongoDB
            transactions.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              refreshAll({ silent: true });
              loadAnalytics();
            }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/app')}
          >
            <Mic size={14} />
            Record Sale
          </button>
        </div>
      </div>

      <section className="kpi-grid">
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>All-Time Recorded Revenue</span>
            <span className="kpi-icon-pill" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <BarChart3 size={17} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{formatINR(allTime.revenue)}</div>
          <div className="kpi-meta">{allTime.transactionCount} confirmed transactions</div>
        </div>

        <div className="card kpi-card kpi-card-electric">
          <div className="kpi-top">
            <span>All-Time Gross Profit</span>
            <span
              className="kpi-icon-pill"
              style={{ background: 'rgba(255,255,255,0.18)', color: '#ffffff' }}
            >
              <TrendingUp size={17} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{formatINR(allTime.grossProfit)}</div>
          <div className="kpi-meta">Realized gross margin: {marginPercent}%</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>Top-Selling Product</span>
            <span className="kpi-icon-pill" style={{ background: '#ecfdf5', color: '#059669' }}>
              <Award size={17} />
            </span>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.25rem' }}>
            {overview?.topProducts?.[0]?.productName || 'No sales yet'}
          </div>
          <div className="kpi-meta">
            {overview?.topProducts?.[0]
              ? `${overview.topProducts[0].unitsSold} ${overview.topProducts[0].unit} sold`
              : 'Record a sale to rank products'}
          </div>
        </div>

        <div
          className="card kpi-card"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/app/inventory')}
        >
          <div className="kpi-top">
            <span>Low-Stock Alerts</span>
            <span
              className="kpi-icon-pill"
              style={{
                background: lowStockCount > 0 ? '#fffbeb' : '#f1f5f9',
                color: lowStockCount > 0 ? '#d97706' : '#64748b',
              }}
            >
              <AlertTriangle size={17} />
            </span>
          </div>
          <div
            className="kpi-value tabular-nums"
            style={{ color: lowStockCount > 0 ? '#d97706' : '#0f172a' }}
          >
            {lowStockCount}
          </div>
          <div
            className="kpi-meta"
            style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#2563eb', fontWeight: 600 }}
          >
            <Package size={13} />
            Review inventory items
            <ArrowRight size={12} />
          </div>
        </div>
      </section>

      <section className="insights-grid" aria-label="Automated store insights">
        {insights.map((insight) => {
          const Icon =
            insight.type === 'warning'
              ? AlertTriangle
              : insight.type === 'positive'
                ? TrendingUp
                : Info;
          const toneClass =
            insight.type === 'warning'
              ? 'warning'
              : insight.type === 'positive'
                ? 'positive'
                : 'info';
          const badgeTone =
            insight.type === 'warning'
              ? 'warning'
              : insight.type === 'positive'
                ? 'success'
                : 'blue';

          return (
            <div key={insight.id} className={`card section-card insight-lux-card ${toneClass}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span className={`badge badge-${badgeTone}`}>
                  <Icon size={14} />
                  {insight.title}
                </span>
              </div>
              <p style={{ fontSize: '0.93rem', color: '#334155', lineHeight: 1.58 }}>
                {insight.message}
              </p>
            </div>
          );
        })}
      </section>

      <div className="charts-grid">
        <section className="card section-card">
          <div className="section-header">
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                7-Day Revenue &amp; Gross Profit
              </h2>
              <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
                Aggregated from confirmed sales
              </p>
            </div>
          </div>

          {!hasSalesData ? (
            <EmptyState
              icon={Sparkles}
              title="No chart data recorded yet"
              description="Record and confirm your first sale using the Chatbot Assistant to populate daily revenue and gross profit charts."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/app')}>
                  <Mic size={14} />
                  Open Chatbot Assistant
                </button>
              }
            />
          ) : (
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(val) => formatINR(val)} />
                  <Legend />
                  <Bar dataKey="revenue" name="Revenue (₹)" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="grossProfit"
                    name="Gross Profit (₹)"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="card section-card">
          <div className="section-header">
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Top-Selling Products</h2>
              <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
                Revenue contribution by product
              </p>
            </div>
          </div>

          {productMetrics.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="Waiting for product sales"
              description="Top-selling products appear automatically after confirmed sales."
              action={
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate('/app/sales')}>
                  View Sales History
                </button>
              }
            />
          ) : (
            <>
              <div style={{ width: '100%', height: 230 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={productMetrics.slice(0, 6)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis
                      type="category"
                      dataKey="productName"
                      width={120}
                      tick={{ fontSize: 12, fill: '#334155' }}
                    />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Bar dataKey="revenue" name="Revenue (₹)" fill="#4f46e5" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="product-rank-list">
                {productMetrics.slice(0, 4).map((item) => {
                  const pct = Math.max(8, Math.round(((item.revenue || 0) / maxProductRev) * 100));
                  return (
                    <div key={item.productName} className="product-rank-row">
                      <div>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.productName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {item.unitsSold} {item.unit} sold
                        </div>
                      </div>
                      <div className="product-rank-bar">
                        <div className="product-rank-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="tabular-nums" style={{ fontWeight: 700, color: '#0f172a' }}>
                        {formatINR(item.revenue)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
