import { UserRepository } from '../domain/repositories/UserRepository';
import { User } from '../domain/entities/User';
import { Email } from '../domain/value-objects/Email';
import { UserRole } from '../domain/value-objects/UserRole';
import { DomainError } from '../../shared/domain/DomainError';
import { UserDTO } from './UserDTO';

export class CreateUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(email: string, name: string, role?: string): Promise<UserDTO> {
    const emailVO = Email.create(email);
    const existingUser = await this.userRepository.findByEmail(emailVO);
    if (existingUser.isSome()) {
      throw DomainError.createValidation('User with this email already exists');
    }
    const userRole = role ? UserRole.create(role) : UserRole.default();
    const user = User.create(emailVO, name, userRole);
    await this.userRepository.save(user);
    return user.toPrimitives();
  }
}
