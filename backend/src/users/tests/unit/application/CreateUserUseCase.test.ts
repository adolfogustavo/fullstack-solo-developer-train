import { CreateUserUseCase } from '../../../application/CreateUserUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/UserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';

describe('The CreateUserUseCase', () => {
  it('creates user with specified role', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCase(userRepository);

    const result = await useCase.execute('test@example.com', 'John Doe', 'admin');

    expect(result.email).toBe('test@example.com');
    expect(result.name).toBe('John Doe');
    expect(result.role).toBe('admin');
  });

  it('creates user with member role by default', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCase(userRepository);

    const result = await useCase.execute('test@example.com', 'John Doe');

    expect(result.role).toBe('member');
  });

  it('does not allow duplicate email', async () => {
    const userRepository = new InMemoryUserRepository();
    await userRepository.save(User.create(Email.create('test@example.com'), 'Existing'));
    const useCase = new CreateUserUseCase(userRepository);

    await expect(useCase.execute('test@example.com', 'John Doe')).rejects.toThrow(
      'User with this email already exists'
    );
  });

  it('does not accept invalid role', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCase(userRepository);

    await expect(useCase.execute('test@example.com', 'John', 'superuser')).rejects.toThrow('Invalid role: superuser');
  });
});
