import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '../../infrastructure/database/schema';
import { PgUserRepository } from '../../../users/infrastructure/adapters/PgUserRepository';
import { PgSessionRepository } from '../../../auth/infrastructure/adapters/PgSessionRepository';
import { PgLoginAttemptRepository } from '../../../auth/infrastructure/adapters/PgLoginAttemptRepository';
import { User } from '../../../users/domain/entities/User';
import { Email } from '../../../users/domain/value-objects/Email';
import { Session } from '../../../auth/domain/entities/Session';
import { LoginAttempt } from '../../../auth/domain/entities/LoginAttempt';
import { OTPCode } from '../../../auth/domain/value-objects/OTPCode';
import { Id } from '../../domain/value-objects/Id';
import { RefreshToken } from '../../../auth/domain/value-objects/RefreshToken';
import path from 'path';

describe('The Database Referential Integrity', () => {
  let client: PGlite;
  let db: ReturnType<typeof drizzle<typeof schema>>;
  let userRepository: PgUserRepository;
  let sessionRepository: PgSessionRepository;
  let loginAttemptRepository: PgLoginAttemptRepository;

  beforeAll(async () => {
    client = new PGlite();
    db = drizzle(client, { schema });
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, '../../infrastructure/database/migrations'),
    });
    userRepository = new PgUserRepository(db);
    sessionRepository = new PgSessionRepository(db);
    loginAttemptRepository = new PgLoginAttemptRepository(db);
  });

  afterAll(async () => {
    await client.close();
  });

  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.loginAttempts);
    await db.delete(schema.users);
  });

  describe('cascade delete', () => {
    it('removes all sessions when a user is deleted', async () => {
      const user = User.create(Email.create('cascade@example.com'), 'Cascade User');
      await userRepository.save(user);

      const now = new Date();
      const session = Session.create(
        user.id,
        RefreshToken.create('refresh-token-1'),
        now,
        new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        now
      );
      await sessionRepository.save(session);

      await userRepository.delete(user.id);

      const found = await sessionRepository.findByUserId(user.id);
      expect(found.isNone()).toBe(true);
    });

    it('removes login attempt when a user is deleted', async () => {
      const email = Email.create('cascade-attempt@example.com');
      const user = User.create(email, 'Cascade Attempt User');
      await userRepository.save(user);

      const attempt = LoginAttempt.create(email, OTPCode.create('123456', new Date()));
      await loginAttemptRepository.save(attempt);

      await userRepository.delete(user.id);

      const found = await loginAttemptRepository.findByEmail(email);
      expect(found.isNone()).toBe(true);
    });
  });

  describe('foreign key violations', () => {
    it('rejects session creation for non-existent user', async () => {
      const now = new Date();
      const session = Session.create(
        Id.create('00000000-0000-0000-0000-000000000000'),
        RefreshToken.create('orphan-token'),
        now,
        new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        now
      );

      await expect(sessionRepository.save(session)).rejects.toThrow();
    });

    it('rejects login attempt creation for non-existent email', async () => {
      const email = Email.create('nonexistent@example.com');
      const attempt = LoginAttempt.create(email, OTPCode.create('123456', new Date()));

      await expect(loginAttemptRepository.save(attempt)).rejects.toThrow();
    });
  });
});
