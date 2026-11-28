import type { ProviderProfile, User } from '../../domain/entities/User.js';

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  listDemoAccounts(): Promise<User[]>;
  findProviderProfile(userId: string): Promise<ProviderProfile | null>;
  listProviderProfiles(): Promise<ProviderProfile[]>;
}
