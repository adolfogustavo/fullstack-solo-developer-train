import { Navigate } from 'react-router-dom';
import { useProfileQuery } from '../../../../profile/infrastructure/store/Profile.queries';
import { Routes } from '../routes';

interface Props {
  children: React.ReactNode;
}

export function ProtectedAdminRoute(props: Props) {
  const profileQuery = useProfileQuery();

  if (profileQuery.isLoading) {
    return null;
  }

  const isAdmin = profileQuery.user().fold(
    () => false,
    (u) => u.isAdmin
  );

  if (!isAdmin) {
    return <Navigate to={Routes.Home} replace />;
  }

  return <>{props.children}</>;
}
