import { Link, type LinkProps } from 'react-router-dom';
import styles from './Button.module.css';

export function ButtonLink({ className, ...props }: LinkProps) {
  return <Link {...props} className={[`${styles.button} ${styles.secondary}`, className].filter(Boolean).join(' ')}
    data-motion-press />;
}
