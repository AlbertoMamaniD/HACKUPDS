import type { ImageStoragePort } from '../../ports/ImageStoragePort.js';
import type { UserRepository } from '../../ports/UserRepository.js';
import { NotFoundError, ValidationError } from '../../../domain/errors/DomainError.js';
import { toPublicUser, type PublicUserDto } from './DemoAuthUseCases.js';

const DATA_URI_PATTERN = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_DATA_URI_LENGTH = 2_800_000;

export interface UpdateAvatarResult {
  user: PublicUserDto;
  storageProvider: 'cloudinary' | 'local-fallback';
}

/** Validates, uploads via ImageStoragePort, and persists a user's profile avatar URL. */
export class UpdateUserAvatar {
  constructor(
    private readonly users: UserRepository,
    private readonly imageStorage: ImageStoragePort
  ) {}

  async execute(userId: string, dataUri: string): Promise<UpdateAvatarResult> {
    const trimmed = dataUri.trim();
    if (!DATA_URI_PATTERN.test(trimmed)) {
      throw new ValidationError('Formato de imagen no válido. Usa JPG, PNG o WebP.');
    }
    if (trimmed.length > MAX_DATA_URI_LENGTH) {
      throw new ValidationError('La imagen supera el tamaño máximo permitido (2 MB).');
    }
    const existing = await this.users.findById(userId);
    if (!existing) throw new NotFoundError('Usuario no encontrado.');

    const uploaded = await this.imageStorage.uploadImage({
      dataUri: trimmed,
      folder: 'primera-chamba/avatars',
      publicIdHint: `user-${userId}`
    });
    const updated = await this.users.updateAvatar(userId, uploaded.url);
    return {
      user: toPublicUser(updated),
      storageProvider: uploaded.provider
    };
  }
}
