import { createContext } from 'react';
import type { DemoUser } from '@/core/domain/types';
import type { EntryOptions, Registration } from '@/core/infrastructure/accountApi';

export interface AuthContextValue extends EntryOptions {
  currentUser: DemoUser | null;
  accounts: DemoUser[];
  isLoading: boolean;
  error: string | null;
  switchUser: (userId: string, ready?: Promise<void>) => Promise<void>;
  register: (data: Registration) => Promise<void>;
  chooseRole: (role: DemoUser['role']) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
