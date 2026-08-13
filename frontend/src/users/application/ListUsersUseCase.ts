import type { UserRepository } from '../domain/repositories/UserRepository';
import type { UserDTO } from './UserDTO';
import { UserDTOMapper } from './UserDTOMapper';

export class ListUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(): Promise<UserDTO[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => UserDTOMapper.toDTO(user));
  }
}
