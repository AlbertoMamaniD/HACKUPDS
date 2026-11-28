import { Camera } from 'lucide-react';
import { UserAvatar } from '@/shared/components/ui/UserAvatar';
import { useAvatarUploader } from './useAvatarUploader';
import styles from './AvatarUploader.module.css';

export function AvatarUploader() {
  const { currentUser, isUploading, statusMessage, error, handleFileChange } = useAvatarUploader();
  if (!currentUser) return null;

  return (
    <div className={styles.box}>
      <UserAvatar
        name={currentUser.name}
        initials={currentUser.avatarInitials}
        avatarUrl={currentUser.avatarUrl}
        size="md"
      />
      <div className={styles.info}>
        <label htmlFor="avatar-file-input" className={styles.uploadBtn}>
          <Camera size={16} aria-hidden="true" />
          <span>{isUploading ? 'Subiendo foto...' : currentUser.avatarUrl ? 'Cambiar foto' : 'Subir foto de perfil'}</span>
        </label>
        <input
          id="avatar-file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className={styles.hiddenInput}
          disabled={isUploading}
          onChange={(e) => void handleFileChange(e)}
        />
        <span className={styles.hint}>
          {error ? (
            <strong className={styles.error} role="alert">{error}</strong>
          ) : statusMessage ? (
            <strong className={styles.ok}>{statusMessage}</strong>
          ) : (
            'Una foto real genera más confianza al cotizar.'
          )}
        </span>
      </div>
    </div>
  );
}
