import { ChangeUserRoleUseCase } from '../../../application/ChangeUserRoleUseCase';
import { InMemoryUserRepository } from '../../../domain/repositories/UserRepository';
import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';

describe('The ChangeUserRoleUseCase', () => {
  it('changes user role from member to admin', async () => {
    const userRepository = new InMemoryUserRepository();
    const user = User.create(Email.create('test@example.com'), 'John');
    await userRepository.save(user);
    const useCase = new ChangeUserRoleUseCase(userRepository);

    const result = await useCase.execute(user.id.value, 'admin');

    expect(result.role).toBe('admin');
  });

  it('changes user role from admin to member', async () => {
    const userRepository = new InMemoryUserRepository();
    const user = User.create(Email.create('test@example.com'), 'John');
    user.changeRole(UserRole.admin());
    await userRepository.save(user);
    const useCase = new ChangeUserRoleUseCase(userRepository);

    const result = await useCase.execute(user.id.value, 'member');

    expect(result.role).toBe('member');
  });

  it('fails when user not found', async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new ChangeUserRoleUseCase(userRepository);

    await expect(useCase.execute('non-existent', 'admin')).rejects.toThrow('User not found');
  });

  it('does not accept invalid role', async () => {
    const userRepository = new InMemoryUserRepository();
    const user = User.create(Email.create('test@example.com'), 'John');
    await userRepository.save(user);
    const useCase = new ChangeUserRoleUseCase(userRepository);

    await expect(useCase.execute(user.id.value, 'superuser')).rejects.toThrow('Invalid role: superuser');
  });
});
