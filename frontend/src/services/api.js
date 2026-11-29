function resolveApiBase() {
  const raw = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');
  if (!raw || raw === '/api') return '/api';
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw.endsWith('/api') ? raw : `${raw}/api`;
  }
  return raw;
}

const API_BASE = resolveApiBase();
const TOKEN_KEY = 'dukaanai_auth_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export function getStoredToken() {
  if (typeof window === 'undefined') return '';
  return (
    window.localStorage.getItem(TOKEN_KEY) ||
    window.sessionStorage.getItem(TOKEN_KEY) ||
    ''
  );
}

export function setStoredToken(token, rememberMe = true) {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
  if (!token) return;
  if (rememberMe) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearStoredToken() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 35000);
  const token = getStoredToken();

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json()
      : { message: await response.text() };

    if (!response.ok) {
      if (response.status === 401 && !options.skipAuthRedirect && unauthorizedHandler) {
        unauthorizedHandler();
      }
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
  getHealth: () => request('/health', { skipAuthRedirect: true }),

  // Auth
  signup: (payload) =>
    request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuthRedirect: true,
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuthRedirect: true,
    }),
  logout: () => request('/auth/logout', { method: 'POST', skipAuthRedirect: true }),
  getMe: () => request('/auth/me', { skipAuthRedirect: true }),
  updateProfile: (payload) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  forgotPassword: (email) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
      skipAuthRedirect: true,
    }),

  // Conversations
  getConversations: () => request('/conversations'),
  createConversation: (title = 'New Conversation') =>
    request('/conversations', { method: 'POST', body: JSON.stringify({ title }) }),
  getConversation: (id) => request(`/conversations/${id}`),
  appendConversationMessages: (id, messages) =>
    request(`/conversations/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ messages }),
    }),
  updateConversationMessage: (id, messageId, patch) =>
    request(`/conversations/${id}/messages/${messageId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  clearConversation: (id) => request(`/conversations/${id}/clear`, { method: 'PUT' }),
  deleteConversation: (id) => request(`/conversations/${id}`, { method: 'DELETE' }),

  // Products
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
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  // Sales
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

  // Inventory
  getInventory: () => request('/inventory'),
  getLowStock: () => request('/inventory/low-stock'),
  getInventoryMovements: (params = {}) => {
    const query = new URLSearchParams();
    if (params.productId) query.set('productId', params.productId);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request(`/inventory/movements${qs ? `?${qs}` : ''}`);
  },

  // Analytics
  getOverviewAnalytics: () => request('/analytics/overview'),
  getSalesAnalytics: (days = 7) => request(`/analytics/sales?days=${days}`),
  getProductAnalytics: () => request('/analytics/products'),

  // Assistant
  sendAssistantCommand: (payload) =>
    request('/assistant/command', { method: 'POST', body: JSON.stringify(payload) }),
  askBusinessQuestion: (question) =>
    request('/assistant/question', {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),
  getAssistantStatus: () => request('/assistant/status'),
  testOptionalAi: () => request('/assistant/test-ai', { method: 'POST' }),

  // Business Settings
  getBusinessSettings: () => request('/business'),
  updateBusinessSettings: (payload) =>
    request('/business', { method: 'PUT', body: JSON.stringify(payload) }),
};
