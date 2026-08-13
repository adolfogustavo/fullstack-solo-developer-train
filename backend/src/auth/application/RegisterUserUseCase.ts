import { UserRepository } from '../../users/domain/repositories/UserRepository';
import { User } from '../../users/domain/entities/User';
import { Email } from '../../users/domain/value-objects/Email';
import { DomainError } from '../../shared/domain/DomainError';
import { UserDTO } from '../../users/application/UserDTO';

export class RegisterUserUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(email: string, name: string): Promise<UserDTO> {
    const emailVO = Email.create(email);
    const existingUser = await this.userRepository.findByEmail(emailVO);
    if (existingUser.isSome()) {
      throw DomainError.createValidation('User with this email already exists');
    }
    const user = User.create(emailVO, name);
    await this.userRepository.save(user);
    return user.toPrimitives();
  }
}
