import { DeleteUserUseCase } from '../../../application/DeleteUserUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/UserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';

describe('The DeleteUserUseCase', () => {
  it('deletes existing user', async () => {
    const userRepository = new InMemoryUserRepository();
    const user = User.create(Email.create('test@example.com'), 'John');
    await userRepository.save(user);
    const useCase = new DeleteUserUseCase(userRepository);

    await useCase.execute(user.id.value);

    const found = await userRepository.findById(user.id);
    expect(found.isNone()).toBe(true);
  });

  it('fails when user not found', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new DeleteUserUseCase(userRepository);

    await expect(useCase.execute('non-existent')).rejects.toThrow('User not found');
  });
});
