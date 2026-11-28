import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';

/** Handles demo user selection state and switching feedback. */
export function useAccountSwitcher() {
  const { currentUser, accounts, switchUser } = useAuth();
  const [switching, setSwitching] = useState(false);

  async function handleChange(userId: string) {
    setSwitching(true);
    try {
      await switchUser(userId);
    } finally {
      setSwitching(false);
    }
  }

  return { currentUser, accounts, switching, handleChange };
}
