import { User } from '../../../../users/domain/entities/User';
import { Email } from '../../../../users/domain/value-objects/Email';
import { UserRole } from '../../../../users/domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';
import { InMemoryProfileRepository } from '../../../domain/repositories/ProfileRepository';

describe('The InMemoryProfileRepository', () => {
  it('returns the configured user on getProfile', async () => {
    const user = User.reconstitute(
      Id.create('user-1'),
      Email.create('test@example.com'),
      'Test User',
      UserRole.default(),
      new Date()
    );
    const repository = new InMemoryProfileRepository(user);

    const result = await repository.getProfile();

    expect(result.id.value).toBe('user-1');
    expect(result.email.value).toBe('test@example.com');
    expect(result.getName()).toBe('Test User');
  });

  it('updates the name and returns the updated user', async () => {
    const user = User.reconstitute(
      Id.create('user-1'),
      Email.create('test@example.com'),
      'Old Name',
      UserRole.default(),
      new Date()
    );
    const repository = new InMemoryProfileRepository(user);

    const result = await repository.updateProfile('New Name');

    expect(result.getName()).toBe('New Name');
    expect(result.id.value).toBe('user-1');
    expect(result.email.value).toBe('test@example.com');
  });
});
