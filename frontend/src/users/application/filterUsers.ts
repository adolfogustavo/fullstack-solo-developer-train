import { Maybe } from '@app/common/src/Maybe';
import type { UserDTO } from './UserDTO';

export interface UserFilters {
  searchText: string;
  role: Maybe<string>;
}

export function filterUsers(users: UserDTO[], filters: UserFilters): UserDTO[] {
  const searchLower = filters.searchText.toLowerCase();
  return users.filter((user) => {
    const matchesSearch =
      searchLower === '' ||
      user.email.toLowerCase().includes(searchLower) ||
      user.name.toLowerCase().includes(searchLower);
    const matchesRole = filters.role.isNone() || user.role === filters.role.getOrThrow();
    return matchesSearch && matchesRole;
  });
}
