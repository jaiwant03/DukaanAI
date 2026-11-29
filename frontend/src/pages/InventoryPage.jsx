import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  Edit2,
  History,
  Package,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { formatDateTime, formatINR, getStockBadgeInfo } from '../utils/formatters';
import ProductModal from '../components/ProductModal';
import EmptyState from '../components/EmptyState';
import AlertBanner from '../components/AlertBanner';

export default function InventoryPage() {
  const { products, refreshAll, refreshTick, showToast } = useStore();
  const [viewMode, setViewMode] = useState('catalog'); // catalog | movements
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [movements, setMovements] = useState([]);
  const [loadingMovements, setLoadingMovements] = useState(false);
  const [error, setError] = useState('');
  const [modalState, setModalState] = useState({ open: false, product: null });

  const loadMovements = useCallback(async () => {
    setLoadingMovements(true);
    try {
      const res = await api.getInventoryMovements({ limit: 80 });
      setMovements(res.data || []);
    } catch (err) {
      setError(err.message || 'Unable to fetch stock movement history.');
    } finally {
      setLoadingMovements(false);
    }
  }, []);

  useEffect(() => {
    if (viewMode === 'movements') {
      loadMovements();
    }
  }, [viewMode, loadMovements, refreshTick]);

  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      !search.trim() ||
      item.productName.toLowerCase().includes(search.trim().toLowerCase()) ||
      (item.category || '').toLowerCase().includes(search.trim().toLowerCase());
    const matchesLow = !lowStockOnly || item.isLowStock;
    return matchesSearch && matchesLow;
  });

  const lowStockCount = products.filter((p) => p.isLowStock).length;
  const healthyStockCount = Math.max(0, products.length - lowStockCount);
  const totalUnits = products.reduce((sum, p) => sum + (Number(p.availableStock) || 0), 0);

  const handleSaveProduct = async (payload) => {
    if (modalState.product) {
      await api.updateProduct(modalState.product._id, payload);
      showToast(`Updated "${payload.productName}".`);
    } else {
      await api.createProduct(payload);
      showToast(`Added "${payload.productName}" to inventory.`);
    }
    await refreshAll({ silent: true });
    if (viewMode === 'movements') loadMovements();
  };

  const handleQuickRestock = async (product) => {
    try {
      await api.updateProduct(product._id, {
        availableStock: product.availableStock + 10,
        note: `Quick restock (+10 ${product.unit})`,
      });
      showToast(`Restocked ${product.productName} (+10 ${product.unit}).`);
      await refreshAll({ silent: true });
    } catch (err) {
      setError(err.message || 'Failed to restock item.');
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.productName}" from inventory?`)) return;
    try {
      await api.deleteProduct(product._id);
      showToast(`Removed "${product.productName}".`, 'warning');
      await refreshAll({ silent: true });
    } catch (err) {
      setError(err.message || 'Failed to delete product.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory Management</h1>
          <p className="page-subtitle">
            Real-time stock levels connected directly to confirmed sales and reorder thresholds.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="lux-seg-tabs" role="tablist" aria-label="Inventory views">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'catalog'}
              className={`lux-seg-tab ${viewMode === 'catalog' ? 'active' : ''}`}
              onClick={() => setViewMode('catalog')}
            >
              <Package size={15} />
              Products ({products.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'movements'}
              className={`lux-seg-tab ${viewMode === 'movements' ? 'active' : ''}`}
              onClick={() => setViewMode('movements')}
            >
              <History size={15} />
              Movement Log
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setModalState({ open: true, product: null })}
          >
            <Plus size={15} />
            Add Product
          </button>
        </div>
      </div>

      <section className="lux-summary-strip" aria-label="Inventory summary">
        <div className="lux-summary-tile">
          <div>
            <div className="lux-summary-label">Total Products</div>
            <div className="lux-summary-val tabular-nums">{products.length} SKUs</div>
          </div>
          <span className="kpi-icon-pill" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <Package size={18} />
          </span>
        </div>

        <div className="lux-summary-tile">
          <div>
            <div className="lux-summary-label">Total Stock Units</div>
            <div className="lux-summary-val tabular-nums">{totalUnits.toLocaleString('en-IN')}</div>
          </div>
          <span className="kpi-icon-pill" style={{ background: '#ecfdf5', color: '#059669' }}>
            <ArrowUpCircle size={18} />
          </span>
        </div>

        <div className="lux-summary-tile">
          <div>
            <div className="lux-summary-label">Healthy / Low Stock</div>
            <div className="lux-summary-val tabular-nums">
              <span style={{ color: '#059669' }}>{healthyStockCount}</span>
              <span style={{ color: '#94a3b8', margin: '0 6px' }}>/</span>
              <span style={{ color: lowStockCount > 0 ? '#d97706' : '#0f172a' }}>
                {lowStockCount} alert
              </span>
            </div>
          </div>
          <span
            className="kpi-icon-pill"
            style={{
              background: lowStockCount > 0 ? '#fffbeb' : '#f1f5f9',
              color: lowStockCount > 0 ? '#d97706' : '#64748b',
            }}
          >
            <AlertTriangle size={18} />
          </span>
        </div>
      </section>

      {lowStockCount > 0 && (
        <div className="alert-banner alert-warning" style={{ marginTop: 0, marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} />
            <span>
              <strong>{lowStockCount}</strong> product(s) are at or below their reorder threshold
              and need restocking soon.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setViewMode('catalog');
              setLowStockOnly((v) => !v);
            }}
          >
            {lowStockOnly ? 'Show All Products' : 'Filter Low Stock'}
          </button>
        </div>
      )}

      <AlertBanner tone="danger" message={error} onDismiss={() => setError('')} />

      {viewMode === 'catalog' ? (
        <section className="card section-card">
          <div className="toolbar">
            <div className="toolbar-group">
              <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
                <Search
                  size={16}
                  color="#64748b"
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                  }}
                />
                <input
                  type="text"
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search products or category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search inventory products"
                />
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`lux-filter-chip ${!lowStockOnly ? 'active' : ''}`}
                  onClick={() => setLowStockOnly(false)}
                >
                  All Products ({products.length})
                </button>
                <button
                  type="button"
                  className={`lux-filter-chip ${lowStockOnly ? 'active' : ''}`}
                  onClick={() => setLowStockOnly((v) => !v)}
                >
                  <AlertTriangle size={14} />
                  Low Stock Only ({lowStockCount})
                </button>
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No matching products"
              description="Try clearing your search filter or add a new product to your store catalog."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Selling Price</th>
                    <th>Purchase Cost</th>
                    <th>Available Stock</th>
                    <th>Reorder Threshold</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const badge = getStockBadgeInfo(product);
                    return (
                      <tr key={product._id}>
                        <td>
                          <div style={{ fontWeight: 700, color: '#0f172a' }}>
                            {product.productName}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {product.category || 'Groceries'}
                          </div>
                        </td>
                        <td className="tabular-nums" style={{ fontWeight: 600 }}>
                          {formatINR(product.sellingPrice)}
                        </td>
                        <td className="tabular-nums">{formatINR(product.purchaseCost)}</td>
                        <td className="tabular-nums" style={{ fontWeight: 700, color: '#0f172a' }}>
                          {product.availableStock} {product.unit}
                        </td>
                        <td className="tabular-nums">
                          {product.reorderThreshold} {product.unit}
                        </td>
                        <td>
                          <span className={`badge badge-${badge.tone}`}>{badge.label}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleQuickRestock(product)}
                              title="Add +10 stock"
                            >
                              <ArrowUpCircle size={14} />
                              +10
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setModalState({ open: true, product })}
                              aria-label={`Edit ${product.productName}`}
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => handleDeleteProduct(product)}
                              aria-label={`Delete ${product.productName}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="card section-card">
          <div className="section-header">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Stock Movement History</h2>
          </div>

          {loadingMovements ? (
            <div className="empty-state">Loading inventory movements...</div>
          ) : movements.length === 0 ? (
            <EmptyState
              icon={History}
              title="No stock movements recorded yet"
              description="Inventory movements are automatically logged whenever products are seeded, restocked, edited, or sold."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Previous</th>
                    <th>Change</th>
                    <th>Updated</th>
                    <th>Reference / Note</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((mv) => (
                    <tr key={mv._id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(mv.timestamp)}</td>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>{mv.productName}</td>
                      <td>
                        <span
                          className={`badge ${
                            mv.movementType === 'SALE'
                              ? 'badge-blue'
                              : mv.movementType === 'RESTOCK'
                                ? 'badge-success'
                                : 'badge-neutral'
                          }`}
                        >
                          {mv.movementType}
                        </span>
                      </td>
                      <td className="tabular-nums">{mv.previousStock}</td>
                      <td
                        className="tabular-nums"
                        style={{
                          fontWeight: 700,
                          color: mv.quantityChanged < 0 ? '#dc2626' : '#059669',
                        }}
                      >
                        {mv.quantityChanged > 0 ? `+${mv.quantityChanged}` : mv.quantityChanged}
                      </td>
                      <td className="tabular-nums" style={{ fontWeight: 700, color: '#0f172a' }}>
                        {mv.updatedStock}
                      </td>
                      <td style={{ fontSize: '0.84rem' }}>
                        {mv.relatedTransactionId ? (
                          <strong>{mv.relatedTransactionId} · </strong>
                        ) : null}
                        {mv.note || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <ProductModal
        isOpen={modalState.open}
        product={modalState.product}
        onClose={() => setModalState({ open: false, product: null })}
        onSave={handleSaveProduct}
      />
    </div>
  );
}
