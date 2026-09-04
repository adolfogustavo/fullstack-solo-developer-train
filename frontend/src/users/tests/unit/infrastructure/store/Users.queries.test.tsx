import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Criteria } from '@app/common/src/criteria/Criteria';
import { Maybe } from '@app/common/src/Maybe';
import { UsersUseCasesProvider } from '../../../../infrastructure/context/UsersUseCases.context';
import type { UsersUseCases } from '../../../../infrastructure/context/UsersUseCases.context';
import { useUsersQuery } from '../../../../infrastructure/store/Users.queries';
import { ListUsersUseCase } from '../../../../application/ListUsersUseCase';
import { InMemoryUserRepository } from '../../../../domain/repositories/InMemoryUserRepository';
import { User } from '../../../../domain/entities/User';
import { Email } from '../../../../domain/value-objects/Email';

function createWrapper(useCases: UsersUseCases) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <UsersUseCasesProvider value={useCases}>{children}</UsersUseCasesProvider>
    </QueryClientProvider>
  );
}

const noFilterCriteria = () => Criteria.create([], { orderBy: Maybe.none<string>(), orderType: 'NONE' });

class FailingUserRepository extends InMemoryUserRepository {
  async matching(): Promise<never> {
    throw new Error('Request failed');
  }
}

describe('The Users Query', () => {
  it('provides users and pagination metadata for the given criteria', async () => {
    const repository = new InMemoryUserRepository();
    await repository.create(User.create(Email.create('alice@example.com'), 'Alice'));
    const listUsers = new ListUsersUseCase(repository);
    const useCases = {
      listUsers,
      createUser: { execute: vi.fn() },
      changeUserRole: { execute: vi.fn() },
      deleteUser: { execute: vi.fn() },
    } as unknown as UsersUseCases;
    const wrapper = createWrapper(useCases);

    const { result } = renderHook(() => useUsersQuery(noFilterCriteria()), { wrapper });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.users()).toHaveLength(1);
    expect(result.current.pagination()).toEqual({ page: 1, pageSize: 20, total: 1, totalPages: 1 });
  });

  it('reports error when listing fails', async () => {
    const listUsers = new ListUsersUseCase(new FailingUserRepository());
    const useCases = {
      listUsers,
      createUser: { execute: vi.fn() },
      changeUserRole: { execute: vi.fn() },
      deleteUser: { execute: vi.fn() },
    } as unknown as UsersUseCases;
    const wrapper = createWrapper(useCases);

    const { result } = renderHook(() => useUsersQuery(noFilterCriteria()), { wrapper });

    await waitFor(() => {
      expect(result.current.hasError).toBe(true);
    });
    expect(result.current.errorMessage()).toBe('Request failed');
  });
});
