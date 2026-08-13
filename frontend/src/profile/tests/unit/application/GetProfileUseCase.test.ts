import { GetProfileUseCase } from '../../../application/GetProfileUseCase';
import { InMemoryProfileRepository } from '../../../domain/repositories/ProfileRepository';
import { User } from '../../../../users/domain/entities/User';
import { Email } from '../../../../users/domain/value-objects/Email';
import { UserRole } from '../../../../users/domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';

describe('The GetProfileUseCase', () => {
  it('provides the authenticated user profile information', async () => {
    const user = User.reconstitute(
      Id.create('user-123'),
      Email.create('test@example.com'),
      'John Doe',
      UserRole.default(),
      new Date()
    );
    const repository = new InMemoryProfileRepository(user);
    const useCase = new GetProfileUseCase(repository);

    const profile = await useCase.execute();

    expect(profile.id).toBe('user-123');
    expect(profile.email).toBe('test@example.com');
    expect(profile.name).toBe('John Doe');
  });
});
