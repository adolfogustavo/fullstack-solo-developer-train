import { useNavigate, Navigate } from 'react-router-dom';
import { Login } from './login';
import { useAuthUseCases } from '../../context/AuthUseCases.context';
import { Routes } from '../../../../shared/infrastructure/ui/routes';

export function LoginPage() {
  const navigate = useNavigate();
  const { tokenStorage } = useAuthUseCases();
  const isAuthenticated = tokenStorage.getAccessToken().isSome();

  const handleOTPSent = (email: string) => {
    navigate(`${Routes.Verify}?email=${encodeURIComponent(email)}`);
  };

  if (isAuthenticated) {
    return <Navigate to={Routes.Profile} replace />;
  }
  return <Login onOTPSent={handleOTPSent} />;
}
