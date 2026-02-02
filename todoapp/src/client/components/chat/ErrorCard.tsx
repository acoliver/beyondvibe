import { FC } from 'react';
import { Button } from '../shared';
import styles from './ErrorCard.module.css';

interface ErrorCardProps {
  title: string;
  message: string;
  details?: string;
  onRetry?: () => void;
  onDismiss: () => void;
}

export const ErrorCard: FC<ErrorCardProps> = ({
  title,
  message,
  details,
  onRetry,
  onDismiss,
}) => {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.icon}>X</span>
        {title}
      </div>
      <div className={styles.body}>
        {message}
        {details && <div className={styles.details}>{details}</div>}
      </div>
      <div className={styles.actions}>
        {onRetry && (
          <Button variant="danger" size="sm" onClick={onRetry} aria-label="Retry">
            Retry
          </Button>
        )}
        <Button size="sm" onClick={onDismiss} aria-label="Dismiss error">
          Dismiss
        </Button>
      </div>
    </div>
  );
};
