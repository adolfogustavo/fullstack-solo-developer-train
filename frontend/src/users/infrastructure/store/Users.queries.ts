import { useQuery } from '@tanstack/react-query';
import { Criteria } from '@app/common/src/criteria/Criteria';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import { useUsersUseCases } from '../context/UsersUseCases.context';
import type { UserDTO } from '../../application/UserDTO';

export const usersKey = ['users'];

const emptyPagination = { page: 1, pageSize: 20, total: 0, totalPages: 0 };

function serializeCriteria(criteria: Criteria): string {
  return JSON.stringify({
    filters: criteria.filters,
    orderBy: criteria.order.orderBy.getOrElse(''),
    orderType: criteria.order.orderType,
    page: criteria.page,
    pageSize: criteria.pageSize,
  });
}

export function useUsersQuery(criteria: Criteria) {
  const useCases = useUsersUseCases();
  const query = useQuery<PaginatedResult<UserDTO>>({
    queryKey: [...usersKey, serializeCriteria(criteria)],
    queryFn: () => useCases.listUsers.execute(criteria),
    retry: false,
  });

  const users = () => query.data?.data ?? [];
  const pagination = () => query.data?.pagination ?? emptyPagination;
  const errorMessage = () => (query.error instanceof Error ? query.error.message : '');

  return {
    isLoading: query.isLoading,
    hasError: query.isError,
    errorMessage,
    users,
    pagination,
  };
}
