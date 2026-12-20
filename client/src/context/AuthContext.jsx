import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);

  const refreshPendingCount = useCallback(async (activeUser) => {
    const target = activeUser;
    if (!target) {
      setPendingCount(0);
      return;
    }
    try {
      const stats = await api.getStats();
      setPendingCount(stats?.counts?.pending || 0);
    } catch {
      // Non-blocking badge refresh
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const token = getToken();
      if (!token) {
        if (!cancelled) setLoading(false);
        return;
      }
      try {
        const data = await api.me();
        if (!cancelled) {
          setUser(data.user);
          refreshPendingCount(data.user);
        }
      } catch {
        setToken(null);
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, [refreshPendingCount]);

  const login = useCallback(
    async (email, password) => {
      const data = await api.login({ email, password });
      setToken(data.token);
      setUser(data.user);
      await refreshPendingCount(data.user);
      return data.user;
    },
    [refreshPendingCount]
  );

  const register = useCallback(
    async (payload) => {
      const data = await api.register(payload);
      setToken(data.token);
      setUser(data.user);
      await refreshPendingCount(data.user);
      return data.user;
    },
    [refreshPendingCount]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setPendingCount(0);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        pendingCount,
        setPendingCount,
        refreshPendingCount: () => refreshPendingCount(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
