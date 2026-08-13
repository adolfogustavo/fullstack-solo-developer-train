import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import styles from './Layout.module.css';

interface Props {
  children: ReactNode;
}

export function Layout({ children }: Props) {
  return (
    <div className={styles.layout}>
      <Navbar />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
