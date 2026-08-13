import { UpdateProfileUseCase } from '../../../application/UpdateProfileUseCase';
import { InMemoryProfileRepository } from '../../../domain/repositories/ProfileRepository';
import { User } from '../../../../users/domain/entities/User';
import { Email } from '../../../../users/domain/value-objects/Email';
import { UserRole } from '../../../../users/domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';

describe('The UpdateProfileUseCase', () => {
  it('returns updated user DTO', async () => {
    const user = User.reconstitute(
      Id.create('user-123'),
      Email.create('test@example.com'),
      'John Doe',
      UserRole.default(),
      new Date()
    );
    const repository = new InMemoryProfileRepository(user);
    const useCase = new UpdateProfileUseCase(repository);

    const result = await useCase.execute('Jane Doe');

    expect(result.id).toBe('user-123');
    expect(result.email).toBe('test@example.com');
    expect(result.name).toBe('Jane Doe');
  });
});
