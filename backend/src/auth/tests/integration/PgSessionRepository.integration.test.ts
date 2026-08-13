import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '../../../shared/infrastructure/database/schema';
import { PgSessionRepository } from '../../infrastructure/adapters/PgSessionRepository';
import { PgUserRepository } from '../../../users/infrastructure/adapters/PgUserRepository';
import { Session } from '../../domain/entities/Session';
import { User } from '../../../users/domain/entities/User';
import { Email } from '../../../users/domain/value-objects/Email';

import { RefreshToken } from '../../domain/value-objects/RefreshToken';
import path from 'path';

describe('The PgSessionRepository', () => {
  let client: PGlite;
  let db: ReturnType<typeof drizzle<typeof schema>>;
  let repository: PgSessionRepository;
  let userRepository: PgUserRepository;

  beforeAll(async () => {
    client = new PGlite();
    db = drizzle(client, { schema });
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, '../../../shared/infrastructure/database/migrations'),
    });
    repository = new PgSessionRepository(db);
    userRepository = new PgUserRepository(db);
  });

  afterAll(async () => {
    await client.close();
  });

  beforeEach(async () => {
    await db.delete(schema.sessions);
    await db.delete(schema.loginAttempts);
    await db.delete(schema.users);
  });

  it('persists a session and finds it by refresh token', async () => {
    const user = User.create(Email.create('test@example.com'), 'Test User');
    await userRepository.save(user);
    const refreshToken = RefreshToken.create('refresh-token-123');
    const session = Session.create(user.id, refreshToken);

    await repository.save(session);
    const found = await repository.findByRefreshToken(refreshToken);

    expect(found.isSome()).toBe(true);
    expect(found.getOrThrow().id.equals(session.id)).toBe(true);
  });

  it('finds a session by user identifier', async () => {
    const user = User.create(Email.create('test@example.com'), 'Test User');
    await userRepository.save(user);
    const session = Session.create(user.id, RefreshToken.create('token'));

    await repository.save(session);
    const found = await repository.findByUserId(user.id);

    expect(found.isSome()).toBe(true);
    expect(found.getOrThrow().userId.equals(user.id)).toBe(true);
  });

  it('removes a session for a given user', async () => {
    const user = User.create(Email.create('test@example.com'), 'Test User');
    await userRepository.save(user);
    const session = Session.create(user.id, RefreshToken.create('token'));
    await repository.save(session);

    await repository.deleteByUserId(user.id);
    const found = await repository.findByUserId(user.id);

    expect(found.isNone()).toBe(true);
  });

  it('removes a session by its refresh token', async () => {
    const user = User.create(Email.create('test@example.com'), 'Test User');
    await userRepository.save(user);
    const refreshToken = RefreshToken.create('token-to-delete');
    const session = Session.create(user.id, refreshToken);
    await repository.save(session);

    await repository.deleteByRefreshToken(refreshToken);
    const found = await repository.findByRefreshToken(refreshToken);

    expect(found.isNone()).toBe(true);
  });

  it('indicates absence when session not found', async () => {
    const found = await repository.findByRefreshToken(RefreshToken.create('non-existent'));

    expect(found.isNone()).toBe(true);
  });
});
