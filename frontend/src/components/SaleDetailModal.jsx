import { X } from 'lucide-react';
import { formatDateTime, formatINR } from '../utils/formatters';

export default function SaleDetailModal({ sale, onClose }) {
  if (!sale) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Transaction details">
      <div className="modal-card" style={{ maxWidth: 640 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}
        >
          <div>
            <span className="badge badge-blue" style={{ marginBottom: 6 }}>
              {sale.inputSource === 'voice' ? 'Voice Recorded' : 'Text / Manual'}
            </span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{sale.transactionId}</h3>
            <p style={{ fontSize: '0.84rem', color: '#64748b', marginTop: 2 }}>
              {formatDateTime(sale.createdAt)}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close transaction details"
          >
            <X size={18} />
          </button>
        </div>

        {sale.spokenCommand && (
          <div className="transcript-box" style={{ margin: '0 0 16px' }}>
            <div className="transcript-label">Recorded Command</div>
            <div style={{ fontSize: '0.94rem', fontWeight: 600 }}>
              &ldquo;{sale.spokenCommand}&rdquo;
            </div>
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Selling Price</th>
                <th>Cost</th>
                <th>Revenue</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600, color: '#0f172a' }}>{item.productName}</td>
                  <td className="tabular-nums">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="tabular-nums">{formatINR(item.unitPrice)}</td>
                  <td className="tabular-nums">{formatINR(item.purchaseCost)}</td>
                  <td className="tabular-nums" style={{ fontWeight: 700 }}>
                    {formatINR(item.itemRevenue)}
                  </td>
                  <td className="tabular-nums" style={{ color: '#059669', fontWeight: 700 }}>
                    {formatINR(item.itemProfit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="preview-summary-grid" style={{ marginBottom: 0 }}>
          <div className="preview-stat">
            <div className="preview-stat-label">Total Revenue</div>
            <div className="preview-stat-value tabular-nums" style={{ color: '#2563eb' }}>
              {formatINR(sale.totalRevenue)}
            </div>
          </div>
          <div className="preview-stat">
            <div className="preview-stat-label">Total Cost</div>
            <div className="preview-stat-value tabular-nums">{formatINR(sale.totalCost)}</div>
          </div>
          <div className="preview-stat" style={{ background: '#ecfdf5' }}>
            <div className="preview-stat-label" style={{ color: '#047857' }}>
              Gross Profit
            </div>
            <div className="preview-stat-value tabular-nums" style={{ color: '#059669' }}>
              {formatINR(sale.grossProfit)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
