import { useQuery } from '@tanstack/react-query';
import { useUsersUseCases } from '../context/UsersUseCases.context';

export const usersKey = ['users'];

export function useUsersQuery() {
  const useCases = useUsersUseCases();
  const query = useQuery({
    queryKey: usersKey,
    queryFn: () => useCases.listUsers.execute(),
    retry: false,
  });

  const users = () => query.data ?? [];
  const errorMessage = () => (query.error instanceof Error ? query.error.message : '');

  return {
    isLoading: query.isLoading,
    hasError: query.isError,
    errorMessage,
    users,
  };
}
