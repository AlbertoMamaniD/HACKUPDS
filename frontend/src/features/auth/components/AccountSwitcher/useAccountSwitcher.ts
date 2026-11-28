import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';

/** Handles demo user selection grouped by client and provider roles. */
export function useAccountSwitcher() {
  const { currentUser, accounts, switchUser } = useAuth();
  const [switching, setSwitching] = useState(false);

  const clientAccounts = accounts.filter((a) => a.role === 'CLIENT');
  const providerAccounts = accounts.filter((a) => a.role === 'PROVIDER');

  async function handleChange(userId: string) {
    setSwitching(true);
    try {
      await switchUser(userId);
    } finally {
      setSwitching(false);
    }
  }

  return { currentUser, clientAccounts, providerAccounts, switching, handleChange };
}
