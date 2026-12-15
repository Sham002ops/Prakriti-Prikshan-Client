import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { apiClient, isBackendConfigured } from '../Config';

export interface AuthUser {
  id: string;
  username: string;
  email?: string;
  role: 'USER' | 'ADMIN';
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isCheckingSession: boolean;
  login: (token: string, user?: AuthUser | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem('user');
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(() =>
    Boolean(localStorage.getItem('token') && isBackendConfigured)
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('user');
    localStorage.removeItem('prakriti_active_conversation_id');
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback((nextToken: string, nextUser?: AuthUser | null) => {
    localStorage.setItem('token', nextToken);
    localStorage.setItem('loggedIn', 'true');
    if (nextUser) {
      localStorage.setItem('user', JSON.stringify(nextUser));
      setUser(nextUser);
    }
    setToken(nextToken);
  }, []);

  useEffect(() => {
    if (!token || !isBackendConfigured) {
      setIsCheckingSession(false);
      return;
    }

    let cancelled = false;
    setIsCheckingSession(true);

    apiClient
      .get<{ user: AuthUser }>('/api/me')
      .then((res) => {
        if (cancelled) return;
        if (res.data?.user) {
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsCheckingSession(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isCheckingSession,
      login,
      logout,
    }),
    [token, user, isCheckingSession, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
