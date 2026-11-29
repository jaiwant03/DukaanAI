export function formatINR(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return '₹0';
  const hasDecimals = Math.abs(num % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStockBadgeInfo(product) {
  if (!product) {
    return { label: 'Unknown', tone: 'neutral' };
  }
  if (product.availableStock <= 0 || product.stockStatus === 'OUT_OF_STOCK') {
    return { label: 'Out of stock', tone: 'danger' };
  }
  if (product.availableStock <= product.reorderThreshold || product.stockStatus === 'LOW_STOCK') {
    return { label: 'Low stock', tone: 'warning' };
  }
  return { label: 'In stock', tone: 'success' };
}
