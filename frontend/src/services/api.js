const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 15000);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : { message: await response.text() };

    if (!response.ok) {
      const error = new Error(data?.message || `Request failed (${response.status})`);
      error.status = response.status;
      error.code = data?.code || 'API_ERROR';
      error.details = data?.details || null;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please check that the backend service is running.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  getHealth: () => request('/health'),

  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.lowStock) query.set('lowStock', 'true');
    const qs = query.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  createProduct: (payload) =>
    request('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id) =>
    request(`/products/${id}`, { method: 'DELETE' }),

  previewSale: (payload) =>
    request('/sales/preview', { method: 'POST', body: JSON.stringify(payload) }),
  confirmSale: (payload) =>
    request('/sales/confirm', { method: 'POST', body: JSON.stringify(payload) }),
  getSales: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.startDate) query.set('startDate', params.startDate);
    if (params.endDate) query.set('endDate', params.endDate);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request(`/sales${qs ? `?${qs}` : ''}`);
  },
  getSaleById: (id) => request(`/sales/${id}`),

  getInventory: () => request('/inventory'),
  getLowStock: () => request('/inventory/low-stock'),
  getInventoryMovements: (params = {}) => {
    const query = new URLSearchParams();
    if (params.productId) query.set('productId', params.productId);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request(`/inventory/movements${qs ? `?${qs}` : ''}`);
  },

  getOverviewAnalytics: () => request('/analytics/overview'),
  getSalesAnalytics: (days = 7) => request(`/analytics/sales?days=${days}`),
  getProductAnalytics: () => request('/analytics/products'),

  sendAssistantCommand: (payload) =>
    request('/assistant/command', { method: 'POST', body: JSON.stringify(payload) }),
  askBusinessQuestion: (question) =>
    request('/assistant/question', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),
  getAssistantStatus: () => request('/assistant/status'),
  testOptionalAi: () => request('/assistant/test-ai', { method: 'POST' }),

  getBusinessSettings: () => request('/business'),
  updateBusinessSettings: (payload) =>
    request('/business', { method: 'PUT', body: JSON.stringify(payload) }),
};
