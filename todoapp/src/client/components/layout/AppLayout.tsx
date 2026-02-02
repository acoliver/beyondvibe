import { FC, ReactNode } from 'react';
import styles from './AppLayout.module.css';

interface AppLayoutProps {
  header: ReactNode;
  leftPanel: ReactNode;
  rightPanel: ReactNode;
}

export const AppLayout: FC<AppLayoutProps> = ({
  header,
  leftPanel,
  rightPanel,
}) => {
  return (
    <div className={styles.app}>
      <header className={styles.header}>{header}</header>
      <main className={styles.main}>
        <section className={styles.leftPanel}>{leftPanel}</section>
        <section className={styles.rightPanel}>{rightPanel}</section>
      </main>
    </div>
  );
};
