import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { apiClient, isBackendConfigured } from '../Config';

export type UserRole = 'USER' | 'DOCTOR' | 'ADMIN';
export type DoctorVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';

export interface AuthUser {
  id: string;
  username: string;
  email?: string;
  role: UserRole;
  doctorVerificationStatus?: DoctorVerificationStatus;
  doctorProfileId?: string;
  fullName?: string;
  isDemo?: boolean;
  demoExpiresAt?: string;
  demoAiLimit?: number;
  demoAiUsed?: number;
}

export type DemoRole = 'patient' | 'doctor';

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isCheckingSession: boolean;
  login: (token: string, user?: AuthUser | null) => void;
  startDemo: (role: DemoRole) => Promise<AuthUser>;
  refreshUser: () => Promise<AuthUser | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function getDefaultDashboardPath(user: AuthUser | null): string {
  if (!user) return '/login';
  if (user.role === 'ADMIN') return '/admin/dashboard';
  if (user.role === 'DOCTOR') return '/doctor/dashboard';
  return '/app/dashboard';
}

export function getRoleDisplayLabel(role: UserRole): string {
  if (role === 'USER') return 'Patient';
  if (role === 'DOCTOR') return 'Doctor';
  return 'Administrator';
}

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
    const activeToken = localStorage.getItem('token');
    const activeUser = readStoredUser();
    if (activeToken && activeUser?.isDemo && isBackendConfigured) {
      apiClient
        .post(
          '/api/auth/demo/logout',
          {},
          { headers: { Authorization: `Bearer ${activeToken}` } }
        )
        .catch(() => undefined);
    }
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

  const startDemo = useCallback(
    async (role: DemoRole): Promise<AuthUser> => {
      if (!isBackendConfigured) {
        throw new Error('Backend API URL is not configured.');
      }
      const res = await apiClient.post<{ token?: string; user?: AuthUser }>('/api/auth/demo', {
        role,
      });
      const jwt = res.data?.token;
      const demoUser = res.data?.user;
      if (!jwt || !demoUser) {
        throw new Error('Demo session could not be initialized.');
      }
      login(jwt, demoUser);
      return demoUser;
    },
    [login]
  );

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    if (!token || !isBackendConfigured) return null;
    try {
      const res = await apiClient.get<{ user: AuthUser }>('/api/me');
      if (res.data?.user) {
        setUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        return res.data.user;
      }
      return null;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        logout();
      }
      return null;
    }
  }, [token, logout]);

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
      startDemo,
      refreshUser,
      logout,
    }),
    [token, user, isCheckingSession, login, startDemo, refreshUser, logout]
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
