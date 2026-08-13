import { ListUsersUseCase } from '../../../application/ListUsersUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/UserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';

describe('The ListUsersUseCase', () => {
  it('lists all users', async () => {
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(User.create(Email.create('a@example.com'), 'Alice'));
    await userRepository.save(User.create(Email.create('b@example.com'), 'Bob'));
    const useCase = new ListUsersUseCase(userRepository);

    const result = await useCase.execute();

    expect(result).toHaveLength(2);
    expect(result[0].role).toBe('member');
  });

  it('provides empty list when no users exist', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new ListUsersUseCase(userRepository);

    const result = await useCase.execute();

    expect(result).toHaveLength(0);
  });
});
