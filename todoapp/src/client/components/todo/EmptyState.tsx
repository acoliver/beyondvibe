import { FC } from 'react';
import styles from './EmptyState.module.css';

export const EmptyState: FC = () => {
  return (
    <div className={styles.empty}>
      <div className={styles.icon}></div>
      <div className={styles.title}>No tasks yet</div>
      <div className={styles.subtitle}>
        Chat with me about what you're planning, and I'll help you create a list of tasks to get it done.
      </div>
    </div>
  );
};
