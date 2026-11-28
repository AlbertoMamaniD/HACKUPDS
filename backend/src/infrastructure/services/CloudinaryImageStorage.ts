import crypto from 'node:crypto';
import type {
  ImageStoragePort,
  UploadedImageResult,
  UploadImageInput
} from '../../application/ports/ImageStoragePort.js';
import { DomainError } from '../../domain/errors/DomainError.js';

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

/** Uploads user avatars to Cloudinary via signed REST upload without external SDK lock-in. */
export class CloudinaryImageStorage implements ImageStoragePort {
  public readonly providerName = 'cloudinary' as const;

  constructor(private readonly config: CloudinaryConfig) {}

  async uploadImage(input: UploadImageInput): Promise<UploadedImageResult> {
    const timestamp = Math.floor(Date.now() / 1000);
    const transformation = 'c_fill,g_face,h_400,q_auto,w_400';
    const paramsToSign = `folder=${input.folder}&overwrite=true&public_id=${input.publicIdHint}&timestamp=${timestamp}&transformation=${transformation}`;
    const signature = crypto
      .createHash('sha1')
      .update(`${paramsToSign}${this.config.apiSecret}`)
      .digest('hex');

    const body = new FormData();
    body.append('file', input.dataUri);
    body.append('api_key', this.config.apiKey);
    body.append('timestamp', String(timestamp));
    body.append('folder', input.folder);
    body.append('public_id', input.publicIdHint);
    body.append('overwrite', 'true');
    body.append('transformation', transformation);
    body.append('signature', signature);

    const endpoint = `https://api.cloudinary.com/v1_1/${this.config.cloudName}/image/upload`;
    const response = await fetch(endpoint, { method: 'POST', body });
    const json = (await response.json()) as { secure_url?: string; public_id?: string; error?: { message?: string } };
    if (!response.ok || !json.secure_url) {
      throw new DomainError(
        'IMAGE_UPLOAD_FAILED',
        json.error?.message ?? 'No se pudo subir la imagen a Cloudinary.',
        502
      );
    }
    return {
      url: json.secure_url,
      publicId: json.public_id ?? input.publicIdHint,
      provider: 'cloudinary'
    };
  }
}
