import { FC } from 'react';
import styles from './LoadingSpinner.module.css';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export const LoadingSpinner: FC<LoadingSpinnerProps> = ({
  size = 'md',
  text,
}) => {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      <div
        className={`${styles.spinner} ${styles[size]}`}
        aria-label="Loading"
      />
      {text && <span className={styles.text}>{text}</span>}
    </div>
  );
};
