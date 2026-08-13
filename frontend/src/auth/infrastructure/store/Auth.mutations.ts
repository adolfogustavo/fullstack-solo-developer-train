import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthUseCases } from '../context/AuthUseCases.context';
import { profileKey } from '../../../profile/infrastructure/store/Profile.queries';

export function useAuthMutations() {
  const useCases = useAuthUseCases();
  const queryClient = useQueryClient();

  const requestOTP = useMutation({
    mutationFn: (email: string) => useCases.login.execute(email),
  });

  const verifyOTP = useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) => useCases.verifyOTP.execute(email, code),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileKey }),
  });

  const logout = useMutation({
    mutationFn: () => useCases.logout.execute(),
    onSuccess: () => queryClient.clear(),
  });

  return { requestOTP, verifyOTP, logout };
}
