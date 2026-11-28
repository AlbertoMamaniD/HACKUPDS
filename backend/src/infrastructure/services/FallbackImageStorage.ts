import type {
  ImageStoragePort,
  UploadedImageResult,
  UploadImageInput
} from '../../application/ports/ImageStoragePort.js';

/** Local fallback adapter used when Cloudinary credentials are not configured yet. */
export class FallbackImageStorage implements ImageStoragePort {
  public readonly providerName = 'local-fallback' as const;

  async uploadImage(input: UploadImageInput): Promise<UploadedImageResult> {
    return {
      url: input.dataUri,
      publicId: `${input.folder}/${input.publicIdHint}`,
      provider: 'local-fallback'
    };
  }
}
