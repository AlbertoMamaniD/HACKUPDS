import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import { Button } from '../Button';
import styles from './StateFeedback.module.css';

export interface StateFeedbackProps {
  kind: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function StateFeedback({
  kind,
  title,
  description,
  onRetry,
  retryLabel = 'Reintentar'
}: StateFeedbackProps) {
  return (
    <div className={styles.box} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'loading' && <Loader2 className={styles.spinner} size={28} aria-hidden="true" />}
      {kind === 'empty' && <Inbox className={styles.icon} size={28} aria-hidden="true" />}
      {kind === 'error' && <AlertCircle className={styles.errorIcon} size={28} aria-hidden="true" />}
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
