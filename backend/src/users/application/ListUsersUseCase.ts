import { UserRepository } from '../domain/repositories/UserRepository';
import { UserDTO } from './UserDTO';

export class ListUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(): Promise<UserDTO[]> {
    const users = await this.userRepository.findAll();
    return users.map((user) => user.toPrimitives());
  }
}
