import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '../../../shared/infrastructure/database/schema';
import { PgLoginAttemptRepository } from '../../infrastructure/adapters/PgLoginAttemptRepository';
import { PgUserRepository } from '../../../users/infrastructure/adapters/PgUserRepository';
import { LoginAttempt } from '../../domain/entities/LoginAttempt';
import { User } from '../../../users/domain/entities/User';
import { Email } from '../../../users/domain/value-objects/Email';
import { OTPCode } from '../../domain/value-objects/OTPCode';
import path from 'path';

describe('The PgLoginAttemptRepository', () => {
  let client: PGlite;
  let db: ReturnType<typeof drizzle<typeof schema>>;
  let repository: PgLoginAttemptRepository;
  let userRepository: PgUserRepository;

  beforeAll(async () => {
    client = new PGlite();
    db = drizzle(client, { schema });
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, '../../../shared/infrastructure/database/migrations'),
    });
    repository = new PgLoginAttemptRepository(db);
    userRepository = new PgUserRepository(db);
  });

  afterAll(async () => {
    await client.close();
  });

  beforeEach(async () => {
    await db.delete(schema.loginAttempts);
    await db.delete(schema.sessions);
    await db.delete(schema.users);
  });

  it('persists a login attempt and finds it by email', async () => {
    const email = Email.create('test@example.com');
    const user = User.create(email, 'Test User');
    await userRepository.save(user);
    const attempt = LoginAttempt.create(email, OTPCode.generate());

    await repository.save(attempt);
    const found = await repository.findByEmail(attempt.email);

    expect(found.isSome()).toBe(true);
    expect(found.getOrThrow().otpCode.equals(attempt.otpCode)).toBe(true);
  });

  it('indicates absence when attempt does not exist', async () => {
    const email = Email.create('nonexistent@example.com');

    const found = await repository.findByEmail(email);

    expect(found.isNone()).toBe(true);
  });

  it('removes the login attempt for a given email', async () => {
    const email = Email.create('test@example.com');
    const user = User.create(email, 'Test User');
    await userRepository.save(user);
    const attempt = LoginAttempt.create(email, OTPCode.generate());
    await repository.save(attempt);

    await repository.deleteByEmail(attempt.email);
    const found = await repository.findByEmail(attempt.email);

    expect(found.isNone()).toBe(true);
  });

  it('overwrites the previous attempt when a new one is created for the same email', async () => {
    const email = Email.create('test@example.com');
    const user = User.create(email, 'Test User');
    await userRepository.save(user);
    const firstAttempt = LoginAttempt.create(email, OTPCode.generate());
    const secondAttempt = LoginAttempt.create(email, OTPCode.generate());

    await repository.save(firstAttempt);
    await repository.save(secondAttempt);
    const found = await repository.findByEmail(email);

    expect(found.getOrThrow().otpCode.equals(secondAttempt.otpCode)).toBe(true);
  });
});
