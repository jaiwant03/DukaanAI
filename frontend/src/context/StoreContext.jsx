import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [business, setBusiness] = useState(null);
  const [user, setUser] = useState(null);
  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [language, setLanguage] = useState('en-IN');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4500);
  }, []);

  const refreshAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [overviewRes, productsRes, settingsRes, assistantRes] = await Promise.all([
        api.getOverviewAnalytics(),
        api.getProducts(),
        api.getBusinessSettings(),
        api.getAssistantStatus(),
      ]);

      setOverview(overviewRes.data);
      setProducts(productsRes.data || []);
      setBusiness(settingsRes.data?.business || overviewRes.data?.business || null);
      if (settingsRes.data?.user) {
        setUser(settingsRes.data.user);
        setLanguage((prev) => prev || settingsRes.data.user.preferredLanguage || 'en-IN');
      }
      setAiStatus(assistantRes.data || null);
      setError('');
      setRefreshTick((tick) => tick + 1);
    } catch (err) {
      setError(err.message || 'Unable to connect to the DukaanAI backend.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const value = {
    business,
    user,
    overview,
    products,
    aiStatus,
    language,
    setLanguage,
    autoSpeak,
    setAutoSpeak,
    loading,
    error,
    toast,
    showToast,
    refreshAll,
    refreshTick,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
