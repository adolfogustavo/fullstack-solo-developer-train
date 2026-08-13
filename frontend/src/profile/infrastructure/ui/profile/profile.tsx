import { Link } from 'react-router-dom';
import { useProfileForm } from './profile.hook';
import { useProfileQuery } from '../../store/Profile.queries';
import { useProfileMutations } from '../../store/Profile.mutations';
import { Routes } from '../../../../shared/infrastructure/ui/routes';
import styles from './profile.module.css';

interface Props {
  onLogout: () => void;
}

export function Profile(props: Props) {
  const query = useProfileQuery();
  const mutations = useProfileMutations();
  const form = useProfileForm();

  const handleSave = () => {
    mutations.updateProfile.mutate(form.editName, {
      onSuccess: () => form.stopEditing(),
    });
  };

  const handleLogout = () => {
    props.onLogout();
  };

  const isSaving = mutations.updateProfile.isPending;

  if (query.isLoading) {
    return (
      <div className={styles.container}>
        <p className={styles.loading}>Loading profile...</p>
      </div>
    );
  }

  if (query.hasError) {
    return (
      <div className={styles.container}>
        <p className={styles.error}>{query.errorMessage()}</p>
        <Link to={Routes.Login} className={styles.link}>
          Go to Login
        </Link>
      </div>
    );
  }

  return query.user().fold(
    () => null,
    (user) => (
      <div className={styles.container}>
        <h1 className={styles.title}>Profile</h1>
        <div className={styles.card}>
          <div className={styles.field}>
            <span className={styles.label}>Email</span>
            <span className={styles.value}>{user.email}</span>
          </div>
          <div className={styles.field}>
            <span className={styles.label}>Name</span>
            {form.editing ? (
              <input
                type="text"
                value={form.editName}
                onChange={(e) => form.setEditName(e.target.value)}
                className={styles.input}
                disabled={isSaving}
              />
            ) : (
              <span className={styles.value}>{user.name || 'Not set'}</span>
            )}
          </div>
          {mutations.updateProfile.error && <p className={styles.error}>{mutations.updateProfile.error.message}</p>}
          <div className={styles.actions}>
            {form.editing ? (
              <>
                <button type="button" onClick={handleSave} className={styles.buttonPrimary} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => form.cancelEditing(user.name)}
                  className={styles.buttonSecondary}
                  disabled={isSaving}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => form.startEditing(user.name)} className={styles.buttonPrimary}>
                  Edit Name
                </button>
                <button type="button" onClick={handleLogout} className={styles.buttonDanger}>
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
        <Link to={Routes.Home} className={styles.link}>
          Back to Home
        </Link>
      </div>
    )
  );
}
