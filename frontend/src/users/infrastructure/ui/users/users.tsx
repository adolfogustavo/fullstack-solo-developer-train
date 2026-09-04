import { useEffect } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pencil, Trash2 } from 'lucide-react';
import { Maybe } from '@app/common/src/Maybe';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import { UserOrderField } from '@app/common/src/criteria/UserOrderField';
import { useUsersPanel } from './users.hook';
import { useUsersQuery } from '../../store/Users.queries';
import { useUsersMutations } from '../../store/Users.mutations';
import { UserFormModal } from './UserFormModal';
import { ConfirmDialog } from '../../../../shared/infrastructure/ui/Modal/ConfirmDialog';
import { buildUsersCriteria } from '../../../application/buildUsersCriteria';
import type { UserDTO } from '../../../application/UserDTO';
import styles from './users.module.css';

const searchDebounceMs = 300;

export function Users() {
  const panel = useUsersPanel();

  useEffect(() => {
    const timeoutId = setTimeout(() => panel.commitSearchText(panel.searchText), searchDebounceMs);
    return () => clearTimeout(timeoutId);
  }, [panel.searchText]);

  const criteria = buildUsersCriteria({
    searchText: panel.debouncedSearchText,
    roleFilter: panel.roleFilter,
    page: panel.page,
    orderBy: panel.orderBy,
    orderType: panel.orderType,
  });
  const query = useUsersQuery(criteria);
  const mutations = useUsersMutations();
  const pagination = query.pagination();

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
          <span className={styles.cardTitle}>All Users ({pagination.total})</span>
        </div>

        {query.hasError && <p className={styles.error}>{query.errorMessage()}</p>}

        <UserList
          loading={query.isLoading}
          users={query.users()}
          orderBy={panel.orderBy}
          orderType={panel.orderType}
          onSort={panel.toggleSort}
          onEdit={panel.openEditModal}
          onDelete={panel.openDeleteDialog}
        />

        <Pagination pagination={pagination} onPrevious={panel.previousPage} onNext={panel.nextPage} />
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
  orderBy: Maybe<string>;
  orderType: 'ASC' | 'DESC' | 'NONE';
  onSort: (field: string) => void;
  onEdit: (user: UserDTO) => void;
  onDelete: (user: UserDTO) => void;
}

function UserList(props: UserListProps) {
  if (props.loading && props.users.length === 0) {
    return <p className={styles.loading}>Loading users...</p>;
  }
  if (props.users.length === 0) {
    return <p className={styles.empty}>No users found</p>;
  }
  return (
    <div className={styles.userList}>
      <div className={styles.userListHeader}>
        <SortableColumnHeader
          className={styles.columnUser}
          field={UserOrderField.Name}
          label="User"
          orderBy={props.orderBy}
          orderType={props.orderType}
          onSort={props.onSort}
        />
        <SortableColumnHeader
          className={styles.columnRole}
          field={UserOrderField.Role}
          label="Role"
          orderBy={props.orderBy}
          orderType={props.orderType}
          onSort={props.onSort}
        />
        <span className={styles.columnActions}>Actions</span>
      </div>
      {props.users.map((user) => (
        <UserCard key={user.id} user={user} onEdit={props.onEdit} onDelete={props.onDelete} />
      ))}
    </div>
  );
}

interface SortableColumnHeaderProps {
  className: string;
  field: string;
  label: string;
  orderBy: Maybe<string>;
  orderType: 'ASC' | 'DESC' | 'NONE';
  onSort: (field: string) => void;
}

function SortableColumnHeader(props: SortableColumnHeaderProps) {
  const isActive = props.orderBy.isSome() && props.orderBy.getOrThrow() === props.field;

  return (
    <button
      type="button"
      onClick={() => props.onSort(props.field)}
      className={`${props.className} ${styles.sortableColumn}`}
      aria-label={`Sort by ${props.field}`}
    >
      {props.label}
      {isActive && (props.orderType === 'DESC' ? <ChevronDown size={12} /> : <ChevronUp size={12} />)}
    </button>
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

interface PaginationProps {
  pagination: PaginatedResult<UserDTO>['pagination'];
  onPrevious: () => void;
  onNext: () => void;
}

function Pagination(props: PaginationProps) {
  if (props.pagination.totalPages <= 1) {
    return null;
  }
  return (
    <div className={styles.pagination}>
      <button
        type="button"
        onClick={props.onPrevious}
        disabled={props.pagination.page <= 1}
        className={styles.buttonIcon}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>
      <span className={styles.paginationLabel}>
        Page {props.pagination.page} of {props.pagination.totalPages}
      </span>
      <button
        type="button"
        onClick={props.onNext}
        disabled={props.pagination.page >= props.pagination.totalPages}
        className={styles.buttonIcon}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
