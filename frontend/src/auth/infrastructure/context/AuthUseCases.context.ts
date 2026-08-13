import { createContext, useContext } from 'react';
import type { LoginUseCase } from '../../application/LoginUseCase';
import type { VerifyOTPUseCase } from '../../application/VerifyOTPUseCase';
import type { LogoutUseCase } from '../../application/LogoutUseCase';
import type { RefreshTokenUseCase } from '../../application/RefreshTokenUseCase';
import type { TokenStorage } from '../../application/ports/TokenStorage';
import type { TokenRefreshScheduler } from '../services/TokenRefreshScheduler';

export interface AuthUseCases {
  login: LoginUseCase;
  verifyOTP: VerifyOTPUseCase;
  logout: LogoutUseCase;
  refreshToken: RefreshTokenUseCase;
  tokenRefreshScheduler: TokenRefreshScheduler;
  tokenStorage: TokenStorage;
}

const AuthUseCasesContext = createContext<AuthUseCases | null>(null);

export const AuthUseCasesProvider = AuthUseCasesContext.Provider;

export function useAuthUseCases(): AuthUseCases {
  const ctx = useContext(AuthUseCasesContext);
  if (!ctx) throw new Error('Missing AuthUseCasesProvider');
  return ctx;
}
