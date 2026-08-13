import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HealthUseCasesProvider } from '../../../../infrastructure/context/HealthUseCases.context';
import type { HealthUseCases } from '../../../../infrastructure/context/HealthUseCases.context';
import { useHealthQuery } from '../../../../infrastructure/store/Health.queries';
import { Health } from '../../../../domain/entities/Health';
import { InMemoryHealthRepository } from '../../../../domain/repositories/HealthRepository';
import { HealthUseCase } from '../../../../application/HealthUseCase';

function createWrapper(useCases: HealthUseCases) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <HealthUseCasesProvider value={useCases}>{children}</HealthUseCasesProvider>
    </QueryClientProvider>
  );
}

describe('The Health Query', () => {
  it('starts loading and provides health data', async () => {
    const health = Health.create('healthy', 'connected');
    const repository = new InMemoryHealthRepository(health);
    const useCase = new HealthUseCase(repository);
    const wrapper = createWrapper({ health: useCase });

    const { result } = renderHook(() => useHealthQuery(), { wrapper });

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.health().isSome()).toBe(true);
    const healthData = result.current.health().getOrThrow();
    expect(healthData.status).toBe('healthy');
    expect(healthData.isHealthy).toBe(true);
  });

  it('reports error when health check fails', async () => {
    const failingRepository = {
      async check(): Promise<Health> {
        throw new Error('Connection failed');
      },
    };
    const useCase = new HealthUseCase(failingRepository);
    const wrapper = createWrapper({ health: useCase });

    const { result } = renderHook(() => useHealthQuery(), { wrapper });

    await waitFor(() => {
      expect(result.current.hasError).toBe(true);
    });
    expect(result.current.errorMessage()).toBe('Connection failed');
    expect(result.current.health().isNone()).toBe(true);
  });
});
