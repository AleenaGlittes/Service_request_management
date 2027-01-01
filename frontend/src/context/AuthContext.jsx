import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getMeApi, loginApi, logoutApi } from '@/api/authApi';
import { setUnauthorizedHandler } from '@/api/axios';
import { extractErrorMessage } from '@/utils/formatters';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const checkAuth = useCallback(async () => {
    try {
      const response = await getMeApi();
      setUser(response.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (credentials) => {
    try {
      const response = await loginApi(credentials);
      setUser(response.user);
      return response.user;
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Invalid email or password.'));
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser: checkAuth,
    }),
    [user, loading, login, logout, checkAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
