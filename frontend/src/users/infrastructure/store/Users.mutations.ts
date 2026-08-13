import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useUsersUseCases } from '../context/UsersUseCases.context';
import { usersKey } from './Users.queries';

export function useUsersMutations() {
  const useCases = useUsersUseCases();
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: usersKey });

  const createUser = useMutation({
    mutationFn: ({ email, name }: { email: string; name: string }) => useCases.createUser.execute(email, name),
    onSuccess,
  });

  const changeUserRole = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) => useCases.changeUserRole.execute(userId, role),
    onSuccess,
  });

  const deleteUser = useMutation({
    mutationFn: (userId: string) => useCases.deleteUser.execute(userId),
    onSuccess,
  });

  return { createUser, changeUserRole, deleteUser };
}
