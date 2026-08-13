import { ListUsersUseCase } from '../../../application/ListUsersUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/InMemoryUserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';

describe('The ListUsersUseCase', () => {
  it('returns all users as DTOs', async () => {
    const repository = new InMemoryUserRepository();
    const alice = User.reconstitute(
      Id.create('user-1'),
      Email.create('alice@example.com'),
      'Alice',
      UserRole.admin(),
      new Date()
    );
    const bob = User.reconstitute(
      Id.create('user-2'),
      Email.create('bob@example.com'),
      'Bob',
      UserRole.default(),
      new Date()
    );
    await repository.create(alice);
    await repository.create(bob);
    const useCase = new ListUsersUseCase(repository);

    const result = await useCase.execute();

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      id: 'user-1',
      email: 'alice@example.com',
      name: 'Alice',
      displayName: 'Alice',
      role: 'admin',
      isAdmin: true,
    });
    expect(result[1]).toMatchObject({
      id: 'user-2',
      email: 'bob@example.com',
      name: 'Bob',
      displayName: 'Bob',
      role: 'member',
      isAdmin: false,
    });
  });

  it('returns an empty list when no users exist', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new ListUsersUseCase(repository);

    const result = await useCase.execute();

    expect(result).toEqual([]);
  });
});
