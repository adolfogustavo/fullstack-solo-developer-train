import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Factory } from '../factory';
import { AuthUseCasesProvider } from '../../../auth/infrastructure/context/AuthUseCases.context';
import { ProfileUseCasesProvider } from '../../../profile/infrastructure/context/ProfileUseCases.context';

const queryClient = new QueryClient();

const authUseCases = {
  login: Factory.createLoginUseCase(),
  verifyOTP: Factory.createVerifyOTPUseCase(),
  logout: Factory.createLogoutUseCase(),
  refreshToken: Factory.createRefreshTokenUseCase(),
  tokenRefreshScheduler: Factory.createTokenRefreshScheduler(),
  tokenStorage: Factory.createTokenStorage(),
};

const profileUseCases = {
  getProfile: Factory.createGetProfileUseCase(),
  updateProfile: Factory.createUpdateProfileUseCase(),
};

interface Props {
  children: React.ReactNode;
}

export function AppProviders(props: Props) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthUseCasesProvider value={authUseCases}>
        <ProfileUseCasesProvider value={profileUseCases}>{props.children}</ProfileUseCasesProvider>
      </AuthUseCasesProvider>
    </QueryClientProvider>
  );
}
