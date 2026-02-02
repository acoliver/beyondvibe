import { FC } from 'react';
import styles from './ActionMessage.module.css';

interface ActionMessageProps {
  action: string;
  details?: string;
}

export const ActionMessage: FC<ActionMessageProps> = ({ action, details }) => {
  return (
    <div className={styles.action}>
      <span className={styles.checkmark}>[OK]</span>
      <span>{action}</span>
      {details && <span className={styles.details}>{details}</span>}
    </div>
  );
};
