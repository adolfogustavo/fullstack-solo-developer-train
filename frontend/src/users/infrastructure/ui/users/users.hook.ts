import { useState } from 'react';
import { Maybe } from '@app/common/src/Maybe';
import { UserCriteria } from '../../../domain/UserCriteria';
import type { UserDTO } from '../../../application/UserDTO';

interface AdminPanelState {
  isCreateModalOpen: boolean;
  editingUser: Maybe<UserDTO>;
  deletingUser: Maybe<UserDTO>;
  criteria: UserCriteria;
}

const initialState: AdminPanelState = {
  isCreateModalOpen: false,
  editingUser: Maybe.none(),
  deletingUser: Maybe.none(),
  criteria: UserCriteria.defaults(),
};

export function useUsersPanel() {
  const [state, setState] = useState<AdminPanelState>(initialState);

  const openCreateModal = () => setState((s) => ({ ...s, isCreateModalOpen: true }));
  const closeCreateModal = () => setState((s) => ({ ...s, isCreateModalOpen: false }));

  const openEditModal = (user: UserDTO) => setState((s) => ({ ...s, editingUser: Maybe.some(user) }));
  const closeEditModal = () => setState((s) => ({ ...s, editingUser: Maybe.none() }));

  const openDeleteDialog = (user: UserDTO) => setState((s) => ({ ...s, deletingUser: Maybe.some(user) }));
  const closeDeleteDialog = () => setState((s) => ({ ...s, deletingUser: Maybe.none() }));

  const setSearchText = (searchText: string) =>
    setState((s) => ({ ...s, criteria: s.criteria.withSearch(searchText) }));

  const setRoleFilter = (role: Maybe<string>) =>
    setState((s) => ({
      ...s,
      criteria: role.isSome()
        ? s.criteria.withRole(role.getOrThrow())
        : UserCriteria.create({
            search: s.criteria.getSearch(),
            page: 1,
            limit: s.criteria.getLimit(),
            orderDirection: 'desc',
          }),
    }));

  const setPage = (page: number) => setState((s) => ({ ...s, criteria: s.criteria.withPage(page) }));

  return {
    isCreateModalOpen: state.isCreateModalOpen,
    isEditModalOpen: state.editingUser.isSome(),
    isDeleteDialogOpen: state.deletingUser.isSome(),
    editingUser: state.editingUser,
    deletingUser: state.deletingUser,
    criteria: state.criteria,
    searchText: state.criteria.getSearch() ?? '',
    roleFilter: state.criteria.getRole() ? Maybe.some(state.criteria.getRole()!) : Maybe.none<string>(),
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,
    openDeleteDialog,
    closeDeleteDialog,
    setSearchText,
    setRoleFilter,
    setPage,
  };
}
