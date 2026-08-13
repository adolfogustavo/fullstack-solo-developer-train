import type { HealthRepository } from '../../health/domain/repositories/HealthRepository';
import { HttpHealthRepository } from '../../health/infrastructure/adapters/HttpHealthRepository';
import { HealthUseCase } from '../../health/application/HealthUseCase';
import type { AuthGateway } from '../../auth/application/ports/AuthGateway';
import { HttpAuthGateway } from '../../auth/infrastructure/adapters/HttpAuthGateway';
import type { ProfileRepository } from '../../profile/domain/repositories/ProfileRepository';
import { HttpProfileRepository } from '../../profile/infrastructure/adapters/HttpProfileRepository';
import type { TokenStorage } from '../../auth/application/ports/TokenStorage';
import { InMemoryTokenStorage } from '../../auth/application/ports/TokenStorage';
import type { SessionGateway } from '../../auth/application/ports/SessionGateway';
import { HttpSessionGateway } from '../../auth/infrastructure/adapters/HttpSessionGateway';
import { LoginUseCase } from '../../auth/application/LoginUseCase';
import { VerifyOTPUseCase } from '../../auth/application/VerifyOTPUseCase';
import { GetProfileUseCase } from '../../profile/application/GetProfileUseCase';
import { UpdateProfileUseCase } from '../../profile/application/UpdateProfileUseCase';
import { LogoutUseCase } from '../../auth/application/LogoutUseCase';
import { RefreshTokenUseCase } from '../../auth/application/RefreshTokenUseCase';
import { ListUsersUseCase } from '../../users/application/ListUsersUseCase';
import { SearchUsersUseCase } from '../../users/application/SearchUsersUseCase';
import { CreateUserUseCase } from '../../users/application/CreateUserUseCase';
import { ChangeUserRoleUseCase } from '../../users/application/ChangeUserRoleUseCase';
import { DeleteUserUseCase } from '../../users/application/DeleteUserUseCase';
import type { UserRepository } from '../../users/domain/repositories/UserRepository';
import { HttpUserRepository } from '../../users/infrastructure/adapters/HttpUserRepository';
import { HttpClient } from './http/HttpClient';
import { AuthenticatedHttpClient } from './http/AuthenticatedHttpClient';
import { TokenRefreshScheduler } from '../../auth/infrastructure/services/TokenRefreshScheduler';

export class Factory {
  private static httpClient: HttpClient;
  private static healthRepository: HealthRepository;
  private static authGateway: AuthGateway;
  private static profileRepository: ProfileRepository;
  private static tokenStorage: TokenStorage;
  private static sessionGateway: SessionGateway;
  private static authenticatedHttpClient: AuthenticatedHttpClient;
  private static userRepository: UserRepository;
  private static tokenRefreshScheduler: TokenRefreshScheduler;

  private static getHttpClient(): HttpClient {
    if (!this.httpClient) {
      this.httpClient = new HttpClient();
    }
    return this.httpClient;
  }

  private static getHealthRepository(): HealthRepository {
    if (!this.healthRepository) {
      this.healthRepository = new HttpHealthRepository(this.getHttpClient());
    }
    return this.healthRepository;
  }

  private static getAuthGateway(): AuthGateway {
    if (!this.authGateway) {
      this.authGateway = new HttpAuthGateway(this.getHttpClient(), this.createTokenStorage());
    }
    return this.authGateway;
  }

  private static getSessionGateway(): SessionGateway {
    if (!this.sessionGateway) {
      this.sessionGateway = new HttpSessionGateway(this.getHttpClient());
    }
    return this.sessionGateway;
  }

  private static getAuthenticatedHttpClient(): AuthenticatedHttpClient {
    if (!this.authenticatedHttpClient) {
      this.authenticatedHttpClient = new AuthenticatedHttpClient(
        this.getHttpClient(),
        this.createTokenStorage(),
        this.getSessionGateway()
      );
    }
    return this.authenticatedHttpClient;
  }

  private static getProfileRepository(): ProfileRepository {
    if (!this.profileRepository) {
      this.profileRepository = new HttpProfileRepository(this.getAuthenticatedHttpClient());
    }
    return this.profileRepository;
  }

  private static getUserRepository(): UserRepository {
    if (!this.userRepository) {
      this.userRepository = new HttpUserRepository(this.getAuthenticatedHttpClient());
    }
    return this.userRepository;
  }

  static createTokenStorage(): TokenStorage {
    if (!this.tokenStorage) {
      this.tokenStorage = new InMemoryTokenStorage();
    }
    return this.tokenStorage;
  }

  static createHealthUseCase(): HealthUseCase {
    return new HealthUseCase(this.getHealthRepository());
  }

  static createLoginUseCase(): LoginUseCase {
    return new LoginUseCase(this.getAuthGateway());
  }

  static createVerifyOTPUseCase(): VerifyOTPUseCase {
    return new VerifyOTPUseCase(this.getAuthGateway());
  }

  static createGetProfileUseCase(): GetProfileUseCase {
    return new GetProfileUseCase(this.getProfileRepository());
  }

  static createUpdateProfileUseCase(): UpdateProfileUseCase {
    return new UpdateProfileUseCase(this.getProfileRepository());
  }

  static createLogoutUseCase(): LogoutUseCase {
    return new LogoutUseCase(this.createTokenStorage(), this.getSessionGateway());
  }

  static createListUsersUseCase(): ListUsersUseCase {
    return new ListUsersUseCase(this.getUserRepository());
  }

  static createSearchUsersUseCase(): SearchUsersUseCase {
    return new SearchUsersUseCase(this.getUserRepository());
  }

  static createCreateUserUseCase(): CreateUserUseCase {
    return new CreateUserUseCase(this.getUserRepository());
  }

  static createChangeUserRoleUseCase(): ChangeUserRoleUseCase {
    return new ChangeUserRoleUseCase(this.getUserRepository());
  }

  static createDeleteUserUseCase(): DeleteUserUseCase {
    return new DeleteUserUseCase(this.getUserRepository());
  }

  static createRefreshTokenUseCase(): RefreshTokenUseCase {
    return new RefreshTokenUseCase(this.createTokenStorage(), this.getSessionGateway());
  }

  static createTokenRefreshScheduler(): TokenRefreshScheduler {
    if (!this.tokenRefreshScheduler) {
      const refreshTokenUseCase = this.createRefreshTokenUseCase();
      this.tokenRefreshScheduler = new TokenRefreshScheduler(this.createTokenStorage(), () =>
        refreshTokenUseCase.execute()
      );
    }
    return this.tokenRefreshScheduler;
  }
}
