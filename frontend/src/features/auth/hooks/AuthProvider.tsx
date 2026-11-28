import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { DemoUser } from '@/core/domain/types';
import { accountApi, type EntryOptions, type Registration } from '@/core/infrastructure/accountApi';
import { ApiRequestError, setStoredToken } from '@/core/infrastructure/httpClient';
import { marketplaceApi } from '@/core/infrastructure/marketplaceApi';
import { AuthContext } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<DemoUser[]>([]);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [options, setOptions] = useState<EntryOptions>({ googleEnabled: false, demoEnabled: false });
  const [error, setError] = useState<string | null>(null);
  const queries = useQueryClient();

  useEffect(() => {
    let active = true;
    const oauthComplete = new URLSearchParams(window.location.search).get('acceso') === 'ok';
    if (oauthComplete) setStoredToken(null);
    async function restore() {
      const config = await accountApi.options();
      if (!active) return;
      setOptions(config);
      const [user, demoAccounts] = await Promise.all([
        accountApi.session().catch((err: unknown) => {
          if (!(err instanceof ApiRequestError) || err.status !== 401) throw err;
          setStoredToken(null);
          return null;
        }),
        config.demoEnabled ? marketplaceApi.listDemoAccounts() : []
      ]);
      if (!active) return;
      setAccounts(demoAccounts);
      setCurrentUser(user);
    }
    void restore().catch(() => {
      if (active) setError('No pudimos conectar con la app. Comprueba que el servidor esté activo y recarga.');
    }).finally(() => {
      if (active) setIsLoading(false);
    });
    return () => { active = false; };
  }, []);

  const switchUser = useCallback(async (userId: string, ready?: Promise<void>) => {
    const result = await marketplaceApi.switchAccount(userId);
    await accountApi.logout();
    await ready;
    setStoredToken(result.token);
    queries.clear();
    setCurrentUser({ ...result.user, demo: true });
  }, [queries]);

  async function register(data: Registration) {
    setCurrentUser(await accountApi.register(data));
  }

  async function chooseRole(role: DemoUser['role']) {
    if (currentUser?.demo) {
      if (currentUser.role === role) return;
      const target = accounts.find((user) =>
        user.id === (role === 'CLIENT' ? 'client-lucia' : 'prov-rodrigo')
      ) ?? accounts.find((user) => user.role === role);
      if (target) await switchUser(target.id);
      return;
    }
    const updated = await accountApi.chooseRole(role);
    queries.clear();
    setCurrentUser(updated);
  }

  async function logout() {
    await accountApi.logout();
    setStoredToken(null);
    queries.clear();
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider value={{
      currentUser, accounts, isLoading, ...options, error, switchUser, register, chooseRole, logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}
