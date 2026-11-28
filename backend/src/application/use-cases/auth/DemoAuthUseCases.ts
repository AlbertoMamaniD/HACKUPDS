import type { UserRepository } from '../../ports/UserRepository.js';
import type { User } from '../../../domain/entities/User.js';
import { NotFoundError } from '../../../domain/errors/DomainError.js';

export type PublicUserDto = Omit<User, 'passwordHash'>;

function toPublicUser(user: User): PublicUserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    zone: user.zone,
    avatarInitials: user.avatarInitials,
    createdAt: user.createdAt
  };
}

/** Lists and switches Tarija demo accounts for rapid client/provider walkthroughs. */
export class DemoAuthUseCases {
  constructor(private readonly users: UserRepository) {}

  async listAccounts(): Promise<PublicUserDto[]> {
    const accounts = await this.users.listDemoAccounts();
    return accounts.map(toPublicUser);
  }

  async switchAccount(userId: string): Promise<PublicUserDto> {
    const user = (await this.users.listDemoAccounts()).find((account) => account.id === userId);
    if (!user) throw new NotFoundError('Cuenta demo no encontrada.');
    return toPublicUser(user);
  }
}
