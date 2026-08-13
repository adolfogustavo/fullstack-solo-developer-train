import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Health as HealthEntity } from '../../../../domain/entities/Health';
import { InMemoryHealthRepository } from '../../../../domain/repositories/HealthRepository';
import { HealthUseCase } from '../../../../application/HealthUseCase';
import { HealthUseCasesProvider } from '../../../../infrastructure/context/HealthUseCases.context';
import { Health } from '../../../../infrastructure/ui/health/health';

function renderWithProviders(useCase: HealthUseCase) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <HealthUseCasesProvider value={{ health: useCase }}>
        <Health />
      </HealthUseCasesProvider>
    </QueryClientProvider>
  );
}

describe('The Health Status Display', () => {
  it('shows loading indicator while checking status', async () => {
    const health = HealthEntity.create('healthy', 'connected');
    const repository = new InMemoryHealthRepository(health);
    const useCase = new HealthUseCase(repository);

    renderWithProviders(useCase);

    expect(screen.getByText('Checking health...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Checking health...')).not.toBeInTheDocument();
    });
  });

  it('displays healthy status when system is operational', async () => {
    const health = HealthEntity.create('healthy', 'connected');
    const repository = new InMemoryHealthRepository(health);
    const useCase = new HealthUseCase(repository);

    renderWithProviders(useCase);

    await waitFor(() => {
      expect(screen.getByText('healthy')).toBeInTheDocument();
    });
  });

  it('displays unhealthy status when database is disconnected', async () => {
    const health = HealthEntity.create('unhealthy', 'disconnected');
    const repository = new InMemoryHealthRepository(health);
    const useCase = new HealthUseCase(repository);

    renderWithProviders(useCase);

    await waitFor(() => {
      expect(screen.getByText('unhealthy')).toBeInTheDocument();
    });
  });

  it('displays error message when health check fails', async () => {
    const failingRepository = {
      async check(): Promise<HealthEntity> {
        throw new Error('Network error');
      },
    };
    const useCase = new HealthUseCase(failingRepository);

    renderWithProviders(useCase);

    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument();
    });
  });
});
