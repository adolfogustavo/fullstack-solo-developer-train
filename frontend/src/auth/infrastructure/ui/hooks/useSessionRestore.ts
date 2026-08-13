import { useState, useEffect } from 'react';
import type { TokenStorage } from '../../../application/ports/TokenStorage';
import type { RefreshTokenUseCase } from '../../../application/RefreshTokenUseCase';

type SessionStatus = 'restoring' | 'authenticated' | 'unauthenticated';

interface SessionRestoreState {
  status: SessionStatus;
  isRestoring: boolean;
}

export function useSessionRestore(tokenStorage: TokenStorage, refreshToken: RefreshTokenUseCase): SessionRestoreState {
  const hasToken = tokenStorage.getAccessToken().isSome();

  const [state, setState] = useState<SessionRestoreState>(
    hasToken ? { status: 'authenticated', isRestoring: false } : { status: 'restoring', isRestoring: true }
  );

  useEffect(() => {
    if (hasToken) return;

    refreshToken
      .execute()
      .then(() => {
        setState({ status: 'authenticated', isRestoring: false });
      })
      .catch(() => {
        setState({ status: 'unauthenticated', isRestoring: false });
      });
  }, []);

  return state;
}
