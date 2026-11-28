import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { DemoUser } from '@/core/domain/types';
import { setStoredToken } from '@/core/infrastructure/httpClient';
import { marketplaceApi } from '@/core/infrastructure/marketplaceApi';
import { AuthContext } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<DemoUser[]>([]);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const switchUser = useCallback(async (userId: string) => {
    const result = await marketplaceApi.switchAccount(userId);
    setStoredToken(result.token);
    setCurrentUser(result.user);
  }, []);

  useEffect(() => {
    let active = true;
    marketplaceApi
      .listDemoAccounts()
      .then(async (list) => {
        if (!active) return;
        setAccounts(list);
        const preferred = list.find((u) => u.id === 'client-lucia') ?? list[0];
        if (preferred) {
          const switched = await marketplaceApi.switchAccount(preferred.id);
          if (active) {
            setStoredToken(switched.token);
            setCurrentUser(switched.user);
          }
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, accounts, isLoading, switchUser }}>
      {children}
    </AuthContext.Provider>
  );
}
