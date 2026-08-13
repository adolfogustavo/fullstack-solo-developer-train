import { DeleteUserUseCase } from '../../../application/DeleteUserUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/InMemoryUserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';

describe('The DeleteUserUseCase', () => {
  it('deletes the specified user', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.reconstitute(
      Id.create('user-1'),
      Email.create('alice@example.com'),
      'Alice',
      UserRole.default(),
      new Date()
    );
    await repository.create(user);
    const useCase = new DeleteUserUseCase(repository);

    await useCase.execute('user-1');

    const remaining = await repository.findAll();
    expect(remaining).toHaveLength(0);
  });

  it('does not throw when the user does not exist', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new DeleteUserUseCase(repository);

    await expect(useCase.execute('non-existent')).resolves.toBeUndefined();
  });
});
