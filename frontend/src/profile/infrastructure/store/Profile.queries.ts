import { useQuery } from '@tanstack/react-query';
import { Maybe } from '@app/common/src/Maybe';
import { useProfileUseCases } from '../context/ProfileUseCases.context';
import type { UserDTO } from '../../../users/application/UserDTO';

export const profileKey = ['profile'];

export function useProfileQuery() {
  const useCases = useProfileUseCases();
  const query = useQuery({
    queryKey: profileKey,
    queryFn: () => useCases.getProfile.execute(),
    retry: false,
  });

  const user = (): Maybe<UserDTO> => (query.data ? Maybe.some(query.data) : Maybe.none());
  const errorMessage = () => (query.error instanceof Error ? query.error.message : '');

  return {
    isLoading: query.isLoading,
    hasError: query.isError,
    errorMessage,
    user,
  };
}
