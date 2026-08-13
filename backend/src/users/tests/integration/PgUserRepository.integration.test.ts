import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '../../../shared/infrastructure/database/schema';
import { PgUserRepository } from '../../infrastructure/adapters/PgUserRepository';
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';
import { UserRole } from '../../domain/value-objects/UserRole';
import { Id } from '../../../shared/domain/value-objects/Id';
import path from 'path';

describe('The PgUserRepository', () => {
  let client: PGlite;
  let db: ReturnType<typeof drizzle<typeof schema>>;
  let repository: PgUserRepository;

  beforeAll(async () => {
    client = new PGlite();
    db = drizzle(client, { schema });
    await migrate(db, {
      migrationsFolder: path.resolve(__dirname, '../../../shared/infrastructure/database/migrations'),
    });
    repository = new PgUserRepository(db);
  });

  afterAll(async () => {
    await client.close();
  });

  beforeEach(async () => {
    await db.delete(schema.users);
  });

  it('persists a user and finds them by email', async () => {
    const user = User.create(Email.create('test@example.com'), 'John Doe');

    await repository.save(user);
    const found = await repository.findByEmail(user.email);

    expect(found.isSome()).toBe(true);
    expect(found.getOrThrow().id.equals(user.id)).toBe(true);
  });

  it('finds a user by their identifier', async () => {
    const user = User.create(Email.create('findme@example.com'), 'Find Me');
    await repository.save(user);

    const found = await repository.findById(user.id);

    expect(found.isSome()).toBe(true);
    expect(found.getOrThrow().email.equals(user.email)).toBe(true);
  });

  it('indicates absence when searching by email for a non-existent user', async () => {
    const email = Email.create('nonexistent@example.com');

    const found = await repository.findByEmail(email);

    expect(found.isNone()).toBe(true);
  });

  it('indicates absence when searching by identifier for a non-existent user', async () => {
    const found = await repository.findById(Id.generate());

    expect(found.isNone()).toBe(true);
  });

  it('preserves identity when updating user name', async () => {
    const email = Email.create('test@example.com');
    const originalUser = User.create(email, 'John');

    await repository.save(originalUser);
    originalUser.updateName('Jane');
    await repository.save(originalUser);
    const found = await repository.findByEmail(email);

    expect(found.getOrThrow().getName()).toBe('Jane');
  });

  it('persists user role assignment', async () => {
    const user = User.create(Email.create('admin@example.com'), 'Admin', UserRole.admin());

    await repository.save(user);
    const found = await repository.findByEmail(user.email);

    expect(found.getOrThrow().isAdmin()).toBe(true);
  });

  it('lists all registered users', async () => {
    await repository.save(User.create(Email.create('a@example.com'), 'Alice'));
    await repository.save(User.create(Email.create('b@example.com'), 'Bob'));

    const users = await repository.findAll();

    expect(users).toHaveLength(2);
  });

  it('removes a user by identifier', async () => {
    const user = User.create(Email.create('delete@example.com'), 'Delete Me');
    await repository.save(user);

    await repository.delete(user.id);
    const found = await repository.findById(user.id);

    expect(found.isNone()).toBe(true);
  });
});
