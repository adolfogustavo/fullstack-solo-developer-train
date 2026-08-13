import { useQuery } from '@tanstack/react-query';
import { Maybe } from '@app/common/src/Maybe';
import { useHealthUseCases } from '../context/HealthUseCases.context';
import type { HealthDTO } from '../../application/HealthDTO';

export const healthKey = ['health'];

export function useHealthQuery() {
  const useCases = useHealthUseCases();
  const query = useQuery({
    queryKey: healthKey,
    queryFn: () => useCases.health.execute(),
    retry: false,
  });

  const health = (): Maybe<HealthDTO> => (query.data ? Maybe.some(query.data) : Maybe.none());
  const errorMessage = () => (query.error instanceof Error ? query.error.message : '');

  return {
    isLoading: query.isLoading,
    hasError: query.isError,
    errorMessage,
    health,
  };
}
