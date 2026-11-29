import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, Mic, Receipt, RefreshCw, Search, TrendingUp } from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatINR } from '../utils/formatters';
import SaleDetailModal from '../components/SaleDetailModal';
import EmptyState from '../components/EmptyState';
import AlertBanner from '../components/AlertBanner';

function toInputDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function SalesHistoryPage() {
  const navigate = useNavigate();
  const { refreshTick } = useStore();
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);

  const loadSales = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getSales({ search, startDate, endDate });
      setSales(res.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load sales history.');
    } finally {
      setLoading(false);
    }
  }, [search, startDate, endDate]);

  useEffect(() => {
    loadSales();
  }, [loadSales, refreshTick]);

  const totalRevenue = sales.reduce((sum, s) => sum + (s.totalRevenue || 0), 0);
  const totalProfit = sales.reduce((sum, s) => sum + (s.grossProfit || 0), 0);

  const applyDatePreset = (preset) => {
    const today = new Date();
    const todayStr = toInputDate(today);
    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
      return;
    }
    if (preset === 'today') {
      setStartDate(todayStr);
      setEndDate(todayStr);
      return;
    }
    if (preset === '7d') {
      const weekAgo = new Date(today);
      weekAgo.setDate(today.getDate() - 6);
      setStartDate(toInputDate(weekAgo));
      setEndDate(todayStr);
    }
  };

  const todayStr = toInputDate(new Date());
  const weekAgoDate = new Date();
  weekAgoDate.setDate(weekAgoDate.getDate() - 6);
  const weekAgoStr = toInputDate(weekAgoDate);

  const activePreset =
    !startDate && !endDate
      ? 'all'
      : startDate === todayStr && endDate === todayStr
        ? 'today'
        : startDate === weekAgoStr && endDate === todayStr
          ? '7d'
          : 'custom';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales History</h1>
          <p className="page-subtitle">
            Complete audit log of confirmed sales transactions stored in MongoDB.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={loadSales}>
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <section className="lux-summary-strip" aria-label="Filtered sales summary">
        <div className="lux-summary-tile">
          <div>
            <div className="lux-summary-label">Confirmed Bills</div>
            <div className="lux-summary-val tabular-nums">{sales.length}</div>
          </div>
          <span className="kpi-icon-pill" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Receipt size={18} />
          </span>
        </div>

        <div className="lux-summary-tile">
          <div>
            <div className="lux-summary-label">Filtered Revenue</div>
            <div className="lux-summary-val tabular-nums">{formatINR(totalRevenue)}</div>
          </div>
          <span className="kpi-icon-pill" style={{ background: '#eef2ff', color: '#4f46e5' }}>
            <TrendingUp size={18} />
          </span>
        </div>

        <div className="lux-summary-tile profit">
          <div>
            <div className="lux-summary-label" style={{ color: '#047857' }}>
              Realized Gross Profit
            </div>
            <div className="lux-summary-val tabular-nums" style={{ color: '#059669' }}>
              {formatINR(totalProfit)}
            </div>
          </div>
          <span className="kpi-icon-pill" style={{ background: '#d1fae5', color: '#059669' }}>
            <TrendingUp size={18} />
          </span>
        </div>
      </section>

      <section className="card section-card">
        <div className="toolbar">
          <div className="toolbar-group">
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
              <Search
                size={16}
                color="#64748b"
                style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="input"
                style={{ paddingLeft: 36 }}
                placeholder="Search transaction ID or product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search sales history"
              />
            </div>

            <div className="lux-date-field">
              <span className="lux-date-label">From</span>
              <input
                type="date"
                className="lux-date-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
              />
            </div>

            <div className="lux-date-field">
              <span className="lux-date-label">To</span>
              <input
                type="date"
                className="lux-date-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {[
              { id: 'all', label: 'All Time' },
              { id: 'today', label: 'Today' },
              { id: '7d', label: 'Last 7 Days' },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`lux-filter-chip ${activePreset === preset.id ? 'active' : ''}`}
                onClick={() => applyDatePreset(preset.id)}
              >
                {preset.label}
              </button>
            ))}

            {(search || startDate || endDate) && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setSearch('');
                  setStartDate('');
                  setEndDate('');
                }}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

        {loading ? (
          <div className="empty-state">Loading sales records...</div>
        ) : sales.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No sales transactions found"
            description="Record and confirm a sale from the Chatbot Assistant to populate your verified sales ledger here."
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/app')}>
                <Mic size={15} />
                Record Sale in Chatbot
                <ArrowRight size={14} />
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Date &amp; Time</th>
                  <th>Products &amp; Quantities</th>
                  <th>Revenue</th>
                  <th>Cost</th>
                  <th>Gross Profit</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale._id || sale.transactionId}>
                    <td style={{ fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>
                      {sale.transactionId}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(sale.createdAt)}</td>
                    <td>
                      {sale.items
                        .map((item) => `${item.productName} (${item.quantity} ${item.unit})`)
                        .join(', ')}
                    </td>
                    <td className="tabular-nums" style={{ fontWeight: 700, color: '#0f172a' }}>
                      {formatINR(sale.totalRevenue)}
                    </td>
                    <td className="tabular-nums">{formatINR(sale.totalCost)}</td>
                    <td className="tabular-nums" style={{ fontWeight: 700, color: '#059669' }}>
                      {formatINR(sale.grossProfit)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedSale(sale)}
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <SaleDetailModal sale={selectedSale} onClose={() => setSelectedSale(null)} />
    </div>
  );
}
