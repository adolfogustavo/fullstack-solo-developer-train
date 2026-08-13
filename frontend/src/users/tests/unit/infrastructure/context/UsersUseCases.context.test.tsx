import { renderHook } from '@testing-library/react';
import { useUsersUseCases, UsersUseCasesProvider } from '../../../../infrastructure/context/UsersUseCases.context';
import type { UsersUseCases } from '../../../../infrastructure/context/UsersUseCases.context';

describe('The UsersUseCases context', () => {
  it('throws when used without provider', () => {
    expect(() => renderHook(() => useUsersUseCases())).toThrow('Missing UsersUseCasesProvider');
  });

  it('provides use cases when provider is present', () => {
    const useCases = {
      listUsers: { execute: vi.fn() },
      createUser: { execute: vi.fn() },
      changeUserRole: { execute: vi.fn() },
      deleteUser: { execute: vi.fn() },
    } as unknown as UsersUseCases;

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <UsersUseCasesProvider value={useCases}>{children}</UsersUseCasesProvider>
    );

    const { result } = renderHook(() => useUsersUseCases(), { wrapper });

    expect(result.current).toBe(useCases);
  });
});
