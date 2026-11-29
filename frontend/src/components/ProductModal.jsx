import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const INITIAL_FORM = {
  productName: '',
  category: 'Groceries',
  sellingPrice: '',
  purchaseCost: '',
  availableStock: '',
  unit: 'packets',
  reorderThreshold: '10',
  note: '',
};

export default function ProductModal({ isOpen, product, onClose, onSave }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        productName: product.productName || '',
        category: product.category || 'Groceries',
        sellingPrice: String(product.sellingPrice ?? ''),
        purchaseCost: String(product.purchaseCost ?? ''),
        availableStock: String(product.availableStock ?? ''),
        unit: product.unit || 'units',
        reorderThreshold: String(product.reorderThreshold ?? 10),
        note: '',
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setError('');
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.productName.trim()) {
      setError('Product name is required.');
      return;
    }

    const sellingPrice = Number(form.sellingPrice);
    const purchaseCost = Number(form.purchaseCost);
    const availableStock = Number(form.availableStock);
    const reorderThreshold = Number(form.reorderThreshold);

    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
      setError('Enter a valid selling price (₹0 or above).');
      return;
    }
    if (!Number.isFinite(purchaseCost) || purchaseCost < 0) {
      setError('Enter a valid purchase cost (₹0 or above).');
      return;
    }
    if (!Number.isFinite(availableStock) || availableStock < 0) {
      setError('Available stock must be 0 or greater.');
      return;
    }
    if (!Number.isFinite(reorderThreshold) || reorderThreshold < 0) {
      setError('Reorder threshold must be 0 or greater.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        productName: form.productName.trim(),
        category: form.category.trim() || 'Groceries',
        sellingPrice,
        purchaseCost,
        availableStock,
        unit: form.unit.trim() || 'units',
        reorderThreshold,
        ...(form.note.trim() ? { note: form.note.trim() } : {}),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Product form">
      <div className="modal-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
            {product ? `Edit ${product.productName}` : 'Add New Product'}
          </h3>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field full">
              <label className="form-label" htmlFor="prod-name">
                Product Name
              </label>
              <input
                id="prod-name"
                className="input"
                value={form.productName}
                onChange={(e) => setForm((f) => ({ ...f, productName: e.target.value }))}
                placeholder="e.g. Basmati rice (1 kg)"
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prod-category">
                Category
              </label>
              <input
                id="prod-category"
                className="input"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="Groceries"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prod-unit">
                Unit
              </label>
              <input
                id="prod-unit"
                className="input"
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                placeholder="packets, litres, kg"
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prod-sell">
                Selling Price (₹)
              </label>
              <input
                id="prod-sell"
                type="number"
                step="any"
                min="0"
                className="input"
                value={form.sellingPrice}
                onChange={(e) => setForm((f) => ({ ...f, sellingPrice: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prod-cost">
                Purchase Cost (₹)
              </label>
              <input
                id="prod-cost"
                type="number"
                step="any"
                min="0"
                className="input"
                value={form.purchaseCost}
                onChange={(e) => setForm((f) => ({ ...f, purchaseCost: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prod-stock">
                Available Stock
              </label>
              <input
                id="prod-stock"
                type="number"
                step="any"
                min="0"
                className="input"
                value={form.availableStock}
                onChange={(e) => setForm((f) => ({ ...f, availableStock: e.target.value }))}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="prod-threshold">
                Reorder Threshold
              </label>
              <input
                id="prod-threshold"
                type="number"
                step="any"
                min="0"
                className="input"
                value={form.reorderThreshold}
                onChange={(e) => setForm((f) => ({ ...f, reorderThreshold: e.target.value }))}
                required
              />
            </div>

            {product && (
              <div className="form-field full">
                <label className="form-label" htmlFor="prod-note">
                  Stock Change Note (optional)
                </label>
                <input
                  id="prod-note"
                  className="input"
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder="e.g. Received new supplier shipment"
                />
              </div>
            )}
          </div>

          {error && (
            <p style={{ color: '#dc2626', fontSize: '0.88rem', marginTop: 12 }}>{error}</p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : product ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
