import { useState } from 'react';
import { Maybe } from '@app/common/src/Maybe';
import type { OrderType } from '@app/common/src/criteria/Order';
import type { UserDTO } from '../../../application/UserDTO';

interface AdminPanelState {
  isCreateModalOpen: boolean;
  editingUser: Maybe<UserDTO>;
  deletingUser: Maybe<UserDTO>;
  searchText: string;
  debouncedSearchText: string;
  roleFilter: Maybe<string>;
  page: number;
  orderBy: Maybe<string>;
  orderType: OrderType;
}

const initialState: AdminPanelState = {
  isCreateModalOpen: false,
  editingUser: Maybe.none(),
  deletingUser: Maybe.none(),
  searchText: '',
  debouncedSearchText: '',
  roleFilter: Maybe.none(),
  page: 1,
  orderBy: Maybe.none(),
  orderType: 'NONE',
};

export function useUsersPanel() {
  const [state, setState] = useState<AdminPanelState>(initialState);

  const openCreateModal = () => setState((s) => ({ ...s, isCreateModalOpen: true }));
  const closeCreateModal = () => setState((s) => ({ ...s, isCreateModalOpen: false }));

  const openEditModal = (user: UserDTO) => setState((s) => ({ ...s, editingUser: Maybe.some(user) }));
  const closeEditModal = () => setState((s) => ({ ...s, editingUser: Maybe.none() }));

  const openDeleteDialog = (user: UserDTO) => setState((s) => ({ ...s, deletingUser: Maybe.some(user) }));
  const closeDeleteDialog = () => setState((s) => ({ ...s, deletingUser: Maybe.none() }));

  const setSearchText = (searchText: string) => setState((s) => ({ ...s, searchText, page: 1 }));
  const commitSearchText = (searchText: string) => setState((s) => ({ ...s, debouncedSearchText: searchText }));
  const setRoleFilter = (role: Maybe<string>) => setState((s) => ({ ...s, roleFilter: role, page: 1 }));

  const setPage = (page: number) => setState((s) => ({ ...s, page }));
  const nextPage = () => setState((s) => ({ ...s, page: s.page + 1 }));
  const previousPage = () => setState((s) => ({ ...s, page: Math.max(1, s.page - 1) }));

  const toggleSort = (field: string) =>
    setState((s) => {
      const isSameField = s.orderBy.isSome() && s.orderBy.getOrThrow() === field;
      const orderType: OrderType = isSameField && s.orderType === 'ASC' ? 'DESC' : 'ASC';
      return { ...s, orderBy: Maybe.some(field), orderType, page: 1 };
    });

  return {
    isCreateModalOpen: state.isCreateModalOpen,
    isEditModalOpen: state.editingUser.isSome(),
    isDeleteDialogOpen: state.deletingUser.isSome(),
    editingUser: state.editingUser,
    deletingUser: state.deletingUser,
    searchText: state.searchText,
    debouncedSearchText: state.debouncedSearchText,
    roleFilter: state.roleFilter,
    page: state.page,
    orderBy: state.orderBy,
    orderType: state.orderType,
    openCreateModal,
    closeCreateModal,
    openEditModal,
    closeEditModal,
    openDeleteDialog,
    closeDeleteDialog,
    setSearchText,
    commitSearchText,
    setRoleFilter,
    setPage,
    nextPage,
    previousPage,
    toggleSort,
  };
}
