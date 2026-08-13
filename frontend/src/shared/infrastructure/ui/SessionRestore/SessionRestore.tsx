import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthUseCases } from '../../../../auth/infrastructure/context/AuthUseCases.context';
import { useSessionRestore } from '../../../../auth/infrastructure/ui/hooks/useSessionRestore';
import { Routes } from '../routes';

interface Props {
  children: React.ReactNode;
}

export function SessionRestore(props: Props) {
  const { tokenStorage, refreshToken, tokenRefreshScheduler } = useAuthUseCases();
  const navigate = useNavigate();
  const session = useSessionRestore(tokenStorage, refreshToken);

  useEffect(() => {
    if (session.status !== 'authenticated') return;
    tokenRefreshScheduler.start();
    const unsubscribe = tokenRefreshScheduler.onSessionExpired(() => navigate(Routes.Login));
    return () => {
      tokenRefreshScheduler.stop();
      unsubscribe();
    };
  }, [session.status]);

  if (session.isRestoring) {
    return null;
  }

  return <>{props.children}</>;
}
