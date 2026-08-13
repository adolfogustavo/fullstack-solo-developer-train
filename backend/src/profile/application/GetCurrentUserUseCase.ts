import { UserRepository } from '../../users/domain/repositories/UserRepository';
import { Id } from '../../shared/domain/value-objects/Id';
import { DomainError } from '../../shared/domain/DomainError';
import { ProfileDTO } from './ProfileDTO';

export class GetCurrentUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userId: string): Promise<ProfileDTO> {
    const id = Id.create(userId);
    const maybeUser = await this.userRepository.findById(id);
    const user = maybeUser.getOrThrow(DomainError.createNotFound('User not found'));
    return user.toPrimitives();
  }
}
