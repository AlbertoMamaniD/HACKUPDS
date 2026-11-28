import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type ChangeEvent } from 'react';
import { marketplaceApi } from '@/core/infrastructure/marketplaceApi';
import { useAuth } from '@/features/auth/hooks/useAuth';

function readFileAsDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.readAsDataURL(file);
  });
}

async function compressAvatarIfSupported(file: File): Promise<string> {
  const rawUri = await readFileAsDataUri(file);
  if (typeof Image === 'undefined') return rawUri;
  const probeCanvas = document.createElement('canvas');
  if (!probeCanvas.getContext?.('2d')) return rawUri;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(rawUri);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => resolve(rawUri);
    img.src = rawUri;
  });
}

/** Handles client-side image validation/resizing and uploads user avatar via API. */
export function useAvatarUploader() {
  const { currentUser, updateCurrentUser } = useAuth();
  const client = useQueryClient();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (dataUri: string) => marketplaceApi.updateMyAvatar(dataUri),
    onSuccess: ({ user, storageProvider }) => {
      updateCurrentUser(user);
      void client.invalidateQueries({ queryKey: ['provider', user.id] });
      void client.invalidateQueries({ queryKey: ['request'] });
      setStatusMessage(
        storageProvider === 'cloudinary'
          ? 'Foto guardada en Cloudinary.'
          : 'Foto actualizada (modo local listo para Cloudinary).'
      );
    }
  });

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setLocalError(null);
    setStatusMessage(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setLocalError('Selecciona una imagen JPG, PNG o WebP.');
      return;
    }
    const dataUri = await compressAvatarIfSupported(file);
    await mutation.mutateAsync(dataUri);
  }

  return {
    currentUser,
    isUploading: mutation.isPending,
    statusMessage,
    error: localError ?? (mutation.error instanceof Error ? mutation.error.message : null),
    handleFileChange
  };
}
