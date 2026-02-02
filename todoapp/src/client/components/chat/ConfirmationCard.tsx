import { FC } from 'react';
import { Button } from '../shared';
import styles from './ConfirmationCard.module.css';

interface ConfirmationCardProps {
  title: string;
  message: string;
  details?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationCard: FC<ConfirmationCardProps> = ({
  title,
  message,
  details,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.icon}>!</span>
        {title}
      </div>
      <div className={styles.body}>
        {message}
        {details && <div className={styles.details}>{details}</div>}
      </div>
      <div className={styles.actions}>
        <Button variant="primary" size="sm" onClick={onConfirm} aria-label="Confirm action">
          Yes, proceed
        </Button>
        <Button size="sm" onClick={onCancel} aria-label="Cancel action">
          Cancel
        </Button>
      </div>
    </div>
  );
};
