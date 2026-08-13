import { InMemoryUserRepository } from '../../../domain/repositories/UserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { UserCriteria } from '../../../domain/UserCriteria';

function createUser(email: string, name: string, role?: UserRole, createdAt?: Date): User {
  const user = User.create(Email.create(email), name, role);
  if (createdAt) {
    return User.reconstitute(user.id, user.email, name, role ?? UserRole.default(), createdAt);
  }
  return user;
}

describe('The InMemoryUserRepository findBy', () => {
  it('finds users by search text in email', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(createUser('john@example.com', 'John'));
    await repository.save(createUser('jane@example.com', 'Jane'));

    const result = await repository.findBy(
      UserCriteria.create({ search: 'john', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].email.value).toBe('john@example.com');
  });

  it('finds users by search text in name (case-insensitive)', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(createUser('a@example.com', 'Alice'));
    await repository.save(createUser('b@example.com', 'Bob'));

    const result = await repository.findBy(
      UserCriteria.create({ search: 'alice', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].getName()).toBe('Alice');
  });

  it('finds users by role', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(createUser('admin@example.com', 'Admin', UserRole.admin()));
    await repository.save(createUser('member@example.com', 'Member'));

    const result = await repository.findBy(
      UserCriteria.create({ role: 'admin', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].isAdmin()).toBe(true);
  });

  it('combines search and role filters with AND logic', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(createUser('admin1@example.com', 'Admin One', UserRole.admin()));
    await repository.save(createUser('admin2@example.com', 'Admin Two', UserRole.admin()));
    await repository.save(createUser('member@example.com', 'Member One'));

    const result = await repository.findBy(
      UserCriteria.create({ search: 'one', role: 'admin', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0].email.value).toBe('admin1@example.com');
  });

  it('paginates results', async () => {
    const repository = new InMemoryUserRepository();
    for (let i = 1; i <= 25; i++) {
      await repository.save(createUser(`user${i}@example.com`, `User ${i}`));
    }

    const result = await repository.findBy(UserCriteria.create({ page: 1, limit: 10, orderDirection: 'desc' }));

    expect(result.items).toHaveLength(10);
    expect(result.total).toBe(25);
  });

  it('returns remaining items on last page', async () => {
    const repository = new InMemoryUserRepository();
    for (let i = 1; i <= 25; i++) {
      await repository.save(createUser(`user${i}@example.com`, `User ${i}`));
    }

    const result = await repository.findBy(UserCriteria.create({ page: 3, limit: 10, orderDirection: 'desc' }));

    expect(result.items).toHaveLength(5);
    expect(result.total).toBe(25);
  });

  it('orders by createdAt descending', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(createUser('old@example.com', 'Old', undefined, new Date('2025-01-01')));
    await repository.save(createUser('new@example.com', 'New', undefined, new Date('2025-06-01')));

    const result = await repository.findBy(UserCriteria.create({ page: 1, limit: 10, orderDirection: 'desc' }));

    expect(result.items[0].email.value).toBe('new@example.com');
    expect(result.items[1].email.value).toBe('old@example.com');
  });

  it('orders by createdAt ascending', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(createUser('old@example.com', 'Old', undefined, new Date('2025-01-01')));
    await repository.save(createUser('new@example.com', 'New', undefined, new Date('2025-06-01')));

    const result = await repository.findBy(UserCriteria.create({ page: 1, limit: 10, orderDirection: 'asc' }));

    expect(result.items[0].email.value).toBe('old@example.com');
    expect(result.items[1].email.value).toBe('new@example.com');
  });

  it('returns empty result when no users match', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(createUser('test@example.com', 'Test'));

    const result = await repository.findBy(
      UserCriteria.create({ search: 'nonexistent', page: 1, limit: 10, orderDirection: 'desc' })
    );

    expect(result.items).toHaveLength(0);
    expect(result.total).toBe(0);
  });
});
