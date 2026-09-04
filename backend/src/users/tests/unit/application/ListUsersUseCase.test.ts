import { Criteria } from '@app/common/src/criteria/Criteria';
import { Maybe } from '@app/common/src/Maybe';
import { ListUsersUseCase } from '../../../application/ListUsersUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/UserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';

const noFilterCriteria = () => Criteria.create([], { orderBy: Maybe.none<string>(), orderType: 'NONE' });

describe('The ListUsersUseCase', () => {
  it('lists users matching the given criteria', async () => {
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(User.create(Email.create('a@example.com'), 'Alice'));
    await userRepository.save(User.create(Email.create('b@example.com'), 'Bob'));
    const useCase = new ListUsersUseCase(userRepository);

    const result = await useCase.execute(noFilterCriteria());

    expect(result.data).toHaveLength(2);
    expect(result.data[0].role).toBe('member');
  });

  it('provides empty data when no users match', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new ListUsersUseCase(userRepository);

    const result = await useCase.execute(noFilterCriteria());

    expect(result.data).toHaveLength(0);
  });

  it('reports pagination metadata alongside the users', async () => {
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(User.create(Email.create('a@example.com'), 'Alice'));
    const useCase = new ListUsersUseCase(userRepository);

    const result = await useCase.execute(noFilterCriteria());

    expect(result.pagination).toEqual({ page: 1, pageSize: 20, total: 1, totalPages: 1 });
  });
});
