import { useNavigate } from 'react-router-dom';
import { Profile } from './profile';
import { useAuthMutations } from '../../../../auth/infrastructure/store/Auth.mutations';
import { Routes } from '../../../../shared/infrastructure/ui/routes';

export function ProfilePage() {
  const navigate = useNavigate();
  const authMutations = useAuthMutations();

  const handleLogout = async () => {
    await authMutations.logout.mutateAsync();
    navigate(Routes.Login);
  };

  return <Profile onLogout={handleLogout} />;
}
