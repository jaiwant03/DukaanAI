import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  api,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const clearAuth = useCallback(() => {
    clearStoredToken();
    setUser(null);
    setBusiness(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearAuth);
  }, [clearAuth]);

  const bootstrapAuth = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    try {
      const res = await api.getMe();
      setUser(res.data?.user || null);
      setBusiness(res.data?.business || null);
    } catch {
      clearAuth();
    } finally {
      setAuthLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    bootstrapAuth();
  }, [bootstrapAuth]);

  const login = useCallback(async ({ email, password, rememberMe = false }) => {
    const res = await api.login({ email, password, rememberMe });
    setStoredToken(res.data.token, rememberMe);
    setUser(res.data.user);
    setBusiness(res.data.business);
    return res.data;
  }, []);

  const signup = useCallback(async (payload) => {
    const res = await api.signup(payload);
    setStoredToken(res.data.token, true);
    setUser(res.data.user);
    setBusiness(res.data.business);
    return res.data;
  }, []);

  const logout = useCallback(
    async (onBeforeClear) => {
      const logoutPromise = getStoredToken()
        ? api.logout().catch(() => {
            // Ignore network errors on logout; local session is cleared immediately
          })
        : Promise.resolve();
      if (typeof onBeforeClear === 'function') {
        onBeforeClear();
      }
      clearAuth();
      await logoutPromise;
    },
    [clearAuth]
  );

  const updateUserAndBusiness = useCallback((nextUser, nextBusiness) => {
    if (nextUser) setUser(nextUser);
    if (nextBusiness) setBusiness(nextBusiness);
  }, []);

  const value = {
    user,
    business,
    isAuthenticated: Boolean(user && getStoredToken()),
    authLoading,
    login,
    signup,
    logout,
    refreshAuth: bootstrapAuth,
    updateUserAndBusiness,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

/**
 * Returns a logout handler that routes directly to a public page (home by default)
 * before clearing auth state so ProtectedRoute never intercepts to /login.
 */
export function useLogout(redirectTo = '/') {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return useCallback(async () => {
    await logout(() => {
      navigate(redirectTo, { replace: true });
      if (typeof window !== 'undefined') {
        window.scrollTo(0, 0);
      }
    });
  }, [logout, navigate, redirectTo]);
}
