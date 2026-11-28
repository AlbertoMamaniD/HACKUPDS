import styles from './UserAvatar.module.css';

export interface UserAvatarProps {
  name: string;
  initials?: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function UserAvatar({ name, initials, avatarUrl, size = 'md' }: UserAvatarProps) {
  const fallback = initials ?? name.slice(0, 2).toUpperCase();
  const classes = `${styles.avatar} ${styles[size]}`;

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`Foto de ${name}`}
        className={`${classes} ${styles.image}`}
        loading="lazy"
      />
    );
  }

  return (
    <span className={`${classes} ${styles.fallback}`} aria-hidden="true">
      {fallback}
    </span>
  );
}
