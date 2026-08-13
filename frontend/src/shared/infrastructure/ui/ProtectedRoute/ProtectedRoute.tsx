import { Navigate } from 'react-router-dom';
import { useAuthUseCases } from '../../../../auth/infrastructure/context/AuthUseCases.context';
import { Routes } from '../routes';

interface Props {
  children: React.ReactNode;
}

export function ProtectedRoute(props: Props) {
  const { tokenStorage } = useAuthUseCases();
  const isAuthenticated = tokenStorage.getAccessToken().isSome();

  if (!isAuthenticated) {
    return <Navigate to={Routes.Login} replace />;
  }

  return <>{props.children}</>;
}
