import { Modal } from './Modal';
import styles from './Modal.module.css';

interface Props {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  loading?: boolean;
}

export function ConfirmDialog(props: Props) {
  const confirmLabel = props.confirmLabel ?? 'Confirm';
  const cancelLabel = props.cancelLabel ?? 'Cancel';
  const variant = props.variant ?? 'primary';
  const loading = props.loading ?? false;
  const confirmButtonClass = variant === 'danger' ? styles.buttonDanger : styles.buttonPrimary;

  return (
    <Modal isOpen={props.isOpen} onClose={props.onCancel} title={props.title} size="small">
      <p className={styles.message}>{props.message}</p>
      <div className={styles.footer}>
        <button type="button" onClick={props.onCancel} className={styles.buttonSecondary}>
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={props.onConfirm}
          className={`${styles.button} ${confirmButtonClass}`}
          disabled={loading}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
