import { useHealthQuery } from '../../store/Health.queries';
import styles from './health.module.css';

export function Health() {
  const query = useHealthQuery();

  if (query.isLoading) {
    return <div className={styles.loading}>Checking health...</div>;
  }

  if (query.hasError) {
    return <div className={styles.error}>Error: {query.errorMessage()}</div>;
  }

  return query.health().fold(
    () => <div className={styles.empty}>No health data</div>,
    (health) => (
      <div className={styles.container}>
        <span className={health.isHealthy ? styles.healthy : styles.unhealthy}>{health.status}</span>
      </div>
    )
  );
}
