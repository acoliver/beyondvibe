import { FC, useEffect, useState } from 'react';
import styles from './VisuallyHidden.module.css';

interface LiveRegionProps {
  message: string;
  politeness?: 'polite' | 'assertive';
}

export const LiveRegion: FC<LiveRegionProps> = ({
  message,
  politeness = 'polite',
}) => {
  const [announced, setAnnounced] = useState('');

  useEffect(() => {
    if (message) {
      // Clear and re-set to ensure announcement
      setAnnounced('');
      const timer = setTimeout(() => setAnnounced(message), 100);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <div
      role="status"
      aria-live={politeness}
      aria-atomic="true"
      className={styles.hidden}
    >
      {announced}
    </div>
  );
};
