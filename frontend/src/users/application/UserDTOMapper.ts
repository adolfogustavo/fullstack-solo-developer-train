import type { User } from '../domain/entities/User';
import type { UserDTO } from './UserDTO';

export class UserDTOMapper {
  static toDTO(user: User): UserDTO {
    const primitives = user.toPrimitives();
    return {
      id: primitives.id,
      email: primitives.email,
      name: primitives.name,
      displayName: user.displayName(),
      role: primitives.role,
      isAdmin: user.isAdmin(),
      createdAt: primitives.createdAt,
    };
  }
}
