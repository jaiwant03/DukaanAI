import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { user, business, isAuthenticated, updateUserAndBusiness } = useAuth();

  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [language, setLanguage] = useState('en-IN');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    if (user?.preferredLanguage) {
      setLanguage(user.preferredLanguage);
    }
  }, [user?.preferredLanguage]);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4500);
  }, []);

  const refreshConversations = useCallback(async () => {
    if (!isAuthenticated) return [];
    const res = await api.getConversations();
    const list = res.data || [];
    setConversations(list);
    return list;
  }, [isAuthenticated]);

  const refreshAll = useCallback(
    async ({ silent = false } = {}) => {
      if (!isAuthenticated) {
        setOverview(null);
        setProducts([]);
        setAiStatus(null);
        setConversations([]);
        setActiveConversationId(null);
        return;
      }

      if (!silent) setLoading(true);
      try {
        const [overviewRes, productsRes, settingsRes, assistantRes, convRes] = await Promise.all([
          api.getOverviewAnalytics(),
          api.getProducts(),
          api.getBusinessSettings(),
          api.getAssistantStatus(),
          api.getConversations(),
        ]);

        setOverview(overviewRes.data);
        setProducts(productsRes.data || []);
        if (settingsRes.data?.user || settingsRes.data?.business) {
          updateUserAndBusiness(settingsRes.data.user, settingsRes.data.business);
        }
        setAiStatus(assistantRes.data || null);
        setConversations(convRes.data || []);
        setError('');
        setRefreshTick((tick) => tick + 1);
      } catch (err) {
        setError(err.message || 'Unable to connect to the DukaanAI backend.');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [isAuthenticated, updateUserAndBusiness]
  );

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const value = {
    business,
    user,
    overview,
    products,
    aiStatus,
    conversations,
    setConversations,
    activeConversationId,
    setActiveConversationId,
    refreshConversations,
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
