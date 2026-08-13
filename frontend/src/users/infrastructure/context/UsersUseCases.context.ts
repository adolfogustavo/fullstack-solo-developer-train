import { createContext, useContext } from 'react';
import type { ListUsersUseCase } from '../../application/ListUsersUseCase';
import type { SearchUsersUseCase } from '../../application/SearchUsersUseCase';
import type { CreateUserUseCase } from '../../application/CreateUserUseCase';
import type { ChangeUserRoleUseCase } from '../../application/ChangeUserRoleUseCase';
import type { DeleteUserUseCase } from '../../application/DeleteUserUseCase';

export interface UsersUseCases {
  listUsers: ListUsersUseCase;
  searchUsers: SearchUsersUseCase;
  createUser: CreateUserUseCase;
  changeUserRole: ChangeUserRoleUseCase;
  deleteUser: DeleteUserUseCase;
}

const UsersUseCasesContext = createContext<UsersUseCases | null>(null);

export const UsersUseCasesProvider = UsersUseCasesContext.Provider;

export function useUsersUseCases(): UsersUseCases {
  const ctx = useContext(UsersUseCasesContext);
  if (!ctx) throw new Error('Missing UsersUseCasesProvider');
  return ctx;
}
