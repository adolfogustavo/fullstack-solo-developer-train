import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination(props: PaginationProps) {
  if (props.totalPages <= 1) {
    return null;
  }

  return (
    <div className={styles.container}>
      <button
        type="button"
        className={styles.button}
        disabled={props.page <= 1}
        onClick={() => props.onPageChange(props.page - 1)}
        aria-label="Previous page"
      >
        Previous
      </button>
      <span className={styles.pageInfo}>
        Page {props.page} of {props.totalPages}
      </span>
      <button
        type="button"
        className={styles.button}
        disabled={props.page >= props.totalPages}
        onClick={() => props.onPageChange(props.page + 1)}
        aria-label="Next page"
      >
        Next
      </button>
    </div>
  );
}
