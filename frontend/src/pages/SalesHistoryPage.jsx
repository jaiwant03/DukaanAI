import { useCallback, useEffect, useState } from 'react';
import { Eye, Receipt, RefreshCw, Search } from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatINR } from '../utils/formatters';
import SaleDetailModal from '../components/SaleDetailModal';
import EmptyState from '../components/EmptyState';
import AlertBanner from '../components/AlertBanner';

export default function SalesHistoryPage() {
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

            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
            />
            <input
              type="date"
              className="input"
              style={{ width: 'auto' }}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
            />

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
                Clear filters
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: 14, fontSize: '0.88rem' }}>
            <span className="badge badge-blue tabular-nums">
              {sales.length} {sales.length === 1 ? 'sale' : 'sales'}
            </span>
            <span className="badge badge-neutral tabular-nums">
              Revenue: {formatINR(totalRevenue)}
            </span>
            <span className="badge badge-success tabular-nums">
              Profit: {formatINR(totalProfit)}
            </span>
          </div>
        </div>

        <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

        {loading ? (
          <div className="empty-state">Loading sales records...</div>
        ) : sales.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No sales transactions found"
            description="Record and confirm a sale from the Overview or Voice Assistant tab to see verified sales history here."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Date & Time</th>
                  <th>Products & Quantities</th>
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
