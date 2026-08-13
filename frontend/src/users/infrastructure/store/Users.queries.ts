import { useQuery } from '@tanstack/react-query';
import { useUsersUseCases } from '../context/UsersUseCases.context';
import type { UserCriteria } from '../../domain/UserCriteria';
import type { UserCriteriaDTO } from '@app/common/src/api/contracts/users';

export const usersKey = ['users'];

export function useUsersQuery(criteria: UserCriteria) {
  const useCases = useUsersUseCases();
  const criteriaPrimitives: UserCriteriaDTO = criteria.toPrimitives();
  const query = useQuery({
    queryKey: [...usersKey, criteriaPrimitives],
    queryFn: () => useCases.searchUsers.execute(criteria),
    retry: false,
  });

  const users = () => query.data?.items ?? [];
  const total = () => query.data?.total ?? 0;
  const totalPages = () => query.data?.totalPages ?? 0;
  const errorMessage = () => (query.error instanceof Error ? query.error.message : '');

  return {
    isLoading: query.isLoading,
    hasError: query.isError,
    errorMessage,
    users,
    total,
    totalPages,
  };
}
