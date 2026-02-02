import { FC, useEffect, useState } from 'react';
import styles from './ConnectionStatus.module.css';

export const ConnectionStatus: FC = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className={styles.offline} role="alert" aria-live="assertive">
      <span className={styles.indicator} aria-hidden="true" />
      <span>You're offline. Changes will sync when reconnected.</span>
    </div>
  );
};
