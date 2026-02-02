import { FC, ReactNode } from 'react';
import styles from './VisuallyHidden.module.css';

interface VisuallyHiddenProps {
  children: ReactNode;
}

export const VisuallyHidden: FC<VisuallyHiddenProps> = ({ children }) => {
  return <span className={styles.hidden}>{children}</span>;
};
