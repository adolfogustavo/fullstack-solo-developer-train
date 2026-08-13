import { UserRepository } from '../domain/repositories/UserRepository';
import { Id } from '../../shared/domain/value-objects/Id';
import { DomainError } from '../../shared/domain/DomainError';

export class DeleteUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userId: string): Promise<void> {
    const id = Id.create(userId);
    const maybeUser = await this.userRepository.findById(id);
    maybeUser.getOrThrow(DomainError.createNotFound('User not found'));
    await this.userRepository.delete(id);
  }
}
