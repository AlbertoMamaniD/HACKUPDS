import type { DemoUser, ServiceCategory, ServiceZone } from '../domain/types';
import { apiFetch } from './httpClient';

export interface EntryOptions {
  googleEnabled: boolean;
  demoEnabled: boolean;
  ad?: { title: string; url: string };
}

export interface Registration {
  name: string;
  phone: string;
  identity: string;
  photo?: string;
}

export interface Services {
  headline: string;
  bio: string;
  zone: ServiceZone;
  categories: ServiceCategory[];
}

export interface Worker extends Services {
  userId: string;
  name: string;
  initials: string;
  phone: string | null;
  photo: string | null;
  rating: number | null;
  completed: number;
  sponsored: boolean;
  demo: boolean;
}

export type WorkerSort = 'rating' | 'completed';

export const accountApi = {
  options: () => apiFetch<EntryOptions>('/api/v1/auth/options'),
  session: () => apiFetch<DemoUser | null>('/api/v1/auth/session'),
  logout: () => apiFetch<null>('/api/v1/auth/logout', { method: 'POST' }),
  register: (data: Registration) => apiFetch<DemoUser>('/api/v1/auth/profile', {
    method: 'PUT', body: JSON.stringify(data)
  }),
  chooseRole: (role: DemoUser['role']) => apiFetch<DemoUser>('/api/v1/auth/role', {
    method: 'PUT', body: JSON.stringify({ role })
  }),
  directory: (category: ServiceCategory | undefined, sort: WorkerSort) => {
    const params = new URLSearchParams({ sort });
    if (category) params.set('category', category);
    return apiFetch<Worker[]>('/api/v1/directory?' + params);
  },
  saveServices: (data: Services) => apiFetch<null>('/api/v1/workers/me/services', {
    method: 'PUT', body: JSON.stringify(data)
  }),
  demoBoost: () => apiFetch<{ expiresAt: string }>('/api/v1/workers/me/demo-boost', { method: 'POST' })
};
