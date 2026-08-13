import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './Modal.module.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'small' | 'medium' | 'large';
}

export function Modal(props: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const size = props.size ?? 'medium';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (props.isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [props.isOpen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === dialogRef.current) {
      props.onClose();
    }
  };

  const handleCancel = (e: React.SyntheticEvent) => {
    e.preventDefault();
    props.onClose();
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`${styles.modal} ${styles[size]}`}
      onClick={handleBackdropClick}
      onCancel={handleCancel}
    >
      <div className={styles.content}>
        <header className={styles.header}>
          <h2 className={styles.title}>{props.title}</h2>
          <button type="button" onClick={props.onClose} className={styles.closeButton} aria-label="Close">
            <X size={20} />
          </button>
        </header>
        <div className={styles.body}>{props.children}</div>
      </div>
    </dialog>,
    document.body
  );
}
