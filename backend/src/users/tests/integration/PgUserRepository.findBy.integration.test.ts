import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from '../../../shared/infrastructure/database/schema';
import { PgUserRepository } from '../../infrastructure/adapters/PgUserRepository';
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';
import { UserRole } from '../../domain/value-objects/UserRole';
import { UserCriteria } from '../../domain/UserCriteria';
import { Id } from '../../../shared/domain/value-objects/Id';
import path from 'path';

describe('The PgUserRepository findBy', () => {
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

  function createUser(email: string, name: string, role?: UserRole, createdAt?: Date): User {
    const id = Id.generate();
    return User.reconstitute(id, Email.create(email), name, role ?? UserRole.default(), createdAt ?? new Date());
  }

  it('finds users matching search text in email', async () => {
    await repository.save(createUser('john@example.com', 'John'));
    await repository.save(createUser('jane@example.com', 'Jane'));

    const result = await repository.findBy(
      UserCriteria.create({ search: 'john', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].email.value).toBe('john@example.com');
    expect(result.total).toBe(1);
  });

  it('finds users matching search text in name (case-insensitive)', async () => {
    await repository.save(createUser('a@example.com', 'Alice'));
    await repository.save(createUser('b@example.com', 'Bob'));

    const result = await repository.findBy(
      UserCriteria.create({ search: 'ALICE', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].getName()).toBe('Alice');
  });

  it('finds users by role', async () => {
    await repository.save(createUser('admin@example.com', 'Admin', UserRole.admin()));
    await repository.save(createUser('member@example.com', 'Member'));

    const result = await repository.findBy(
      UserCriteria.create({ role: 'admin', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].isAdmin()).toBe(true);
    expect(result.total).toBe(1);
  });

  it('paginates results with correct total', async () => {
    for (let i = 1; i <= 15; i++) {
      await repository.save(createUser(`user${i}@example.com`, `User ${i}`));
    }

    const result = await repository.findBy(UserCriteria.create({ page: 2, limit: 10, orderDirection: 'desc' }));

    expect(result.items).toHaveLength(5);
    expect(result.total).toBe(15);
    expect(result.totalPages).toBe(2);
  });

  it('orders by createdAt descending', async () => {
    await repository.save(createUser('old@example.com', 'Old', undefined, new Date('2025-01-01')));
    await repository.save(createUser('new@example.com', 'New', undefined, new Date('2025-06-01')));

    const result = await repository.findBy(UserCriteria.create({ page: 1, limit: 10, orderDirection: 'desc' }));

    expect(result.items[0].email.value).toBe('new@example.com');
    expect(result.items[1].email.value).toBe('old@example.com');
  });

  it('orders by createdAt ascending', async () => {
    await repository.save(createUser('old@example.com', 'Old', undefined, new Date('2025-01-01')));
    await repository.save(createUser('new@example.com', 'New', undefined, new Date('2025-06-01')));

    const result = await repository.findBy(UserCriteria.create({ page: 1, limit: 10, orderDirection: 'asc' }));

    expect(result.items[0].email.value).toBe('old@example.com');
    expect(result.items[1].email.value).toBe('new@example.com');
  });

  it('returns empty result when no users match', async () => {
    await repository.save(createUser('test@example.com', 'Test'));

    const result = await repository.findBy(
      UserCriteria.create({ search: 'nonexistent', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(0);
    expect(result.total).toBe(0);
  });
});
