import type { DatabaseSync } from 'node:sqlite';
import type { UserRepository } from '../../application/ports/UserRepository.js';
import type { AccountRole, ProviderProfile, User } from '../../domain/entities/User.js';
import type { ServiceCategory, ServiceZone } from '../../domain/value-objects/ServiceCategory.js';

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: string;
  zone: string;
  avatar_initials: string;
  avatar_url: string | null;
  created_at: string;
}

interface ProfileRow {
  user_id: string;
  display_name: string;
  headline: string;
  bio: string;
  zone: string;
  categories_json: string;
  badge_label: string | null;
  response_time_minutes: number;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role as AccountRole,
    zone: row.zone as ServiceZone,
    avatarInitials: row.avatar_initials,
    avatarUrl: row.avatar_url ?? undefined,
    createdAt: row.created_at
  };
}

function mapProfile(row: ProfileRow): ProviderProfile {
  return {
    userId: row.user_id,
    displayName: row.display_name,
    headline: row.headline,
    bio: row.bio,
    zone: row.zone as ServiceZone,
    categories: JSON.parse(row.categories_json) as ServiceCategory[],
    badgeLabel: row.badge_label ?? undefined,
    responseTimeMinutes: row.response_time_minutes
  };
}

/** SQLite implementation of UserRepository. */
export class SqliteUserRepository implements UserRepository {
  constructor(private readonly db: DatabaseSync) {}

  async findById(id: string): Promise<User | null> {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as unknown as UserRow | undefined;
    return row ? mapUser(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as unknown as UserRow | undefined;
    return row ? mapUser(row) : null;
  }

  async listDemoAccounts(): Promise<User[]> {
    const rows = this.db.prepare('SELECT * FROM users ORDER BY role ASC, name ASC').all() as unknown as UserRow[];
    return rows.map(mapUser);
  }

  async updateAvatar(userId: string, avatarUrl: string): Promise<User> {
    this.db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').run(avatarUrl, userId);
    const updated = await this.findById(userId);
    if (!updated) throw new Error('User not found after avatar update');
    return updated;
  }

  async findProviderProfile(userId: string): Promise<ProviderProfile | null> {
    const row = this.db.prepare('SELECT * FROM provider_profiles WHERE user_id = ?').get(userId) as unknown as ProfileRow | undefined;
    return row ? mapProfile(row) : null;
  }

  async listProviderProfiles(): Promise<ProviderProfile[]> {
    const rows = this.db.prepare('SELECT * FROM provider_profiles ORDER BY display_name ASC').all() as unknown as ProfileRow[];
    return rows.map(mapProfile);
  }
}
