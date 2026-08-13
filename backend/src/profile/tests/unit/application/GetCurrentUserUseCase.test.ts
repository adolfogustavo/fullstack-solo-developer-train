import { GetCurrentUserUseCase } from '../../../application/GetCurrentUserUseCase';
import { InMemoryUserRepository } from '../../../../users/domain/repositories/UserRepository';
import { User } from '../../../../users/domain/entities/User';
import { Email } from '../../../../users/domain/value-objects/Email';

describe('The GetCurrentUserUseCase', () => {
  it('provides user profile for valid user id', async () => {
    const user = User.create(Email.create('test@example.com'), 'Test User');
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(user);
    const useCase = new GetCurrentUserUseCase(userRepository);

    const result = await useCase.execute(user.id.value);

    expect(result).toMatchObject({
      id: user.id.value,
      email: 'test@example.com',
      name: 'Test User',
      role: 'member',
    });
    expect(result.createdAt).toBeDefined();
  });

  it('fails when user does not exist', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new GetCurrentUserUseCase(userRepository);

    await expect(useCase.execute('non-existent-id')).rejects.toThrow('User not found');
  });
});
