import { UserRepository } from '../domain/repositories/UserRepository';
import { UserRole } from '../domain/value-objects/UserRole';
import { Id } from '../../shared/domain/value-objects/Id';
import { DomainError } from '../../shared/domain/DomainError';
import { UserDTO } from './UserDTO';

export class ChangeUserRoleUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userId: string, role: string): Promise<UserDTO> {
    const newRole = UserRole.create(role);
    const id = Id.create(userId);
    const maybeUser = await this.userRepository.findById(id);
    const user = maybeUser.getOrThrow(DomainError.createNotFound('User not found'));
    user.changeRole(newRole);
    await this.userRepository.save(user);
    return user.toPrimitives();
  }
}
