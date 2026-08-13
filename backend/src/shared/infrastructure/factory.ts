import { DrizzleClient, createProductionClient, createTestClient } from './database/connection';
import { HealthRepository } from '../../health/domain/repositories/HealthRepository';
import { PgHealthRepository } from '../../health/infrastructure/adapters/PgHealthRepository';
import { HealthUseCase } from '../../health/application/HealthUseCase';
import { HealthController } from '../../health/infrastructure/http/HealthController';
import { Logger } from '../application/ports/Logger';
import { createPinoLogger } from './adapters/PinoLogger';
import { UserRepository } from '../../users/domain/repositories/UserRepository';
import { LoginAttemptRepository } from '../../auth/domain/repositories/LoginAttemptRepository';
import { SessionRepository } from '../../auth/domain/repositories/SessionRepository';
import { PgUserRepository } from '../../users/infrastructure/adapters/PgUserRepository';
import { PgLoginAttemptRepository } from '../../auth/infrastructure/adapters/PgLoginAttemptRepository';
import { PgSessionRepository } from '../../auth/infrastructure/adapters/PgSessionRepository';
import { RegisterUserUseCase } from '../../auth/application/RegisterUserUseCase';
import { RequestLoginUseCase } from '../../auth/application/RequestLoginUseCase';
import { VerifyOTPUseCase } from '../../auth/application/VerifyOTPUseCase';
import { RefreshTokenUseCase } from '../../auth/application/RefreshTokenUseCase';
import { LogoutUseCase } from '../../auth/application/LogoutUseCase';
import { GetCurrentUserUseCase } from '../../profile/application/GetCurrentUserUseCase';
import { UpdateUserNameUseCase } from '../../profile/application/UpdateUserNameUseCase';
import { CreateUserUseCase } from '../../users/application/CreateUserUseCase';
import { ListUsersUseCase } from '../../users/application/ListUsersUseCase';
import { ChangeUserRoleUseCase } from '../../users/application/ChangeUserRoleUseCase';
import { DeleteUserUseCase } from '../../users/application/DeleteUserUseCase';
import { AuthController } from '../../auth/infrastructure/http/AuthController';
import { RegistrationController } from '../../auth/infrastructure/http/RegistrationController';
import { ProfileController } from '../../profile/infrastructure/http/ProfileController';
import { UsersController } from '../../users/infrastructure/http/UsersController';
import { createAuthMiddleware } from '../../auth/infrastructure/http/AuthMiddleware';
import { createAdminMiddleware } from '../../users/infrastructure/http/AdminMiddleware';
import { ConsoleEmailSender } from '../../auth/infrastructure/adapters/ConsoleEmailSender';
import { AmazonSesEmailSender } from '../../auth/infrastructure/adapters/AmazonSesEmailSender';
import { JWTTokenGenerator } from '../../auth/infrastructure/adapters/JWTTokenGenerator';
import { JWTTokenVerifier } from '../../auth/infrastructure/adapters/JWTTokenVerifier';
import { UUIDRefreshTokenGenerator } from '../../auth/infrastructure/adapters/UUIDRefreshTokenGenerator';
import { EmailSender } from '../../auth/application/ports/EmailSender';
import { TokenGenerator } from '../../auth/application/ports/TokenGenerator';
import { TokenVerifier } from '../../auth/application/ports/TokenVerifier';
import { RefreshTokenGenerator } from '../../auth/application/ports/RefreshTokenGenerator';
import { OTPGenerator, RandomOTPGenerator, FixedOTPGenerator } from '../../auth/application/ports/OTPGenerator';
import { GetVersionUseCase } from '../../version/application/GetVersionUseCase';
import { PackageVersionProvider } from '../../version/infrastructure/adapters/PackageVersionProvider';
import { VersionController } from '../../version/infrastructure/http/VersionController';

export class Factory {
  private static db: DrizzleClient;
  private static closeDb: (() => Promise<void>) | undefined;
  private static healthRepository: HealthRepository;
  private static userRepository: UserRepository;
  private static loginAttemptRepository: LoginAttemptRepository;
  private static sessionRepository: SessionRepository;
  private static emailSender: EmailSender | undefined;
  private static tokenGenerator: TokenGenerator;
  private static tokenVerifier: TokenVerifier;
  private static refreshTokenGenerator: RefreshTokenGenerator;
  private static logger: Logger;

  static getLogger(): Logger {
    if (!this.logger) {
      this.logger = createPinoLogger();
    }
    return this.logger;
  }

  static async connectToPostgres(): Promise<void> {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error('DATABASE_URL environment variable is required');
    }
    const { db, close } = await createProductionClient(databaseUrl);
    this.db = db;
    this.closeDb = close;
  }

  static getDb(): DrizzleClient {
    if (!this.db) {
      throw new Error('Database client not connected');
    }
    return this.db;
  }

  static async disconnectFromPostgres(): Promise<void> {
    if (this.closeDb) {
      await this.closeDb();
      this.closeDb = undefined;
    }
  }

  static async connectToPostgresInMemory(): Promise<void> {
    const { db, close } = await createTestClient();
    this.db = db;
    this.closeDb = close;
  }

  private static getHealthRepository(): HealthRepository {
    if (!this.healthRepository) {
      this.healthRepository = new PgHealthRepository(this.db);
    }
    return this.healthRepository;
  }

  private static getUserRepository(): UserRepository {
    if (!this.userRepository) {
      this.userRepository = new PgUserRepository(this.db);
    }
    return this.userRepository;
  }

  private static getLoginAttemptRepository(): LoginAttemptRepository {
    if (!this.loginAttemptRepository) {
      this.loginAttemptRepository = new PgLoginAttemptRepository(this.db);
    }
    return this.loginAttemptRepository;
  }

  private static getSessionRepository(): SessionRepository {
    if (!this.sessionRepository) {
      this.sessionRepository = new PgSessionRepository(this.db);
    }
    return this.sessionRepository;
  }

  static getEmailSender(): EmailSender {
    if (!this.emailSender) {
      this.emailSender = this.createEmailSender();
    }
    return this.emailSender;
  }

  static resetEmailSender(): void {
    this.emailSender = undefined;
  }

  private static createEmailSender(): EmailSender {
    const mode = this.resolveEmailSenderMode();
    if (!mode || mode === 'console') {
      return new ConsoleEmailSender();
    }
    if (mode === 'ses') {
      const region = process.env.AWS_REGION;
      if (!region) {
        throw new Error('AWS_REGION is required when EMAIL_SENDER is ses');
      }
      const fromEmail = process.env.AWS_SES_FROM_EMAIL;
      if (!fromEmail) {
        throw new Error('AWS_SES_FROM_EMAIL is required when EMAIL_SENDER is ses');
      }
      return new AmazonSesEmailSender(region, fromEmail);
    }
    throw new Error(`Unsupported EMAIL_SENDER value: ${mode}`);
  }

  private static resolveEmailSenderMode(): string | undefined {
    return process.env.EMAIL_SENDER;
  }

  private static getOTPGenerator(): OTPGenerator {
    const testOTP = process.env.TEST_OTP;
    if (testOTP) {
      return new FixedOTPGenerator(testOTP);
    }
    return new RandomOTPGenerator();
  }

  private static getJwtSecret(): string {
    return process.env.JWT_SECRET || 'default-secret-change-me';
  }

  private static getTokenGenerator(): TokenGenerator {
    if (!this.tokenGenerator) {
      this.tokenGenerator = new JWTTokenGenerator(this.getJwtSecret());
    }
    return this.tokenGenerator;
  }

  private static getTokenVerifier(): TokenVerifier {
    if (!this.tokenVerifier) {
      this.tokenVerifier = new JWTTokenVerifier(this.getJwtSecret());
    }
    return this.tokenVerifier;
  }

  private static getRefreshTokenGenerator(): RefreshTokenGenerator {
    if (!this.refreshTokenGenerator) {
      this.refreshTokenGenerator = new UUIDRefreshTokenGenerator();
    }
    return this.refreshTokenGenerator;
  }

  static createHealthUseCase(): HealthUseCase {
    return new HealthUseCase(this.getHealthRepository());
  }

  static createHealthController(): HealthController {
    return new HealthController(this.createHealthUseCase(), this.getLogger());
  }

  static createRegisterUserUseCase(): RegisterUserUseCase {
    return new RegisterUserUseCase(this.getUserRepository());
  }

  static createRequestLoginUseCase(): RequestLoginUseCase {
    return new RequestLoginUseCase(
      this.getUserRepository(),
      this.getLoginAttemptRepository(),
      this.getEmailSender(),
      this.getOTPGenerator(),
      process.env.ADMIN_EMAIL
    );
  }

  static createVerifyOTPUseCase(): VerifyOTPUseCase {
    return new VerifyOTPUseCase(
      this.getLoginAttemptRepository(),
      this.getUserRepository(),
      this.getSessionRepository(),
      this.getTokenGenerator(),
      this.getRefreshTokenGenerator()
    );
  }

  static createRefreshTokenUseCase(): RefreshTokenUseCase {
    return new RefreshTokenUseCase(
      this.getSessionRepository(),
      this.getUserRepository(),
      this.getTokenGenerator(),
      this.getRefreshTokenGenerator()
    );
  }

  static createLogoutUseCase(): LogoutUseCase {
    return new LogoutUseCase(this.getSessionRepository());
  }

  static createGetCurrentUserUseCase(): GetCurrentUserUseCase {
    return new GetCurrentUserUseCase(this.getUserRepository());
  }

  static createUpdateUserNameUseCase(): UpdateUserNameUseCase {
    return new UpdateUserNameUseCase(this.getUserRepository());
  }

  static createRegistrationController(): RegistrationController {
    return new RegistrationController(this.createRegisterUserUseCase(), this.getLogger());
  }

  static createAuthController(): AuthController {
    return new AuthController(
      this.createRequestLoginUseCase(),
      this.createVerifyOTPUseCase(),
      this.createRefreshTokenUseCase(),
      this.createLogoutUseCase(),
      this.getLogger()
    );
  }

  static createProfileController(): ProfileController {
    return new ProfileController(
      this.createGetCurrentUserUseCase(),
      this.createUpdateUserNameUseCase(),
      this.getLogger()
    );
  }

  static createCreateUserUseCase(): CreateUserUseCase {
    return new CreateUserUseCase(this.getUserRepository());
  }

  static createListUsersUseCase(): ListUsersUseCase {
    return new ListUsersUseCase(this.getUserRepository());
  }

  static createChangeUserRoleUseCase(): ChangeUserRoleUseCase {
    return new ChangeUserRoleUseCase(this.getUserRepository());
  }

  static createDeleteUserUseCase(): DeleteUserUseCase {
    return new DeleteUserUseCase(this.getUserRepository());
  }

  static createUsersController(): UsersController {
    return new UsersController(
      this.createCreateUserUseCase(),
      this.createListUsersUseCase(),
      this.createChangeUserRoleUseCase(),
      this.createDeleteUserUseCase(),
      this.getLogger()
    );
  }

  static createAuthMiddleware() {
    return createAuthMiddleware(this.getTokenVerifier(), this.getUserRepository());
  }

  static createAdminMiddleware() {
    return createAdminMiddleware(this.getTokenVerifier(), this.getUserRepository());
  }

  static createVersionProvider() {
    return new PackageVersionProvider();
  }

  static createGetVersionUseCase() {
    return new GetVersionUseCase(this.createVersionProvider());
  }

  static createVersionController() {
    return new VersionController(this.createGetVersionUseCase(), this.getLogger());
  }
}
