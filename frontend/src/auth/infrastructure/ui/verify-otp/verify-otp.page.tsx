import { useNavigate, useSearchParams, Navigate } from 'react-router-dom';
import { VerifyOTP } from './verify-otp';
import { useAuthUseCases } from '../../context/AuthUseCases.context';
import { Routes } from '../../../../shared/infrastructure/ui/routes';

export function VerifyOTPPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') ?? '';
  const { tokenStorage } = useAuthUseCases();
  const isAuthenticated = tokenStorage.getAccessToken().isSome();

  if (isAuthenticated) {
    return <Navigate to={Routes.Profile} replace />;
  }
  if (!email) {
    return <Navigate to={Routes.Login} replace />;
  }

  const handleSuccess = () => {
    navigate(Routes.Profile);
  };

  return <VerifyOTP email={email} onSuccess={handleSuccess} />;
}
