import { useState } from 'react';
import { CheckCircle2, Edit3, XCircle, Trash2, RefreshCw } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function TransactionPreviewCard({
  preview,
  isSubmitting,
  onConfirm,
  onUpdatePreview,
  onCancel,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftItems, setDraftItems] = useState([]);
  const [editError, setEditError] = useState('');
  const [isRecalculating, setIsRecalculating] = useState(false);

  if (!preview) return null;

  const startEditing = () => {
    setDraftItems(
      preview.items.map((item) => ({
        productId: String(item.productId),
        productName: item.productName,
        unit: item.unit,
        availableStock: item.availableStock,
        quantity: item.quantity,
      }))
    );
    setEditError('');
    setIsEditing(true);
  };

  const handleQuantityChange = (productId, val) => {
    setDraftItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: val } : item
      )
    );
  };

  const handleRemoveDraftItem = (productId) => {
    setDraftItems((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleSaveEdits = async () => {
    setEditError('');
    const normalized = [];
    for (const item of draftItems) {
      const qty = Number(item.quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        setEditError(`Enter a valid quantity (> 0) for ${item.productName}.`);
        return;
      }
      normalized.push({ productId: item.productId, quantity: qty });
    }

    if (normalized.length === 0) {
      onCancel();
      return;
    }

    setIsRecalculating(true);
    try {
      await onUpdatePreview(normalized);
      setIsEditing(false);
    } catch (err) {
      setEditError(err.message || 'Unable to recalculate transaction preview.');
    } finally {
      setIsRecalculating(false);
    }
  };

  return (
    <div className="preview-card" aria-label="Transaction confirmation preview">
      <div className="preview-header">
        <div>
          <span className="badge badge-blue" style={{ marginBottom: 6 }}>
            Awaiting Confirmation — Inventory Not Yet Deducted
          </span>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>YOUR SALE SUMMARY</h3>
        </div>
        {preview.spokenCommand && (
          <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
            Command: &ldquo;{preview.spokenCommand}&rdquo;
          </span>
        )}
      </div>

      {isEditing ? (
        <div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Available</th>
                  <th style={{ width: 150 }}>Quantity</th>
                  <th style={{ width: 64 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {draftItems.map((item) => (
                  <tr key={item.productId}>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{item.productName}</td>
                    <td className="tabular-nums">
                      {item.availableStock} {item.unit}
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0.5"
                        step="any"
                        className="input"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.productId, e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleRemoveDraftItem(item.productId)}
                        title="Remove item"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 size={16} color="#dc2626" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {editError && (
            <p style={{ color: '#dc2626', fontSize: '0.86rem', marginTop: 10 }}>{editError}</p>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setIsEditing(false)}
              disabled={isRecalculating}
            >
              Discard Edits
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleSaveEdits}
              disabled={isRecalculating}
            >
              <RefreshCw size={15} />
              {isRecalculating ? 'Recalculating...' : 'Update Preview'}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Revenue</th>
                  <th>Cost</th>
                  <th>Stock After Sale</th>
                </tr>
              </thead>
              <tbody>
                {preview.items.map((item) => (
                  <tr key={String(item.productId)}>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{item.productName}</td>
                    <td className="tabular-nums">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="tabular-nums">{formatINR(item.unitPrice)}</td>
                    <td className="tabular-nums" style={{ fontWeight: 700, color: '#0f172a' }}>
                      {formatINR(item.itemRevenue)}
                    </td>
                    <td className="tabular-nums">{formatINR(item.itemCost)}</td>
                    <td className="tabular-nums">
                      {item.availableStock} &rarr;{' '}
                      <strong
                        style={{
                          color:
                            item.projectedStock <= item.reorderThreshold ? '#d97706' : '#059669',
                        }}
                      >
                        {item.projectedStock} {item.unit}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="preview-summary-grid">
            <div className="preview-stat">
              <div className="preview-stat-label">Total Revenue</div>
              <div className="preview-stat-value tabular-nums" style={{ color: '#2563eb' }}>
                {formatINR(preview.totalRevenue)}
              </div>
            </div>
            <div className="preview-stat">
              <div className="preview-stat-label">Total Cost</div>
              <div className="preview-stat-value tabular-nums">
                {formatINR(preview.totalCost)}
              </div>
            </div>
            <div className="preview-stat" style={{ background: '#ecfdf5' }}>
              <div className="preview-stat-label" style={{ color: '#047857' }}>
                Gross Profit
              </div>
              <div className="preview-stat-value tabular-nums" style={{ color: '#059669' }}>
                {formatINR(preview.grossProfit)}
              </div>
            </div>
          </div>

          <div className="preview-actions">
            <div>
              <p style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.98rem' }}>
                {preview.confirmationPrompt || 'Would you like me to record this sale?'}
              </p>
              <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                Click Confirm Sale or speak &ldquo;confirm&rdquo; / &ldquo;cancel&rdquo;.
              </p>
            </div>
            <div className="preview-buttons">
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                <XCircle size={17} />
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={startEditing}
                disabled={isSubmitting}
              >
                <Edit3 size={17} />
                Edit Transaction
              </button>
              <button
                type="button"
                className="btn btn-success"
                onClick={onConfirm}
                disabled={isSubmitting}
              >
                <CheckCircle2 size={17} />
                {isSubmitting ? 'Recording Sale...' : 'Confirm Sale'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
