import type { UserRepository } from '../domain/repositories/UserRepository';
import { User } from '../domain/entities/User';
import { Email } from '../domain/value-objects/Email';
import type { UserDTO } from './UserDTO';
import { UserDTOMapper } from './UserDTOMapper';

export class CreateUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(email: string, name: string): Promise<UserDTO> {
    const user = User.create(Email.create(email), name);
    await this.userRepository.create(user);
    return UserDTOMapper.toDTO(user);
  }
}
