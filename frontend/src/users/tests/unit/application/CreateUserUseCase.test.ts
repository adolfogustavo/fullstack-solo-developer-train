import { CreateUserUseCase } from '../../../application/CreateUserUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/InMemoryUserRepository';

describe('The CreateUserUseCase', () => {
  it('creates a new user and returns a DTO', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCase(repository);

    const result = await useCase.execute('alice@example.com', 'Alice');

    expect(result.email).toBe('alice@example.com');
    expect(result.name).toBe('Alice');
    expect(result.role).toBe('member');
    expect(result.id).toBeDefined();
  });
});
