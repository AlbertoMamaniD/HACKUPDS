import { createContext } from 'react';
import type { DemoUser } from '@/core/domain/types';

export interface AuthContextValue {
  currentUser: DemoUser | null;
  accounts: DemoUser[];
  isLoading: boolean;
  switchUser: (userId: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
