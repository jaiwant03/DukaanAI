import { IndianRupee, ShoppingBag, TrendingUp, AlertTriangle } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function KpiStrip({ overview, onNavigate }) {
  const today = overview?.today || { revenue: 0, transactionCount: 0, grossProfit: 0 };
  const lowStockCount = overview?.inventorySummary?.lowStockCount || 0;
  const totalProducts = overview?.inventorySummary?.totalProducts || 0;

  return (
    <section className="kpi-grid" aria-label="Today's store metrics">
      <div className="card kpi-card">
        <div className="kpi-top">
          <span>Today&apos;s Revenue</span>
          <span
            className="kpi-icon-pill"
            style={{ background: '#eff6ff', color: '#2563eb' }}
          >
            <IndianRupee size={17} />
          </span>
        </div>
        <div className="kpi-value tabular-nums">{formatINR(today.revenue)}</div>
        <div className="kpi-meta">Calculated from confirmed sales</div>
      </div>

      <div className="card kpi-card">
        <div className="kpi-top">
          <span>Number of Sales</span>
          <span
            className="kpi-icon-pill"
            style={{ background: '#f5f3ff', color: '#6d28d9' }}
          >
            <ShoppingBag size={17} />
          </span>
        </div>
        <div className="kpi-value tabular-nums">{today.transactionCount}</div>
        <div className="kpi-meta">
          {overview?.allTime?.transactionCount || 0} total recorded transactions
        </div>
      </div>

      <div className="card kpi-card">
        <div className="kpi-top">
          <span>Today&apos;s Gross Profit</span>
          <span
            className="kpi-icon-pill"
            style={{ background: '#ecfdf5', color: '#059669' }}
          >
            <TrendingUp size={17} />
          </span>
        </div>
        <div className="kpi-value tabular-nums" style={{ color: '#059669' }}>
          {formatINR(today.grossProfit)}
        </div>
        <div className="kpi-meta">Selling price minus purchase cost</div>
      </div>

      <div
        className="card kpi-card"
        style={{ cursor: onNavigate ? 'pointer' : 'default' }}
        onClick={() => onNavigate && onNavigate('inventory')}
      >
        <div className="kpi-top">
          <span>Inventory Alerts</span>
          <span
            className="kpi-icon-pill"
            style={{
              background: lowStockCount > 0 ? '#fffbeb' : '#ecfdf5',
              color: lowStockCount > 0 ? '#d97706' : '#059669',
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
        <div className="kpi-meta">
          {lowStockCount > 0
            ? `Items need restocking (of ${totalProducts})`
            : `All ${totalProducts} products adequately stocked`}
        </div>
      </div>
    </section>
  );
}
