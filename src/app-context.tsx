import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, clearSession, getToken, getUser, setSession } from './lib/api';

type Toast = { id: number; msg: string; kind: 'ok' | 'error' | 'warn' };

type Ctx = {
  user: any;
  toasts: Toast[];
  toast: (msg: string, kind?: 'ok' | 'error' | 'warn') => void;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
};

const AppCtx = createContext<Ctx>(null!);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(() => getUser());
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((msg: string, kind: 'ok' | 'error' | 'warn' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const login = useCallback(async (phone: string, password: string) => {
    const data = await api.post('/auth/login', { phone, password });
    const token = data.accessToken || data.access_token || data.token;
    const u = data.user;
    if (!token) throw new Error(data.message || 'Login failed');
    if (!['admin', 'subadmin'].includes(u?.role)) {
      throw new Error('This login is not an admin account');
    }
    setSession(token, u);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    window.location.href = '/admin/login';
  }, []);

  useEffect(() => {
    if (!getToken()) setUser(null);
  }, []);

  return (
    <AppCtx.Provider value={{ user, toasts, toast, login, logout }}>{children}</AppCtx.Provider>
  );
}

export function useApp() {
  return useContext(AppCtx);
}
