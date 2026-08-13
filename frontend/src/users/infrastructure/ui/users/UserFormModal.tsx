import { useState } from 'react';
import { Modal } from '../../../../shared/infrastructure/ui/Modal/Modal';
import type { UserDTO } from '../../../application/UserDTO';
import styles from '../../../../shared/infrastructure/ui/Modal/Modal.module.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (email: string, name: string, role: string) => Promise<void>;
  user?: UserDTO;
  loading?: boolean;
}

interface FormState {
  email: string;
  name: string;
  role: string;
}

function initialState(user?: UserDTO): FormState {
  return {
    email: user?.email ?? '',
    name: user?.name ?? '',
    role: user?.role ?? 'member',
  };
}

export function UserFormModal(props: Props) {
  const [form, setForm] = useState<FormState>(() => initialState(props.user));
  const isEditing = Boolean(props.user);
  const loading = props.loading ?? false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await props.onSubmit(form.email, form.name, form.role);
  };

  const modalTitle = isEditing ? 'Edit User' : 'Create User';
  const submitLabel = isEditing ? 'Save Changes' : 'Create User';

  return (
    <Modal isOpen={props.isOpen} onClose={props.onClose} title={modalTitle}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label htmlFor="user-email" className={styles.label}>
            Email
          </label>
          <input
            id="user-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
            className={styles.input}
            placeholder="user@example.com"
            required
            disabled={isEditing}
          />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="user-name" className={styles.label}>
            Name
          </label>
          <input
            id="user-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            className={styles.input}
            placeholder="John Doe"
            autoFocus
          />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="user-role" className={styles.label}>
            Role
          </label>
          <select
            id="user-role"
            value={form.role}
            onChange={(e) => setForm((s) => ({ ...s, role: e.target.value }))}
            className={styles.input}
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className={styles.footer}>
          <button type="button" onClick={props.onClose} className={styles.buttonSecondary}>
            Cancel
          </button>
          <button type="submit" className={styles.buttonPrimary} disabled={loading}>
            {loading ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
