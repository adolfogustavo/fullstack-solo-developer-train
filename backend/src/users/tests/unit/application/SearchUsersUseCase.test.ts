import { SearchUsersUseCase } from '../../../application/SearchUsersUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/UserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';

describe('The SearchUsersUseCase', () => {
  it('searches with default criteria', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(User.create(Email.create('a@example.com'), 'Alice'));
    await repository.save(User.create(Email.create('b@example.com'), 'Bob'));
    const useCase = new SearchUsersUseCase(repository);

    const result = await useCase.execute({});

    expect(result.items).toHaveLength(2);
    expect(result.page).toBe(1);
    expect(result.limit).toBe(10);
    expect(result.total).toBe(2);
    expect(result.totalPages).toBe(1);
  });

  it('searches with filters', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(User.create(Email.create('admin@test.com'), 'Admin', UserRole.admin()));
    await repository.save(User.create(Email.create('member@test.com'), 'Member'));
    const useCase = new SearchUsersUseCase(repository);

    const result = await useCase.execute({ search: 'admin', role: 'admin' });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].email).toBe('admin@test.com');
    expect(result.items[0].role).toBe('admin');
  });

  it('returns paginated response with createdAt', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(User.create(Email.create('a@example.com'), 'Alice'));
    const useCase = new SearchUsersUseCase(repository);

    const result = await useCase.execute({});

    expect(result.items[0].createdAt).toBeDefined();
  });

  it('throws validation error for invalid criteria', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new SearchUsersUseCase(repository);

    await expect(useCase.execute({ page: 0 })).rejects.toThrow();
  });
});
