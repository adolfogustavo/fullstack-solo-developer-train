import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { Criteria } from '@app/common/src/criteria/Criteria';
import { Maybe } from '@app/common/src/Maybe';
import * as schema from '../../../shared/infrastructure/database/schema';
import { PgUserRepository } from '../../infrastructure/adapters/PgUserRepository';
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';
import { UserRole } from '../../domain/value-objects/UserRole';
import { Id } from '../../../shared/domain/value-objects/Id';
import path from 'path';

const noOrder = () => ({ orderBy: Maybe.none<string>(), orderType: 'NONE' as const });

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

  describe('matching', () => {
    it('filters by the search pseudo-field across email or name', async () => {
      await repository.save(User.create(Email.create('alice@example.com'), 'Alice Smith'));
      await repository.save(User.create(Email.create('bob@example.com'), 'Bob Jones'));
      const criteria = Criteria.create([{ field: 'search', operator: 'CONTAINS', value: 'smith' }], noOrder());

      const result = await repository.matching(criteria);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].email.value).toBe('alice@example.com');
    });

    it('filters by exact role match', async () => {
      await repository.save(User.create(Email.create('admin@example.com'), 'Admin', UserRole.admin()));
      await repository.save(User.create(Email.create('member@example.com'), 'Member'));
      const criteria = Criteria.create([{ field: 'role', operator: 'EQUAL', value: 'admin' }], noOrder());

      const result = await repository.matching(criteria);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].isAdmin()).toBe(true);
    });

    it('orders by the requested field and direction, defaulting to email ascending', async () => {
      await repository.save(User.create(Email.create('charlie@example.com'), 'Charlie'));
      await repository.save(User.create(Email.create('alice@example.com'), 'Alice'));
      await repository.save(User.create(Email.create('bob@example.com'), 'Bob'));

      const defaultOrderResult = await repository.matching(Criteria.create([], noOrder()));
      const descendingByNameResult = await repository.matching(
        Criteria.create([], { orderBy: Maybe.some('name'), orderType: 'DESC' })
      );

      expect(defaultOrderResult.data.map((user) => user.email.value)).toEqual([
        'alice@example.com',
        'bob@example.com',
        'charlie@example.com',
      ]);
      expect(descendingByNameResult.data.map((user) => user.getName())).toEqual(['Charlie', 'Bob', 'Alice']);
    });

    it('paginates results and computes total/totalPages via a matching count', async () => {
      for (let index = 0; index < 25; index++) {
        await repository.save(User.create(Email.create(`user${index}@example.com`), `User ${index}`));
      }
      const criteria = Criteria.create([], noOrder(), 2, 10);

      const result = await repository.matching(criteria);

      expect(result.data).toHaveLength(10);
      expect(result.pagination).toEqual({ page: 2, pageSize: 10, total: 25, totalPages: 3 });
    });
  });
});
