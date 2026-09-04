import { Criteria } from '@app/common/src/criteria/Criteria';
import { Maybe } from '@app/common/src/Maybe';
import { ListUsersUseCase } from '../../../application/ListUsersUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/InMemoryUserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';

const noFilterCriteria = () => Criteria.create([], { orderBy: Maybe.none<string>(), orderType: 'NONE' });

describe('The ListUsersUseCase', () => {
  it('lists users matching the given criteria as DTOs', async () => {
    const repository = new InMemoryUserRepository();
    const alice = User.reconstitute(Id.create('user-1'), Email.create('alice@example.com'), 'Alice', UserRole.admin());
    const bob = User.reconstitute(Id.create('user-2'), Email.create('bob@example.com'), 'Bob', UserRole.default());
    await repository.create(alice);
    await repository.create(bob);
    const useCase = new ListUsersUseCase(repository);

    const result = await useCase.execute(noFilterCriteria());

    expect(result.data).toHaveLength(2);
    expect(result.data[0]).toEqual({
      id: 'user-1',
      email: 'alice@example.com',
      name: 'Alice',
      displayName: 'Alice',
      role: 'admin',
      isAdmin: true,
    });
  });

  it('provides empty data when no users match', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new ListUsersUseCase(repository);

    const result = await useCase.execute(noFilterCriteria());

    expect(result.data).toEqual([]);
  });

  it('reports pagination metadata alongside the users', async () => {
    const repository = new InMemoryUserRepository();
    await repository.create(User.create(Email.create('alice@example.com'), 'Alice'));
    const useCase = new ListUsersUseCase(repository);

    const result = await useCase.execute(noFilterCriteria());

    expect(result.pagination).toEqual({ page: 1, pageSize: 20, total: 1, totalPages: 1 });
  });
});
