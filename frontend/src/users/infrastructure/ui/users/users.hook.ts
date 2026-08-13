import { useState } from 'react';
import { Maybe } from '@app/common/src/Maybe';
import type { UserDTO } from '../../../application/UserDTO';

interface AdminPanelState {
  isCreateModalOpen: boolean;
  editingUser: Maybe<UserDTO>;
  deletingUser: Maybe<UserDTO>;
  searchText: string;
  roleFilter: Maybe<string>;
}

const initialState: AdminPanelState = {
  isCreateModalOpen: false,
  editingUser: Maybe.none(),
  deletingUser: Maybe.none(),
  searchText: '',
  roleFilter: Maybe.none(),
};

export function useUsersPanel() {
  const [state, setState] = useState<AdminPanelState>(initialState);

  const openCreateModal = () => setState((s) => ({ ...s, isCreateModalOpen: true }));
  const closeCreateModal = () => setState((s) => ({ ...s, isCreateModalOpen: false }));

  const openEditModal = (user: UserDTO) => setState((s) => ({ ...s, editingUser: Maybe.some(user) }));
  const closeEditModal = () => setState((s) => ({ ...s, editingUser: Maybe.none() }));

  const openDeleteDialog = (user: UserDTO) => setState((s) => ({ ...s, deletingUser: Maybe.some(user) }));
  const closeDeleteDialog = () => setState((s) => ({ ...s, deletingUser: Maybe.none() }));

  const setSearchText = (searchText: string) => setState((s) => ({ ...s, searchText }));
  const setRoleFilter = (role: Maybe<string>) => setState((s) => ({ ...s, roleFilter: role }));

  return {
    isCreateModalOpen: state.isCreateModalOpen,
    isEditModalOpen: state.editingUser.isSome(),
    isDeleteDialogOpen: state.deletingUser.isSome(),
    editingUser: state.editingUser,
    deletingUser: state.deletingUser,
    searchText: state.searchText,
    roleFilter: state.roleFilter,
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,
    openDeleteDialog,
    closeDeleteDialog,
    setSearchText,
    setRoleFilter,
  };
}
