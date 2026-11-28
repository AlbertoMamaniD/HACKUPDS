export interface UploadImageInput {
  dataUri: string;
  folder: string;
  publicIdHint: string;
}

export interface UploadedImageResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'local-fallback';
}

/** Port for decoupled user/service image uploads (e.g. Cloudinary). */
export interface ImageStoragePort {
  readonly providerName: 'cloudinary' | 'local-fallback';
  uploadImage(input: UploadImageInput): Promise<UploadedImageResult>;
}
