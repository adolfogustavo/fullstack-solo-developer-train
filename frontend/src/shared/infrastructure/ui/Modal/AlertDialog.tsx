import { Modal } from './Modal';
import styles from './Modal.module.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttonLabel?: string;
}

export function AlertDialog(props: Props) {
  const buttonLabel = props.buttonLabel ?? 'OK';

  return (
    <Modal isOpen={props.isOpen} onClose={props.onClose} title={props.title} size="small">
      <p className={styles.message}>{props.message}</p>
      <div className={styles.footer}>
        <button type="button" onClick={props.onClose} className={styles.buttonPrimary}>
          {buttonLabel}
        </button>
      </div>
    </Modal>
  );
}
