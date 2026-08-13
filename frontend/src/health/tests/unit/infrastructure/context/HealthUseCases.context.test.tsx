import { renderHook } from '@testing-library/react';
import { useHealthUseCases, HealthUseCasesProvider } from '../../../../infrastructure/context/HealthUseCases.context';
import type { HealthUseCases } from '../../../../infrastructure/context/HealthUseCases.context';

describe('The HealthUseCases context', () => {
  it('throws when used without provider', () => {
    expect(() => renderHook(() => useHealthUseCases())).toThrow('Missing HealthUseCasesProvider');
  });

  it('provides use cases when provider is present', () => {
    const useCases: HealthUseCases = {
      health: { execute: vi.fn() } as never,
    };

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <HealthUseCasesProvider value={useCases}>{children}</HealthUseCasesProvider>
    );

    const { result } = renderHook(() => useHealthUseCases(), { wrapper });

    expect(result.current).toBe(useCases);
  });
});
