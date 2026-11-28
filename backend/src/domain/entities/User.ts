import type { ServiceCategory, ServiceZone } from '../value-objects/ServiceCategory.js';

export type AccountRole = 'CLIENT' | 'PROVIDER';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: AccountRole;
  zone: ServiceZone;
  avatarInitials: string;
  createdAt: string;
}

export interface ProviderProfile {
  userId: string;
  displayName: string;
  headline: string;
  bio: string;
  zone: ServiceZone;
  categories: ServiceCategory[];
  badgeLabel?: string;
  responseTimeMinutes: number;
}
