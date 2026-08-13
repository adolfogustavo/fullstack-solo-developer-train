import type { UserRepository } from '../domain/repositories/UserRepository';
import { Id } from '../../shared/domain/value-objects/Id';
import { UserRole } from '../domain/value-objects/UserRole';
import { DomainError } from '../../shared/domain/DomainError';
import type { UserDTO } from './UserDTO';
import { UserDTOMapper } from './UserDTOMapper';

export class ChangeUserRoleUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userId: string, role: string): Promise<UserDTO> {
    const maybeUser = await this.userRepository.findById(Id.create(userId));
    const user = maybeUser.getOrThrow(DomainError.createNotFound(`User ${userId} not found`));
    user.changeRole(UserRole.create(role));
    await this.userRepository.update(user);
    return UserDTOMapper.toDTO(user);
  }
}
