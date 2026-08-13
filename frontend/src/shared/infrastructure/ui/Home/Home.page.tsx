import styles from './Home.module.css';

export function HomePage() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Solo Dev</h1>
      <p className={styles.subtitle}>Fullstack template with email-based OTP authentication</p>
    </div>
  );
}
