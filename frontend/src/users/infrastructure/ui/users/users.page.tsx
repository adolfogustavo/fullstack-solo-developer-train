import { Users } from './users';
import { Factory } from '../../../../shared/infrastructure/factory';
import { UsersUseCasesProvider } from '../../context/UsersUseCases.context';

const usersUseCases = {
  listUsers: Factory.createListUsersUseCase(),
  searchUsers: Factory.createSearchUsersUseCase(),
  createUser: Factory.createCreateUserUseCase(),
  changeUserRole: Factory.createChangeUserRoleUseCase(),
  deleteUser: Factory.createDeleteUserUseCase(),
};

export function UsersPage() {
  return (
    <UsersUseCasesProvider value={usersUseCases}>
      <Users />
    </UsersUseCasesProvider>
  );
}
