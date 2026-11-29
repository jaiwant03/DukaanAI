import { useState } from 'react';
import { ArrowRight, Package, Receipt } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatINR, getStockBadgeInfo } from '../utils/formatters';
import KpiStrip from '../components/KpiStrip';
import VoiceAssistantStudio from '../components/VoiceAssistantStudio';
import SaleDetailModal from '../components/SaleDetailModal';
import EmptyState from '../components/EmptyState';

export default function OverviewPage({ onNavigate }) {
  const { business, overview, products } = useStore();
  const [selectedSale, setSelectedSale] = useState(null);

  const recentSales = overview?.recentSales || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h1 className="page-title">{business?.shopName || 'Demo Retail Store'}</h1>
            {business?.isDemo && (
              <span className="badge badge-blue">Demonstration Business</span>
            )}
          </div>
          <p className="page-subtitle">
            Welcome back! Speak a sale or ask a business question to update your books automatically.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('inventory')}
          >
            <Package size={16} />
            Manage Inventory
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('sales')}
          >
            <Receipt size={16} />
            Sales History
          </button>
        </div>
      </div>

      <KpiStrip overview={overview} onNavigate={onNavigate} />

      <VoiceAssistantStudio />

      <div className="two-col-grid">
        <section className="card section-card" aria-label="Recent transactions">
          <div className="section-header">
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Recent Transactions</h2>
              <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
                Confirmed sales saved to MongoDB
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('sales')}
            >
              View all
              <ArrowRight size={15} />
            </button>
          </div>

          {recentSales.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No recorded sales yet"
              description="Speak or type a sale above (e.g., 'I sold 5 packets of rice and 3 litres of cooking oil') and confirm it to see live transactions."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Items</th>
                    <th>Revenue</th>
                    <th>Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.map((sale) => (
                    <tr
                      key={sale._id || sale.transactionId}
                      onClick={() => setSelectedSale(sale)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <div style={{ fontWeight: 700, color: '#0f172a' }}>
                          {sale.transactionId}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                          {formatDateTime(sale.createdAt)}
                        </div>
                      </td>
                      <td>
                        {sale.items
                          .map((i) => `${i.quantity} ${i.unit} ${i.productName}`)
                          .join(', ')}
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 700, color: '#0f172a' }}>
                        {formatINR(sale.totalRevenue)}
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 700, color: '#059669' }}>
                        {formatINR(sale.grossProfit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card section-card" aria-label="Live store inventory snapshot">
          <div className="section-header">
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Live Inventory Snapshot</h2>
              <p style={{ fontSize: '0.84rem', color: '#64748b' }}>
                Stock updates automatically on confirmation
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('inventory')}
            >
              Full catalog
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 8).map((prod) => {
                  const badge = getStockBadgeInfo(prod);
                  return (
                    <tr key={prod._id}>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>{prod.productName}</td>
                      <td className="tabular-nums">{formatINR(prod.sellingPrice)}</td>
                      <td className="tabular-nums" style={{ fontWeight: 700 }}>
                        {prod.availableStock} {prod.unit}
                      </td>
                      <td>
                        <span className={`badge badge-${badge.tone}`}>{badge.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <SaleDetailModal sale={selectedSale} onClose={() => setSelectedSale(null)} />
    </div>
  );
}
