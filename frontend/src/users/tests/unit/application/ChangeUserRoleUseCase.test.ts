import { ChangeUserRoleUseCase } from '../../../application/ChangeUserRoleUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/InMemoryUserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';

describe('The ChangeUserRoleUseCase', () => {
  it('changes the role of a user and returns the updated DTO', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.reconstitute(
      Id.create('user-1'),
      Email.create('alice@example.com'),
      'Alice',
      UserRole.default(),
      new Date()
    );
    await repository.create(user);
    const useCase = new ChangeUserRoleUseCase(repository);

    const result = await useCase.execute('user-1', 'admin');

    expect(result.id).toBe('user-1');
    expect(result.email).toBe('alice@example.com');
    expect(result.role).toBe('admin');
  });

  it('fails when the user does not exist', async () => {
    const repository = new InMemoryUserRepository();
    const useCase = new ChangeUserRoleUseCase(repository);

    await expect(useCase.execute('non-existent', 'admin')).rejects.toThrow();
  });
});
