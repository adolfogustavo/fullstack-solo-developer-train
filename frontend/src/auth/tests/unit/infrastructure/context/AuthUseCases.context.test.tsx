import { renderHook } from '@testing-library/react';
import { useAuthUseCases, AuthUseCasesProvider } from '../../../../infrastructure/context/AuthUseCases.context';
import type { AuthUseCases } from '../../../../infrastructure/context/AuthUseCases.context';

describe('The AuthUseCases context', () => {
  it('throws when used without provider', () => {
    expect(() => renderHook(() => useAuthUseCases())).toThrow('Missing AuthUseCasesProvider');
  });

  it('provides use cases when provider is present', () => {
    const useCases = {
      login: { execute: vi.fn() },
      verifyOTP: { execute: vi.fn() },
      logout: { execute: vi.fn() },
      refreshToken: { execute: vi.fn() },
      tokenRefreshScheduler: { start: vi.fn(), stop: vi.fn(), onSessionExpired: vi.fn() },
      tokenStorage: { getAccessToken: vi.fn(), setAccessToken: vi.fn(), clear: vi.fn() },
    } as unknown as AuthUseCases;

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthUseCasesProvider value={useCases}>{children}</AuthUseCasesProvider>
    );

    const { result } = renderHook(() => useAuthUseCases(), { wrapper });

    expect(result.current).toBe(useCases);
  });
});
