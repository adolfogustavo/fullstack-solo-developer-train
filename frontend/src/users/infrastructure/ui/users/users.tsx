import { Pencil, Trash2 } from 'lucide-react';
import { Maybe } from '@app/common/src/Maybe';
import { useUsersPanel } from './users.hook';
import { useUsersQuery } from '../../store/Users.queries';
import { useUsersMutations } from '../../store/Users.mutations';
import { UserFormModal } from './UserFormModal';
import { ConfirmDialog } from '../../../../shared/infrastructure/ui/Modal/ConfirmDialog';
import { filterUsers } from '../../../application/filterUsers';
import type { UserDTO } from '../../../application/UserDTO';
import styles from './users.module.css';

export function Users() {
  const panel = useUsersPanel();
  const query = useUsersQuery();
  const mutations = useUsersMutations();

  const filteredUsers = filterUsers(query.users(), {
    searchText: panel.searchText,
    role: panel.roleFilter,
  });

  const handleRoleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    panel.setRoleFilter(value === '' ? Maybe.none() : Maybe.some(value));
  };

  const handleCreateSubmit = async (email: string, name: string) => {
    await mutations.createUser.mutateAsync({ email, name });
    panel.closeCreateModal();
  };

  const handleEditSubmit = async (_email: string, _name: string, role: string) => {
    if (panel.editingUser.isSome()) {
      await mutations.changeUserRole.mutateAsync({ userId: panel.editingUser.getOrThrow().id, role });
      panel.closeEditModal();
    }
  };

  const handleDeleteConfirm = async () => {
    if (panel.deletingUser.isSome()) {
      await mutations.deleteUser.mutateAsync(panel.deletingUser.getOrThrow().id);
      panel.closeDeleteDialog();
    }
  };

  const isMutating =
    mutations.createUser.isPending || mutations.changeUserRole.isPending || mutations.deleteUser.isPending;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerInfo}>
          <h1 className={styles.title}>User Management</h1>
          <p className={styles.subtitle}>Create, edit and manage user accounts</p>
        </div>
        <button type="button" onClick={panel.openCreateModal} className={styles.buttonPrimary}>
          + New User
        </button>
      </header>

      <div className={styles.filterBar}>
        <input
          type="text"
          placeholder="Search by email or name..."
          value={panel.searchText}
          onChange={(e) => panel.setSearchText(e.target.value)}
          className={styles.searchInput}
        />
        <select
          className={styles.filterSelect}
          value={panel.roleFilter.isSome() ? panel.roleFilter.getOrThrow() : ''}
          onChange={handleRoleFilterChange}
        >
          <option value="">All roles</option>
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.cardTitle}>All Users ({filteredUsers.length})</span>
        </div>

        {query.hasError && <p className={styles.error}>{query.errorMessage()}</p>}

        <UserList
          loading={query.isLoading}
          users={query.users()}
          filteredUsers={filteredUsers}
          onEdit={panel.openEditModal}
          onDelete={panel.openDeleteDialog}
        />
      </div>

      {panel.isCreateModalOpen && (
        <UserFormModal isOpen onClose={panel.closeCreateModal} onSubmit={handleCreateSubmit} loading={isMutating} />
      )}
      {panel.isEditModalOpen && (
        <UserFormModal
          isOpen
          onClose={panel.closeEditModal}
          onSubmit={handleEditSubmit}
          user={panel.editingUser.getOrThrow()}
          loading={isMutating}
        />
      )}
      {panel.isDeleteDialogOpen && (
        <ConfirmDialog
          isOpen
          onCancel={panel.closeDeleteDialog}
          onConfirm={handleDeleteConfirm}
          title="Delete User"
          message={`Are you sure you want to delete ${panel.deletingUser.getOrThrow().email}?`}
          confirmLabel="Delete"
          variant="danger"
          loading={isMutating}
        />
      )}
    </div>
  );
}

interface UserListProps {
  loading: boolean;
  users: UserDTO[];
  filteredUsers: UserDTO[];
  onEdit: (user: UserDTO) => void;
  onDelete: (user: UserDTO) => void;
}

function UserList(props: UserListProps) {
  if (props.loading && props.users.length === 0) {
    return <p className={styles.loading}>Loading users...</p>;
  }
  if (props.filteredUsers.length === 0) {
    return <p className={styles.empty}>No users found</p>;
  }
  return (
    <div className={styles.userList}>
      <div className={styles.userListHeader}>
        <span className={styles.columnUser}>User</span>
        <span className={styles.columnRole}>Role</span>
        <span className={styles.columnActions}>Actions</span>
      </div>
      {props.filteredUsers.map((user) => (
        <UserCard key={user.id} user={user} onEdit={props.onEdit} onDelete={props.onDelete} />
      ))}
    </div>
  );
}

interface UserCardProps {
  user: UserDTO;
  onEdit: (user: UserDTO) => void;
  onDelete: (user: UserDTO) => void;
}

function UserCard(props: UserCardProps) {
  const badgeClass = props.user.isAdmin ? styles.badgeAdmin : styles.badgeMember;

  return (
    <div className={styles.userCard}>
      <span className={styles.userInfo}>
        <span className={styles.userEmail}>{props.user.email}</span>
        <span className={styles.userSeparator}>|</span>
        <span className={styles.userName}>{props.user.name || '-'}</span>
      </span>
      <span className={styles.roleColumn}>
        <span className={badgeClass}>{props.user.role}</span>
      </span>
      <div className={styles.actions}>
        <button type="button" onClick={() => props.onEdit(props.user)} className={styles.buttonIcon} title="Edit">
          <Pencil size={16} />
        </button>
        <button
          type="button"
          onClick={() => props.onDelete(props.user)}
          className={styles.buttonIconDanger}
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
}
