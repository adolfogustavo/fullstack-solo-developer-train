import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useProfileUseCases } from '../context/ProfileUseCases.context';
import { profileKey } from './Profile.queries';

export function useProfileMutations() {
  const useCases = useProfileUseCases();
  const queryClient = useQueryClient();
  const invalidateProfile = () => queryClient.invalidateQueries({ queryKey: profileKey });

  const updateProfile = useMutation({
    mutationFn: (name: string) => useCases.updateProfile.execute(name),
    onSuccess: invalidateProfile,
  });

  return { updateProfile };
}
