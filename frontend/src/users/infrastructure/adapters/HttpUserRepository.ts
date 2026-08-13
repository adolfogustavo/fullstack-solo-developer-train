import type { UserRepository } from '../../domain/repositories/UserRepository';
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';
import { UserRole } from '../../domain/value-objects/UserRole';
import { Id } from '../../../shared/domain/value-objects/Id';
import { Maybe } from '@app/common/src/Maybe';
import { AuthenticatedHttpClient } from '../../../shared/infrastructure/http/AuthenticatedHttpClient';
import { ApiRoutes } from '@app/common/src/api/routes';
import type { UserDTO } from '@app/common/src/api/contracts/users';

export class HttpUserRepository implements UserRepository {
  constructor(private authenticatedClient: AuthenticatedHttpClient) {}

  async create(user: User): Promise<void> {
    const primitives = user.toPrimitives();
    await this.authenticatedClient.post<UserDTO>(ApiRoutes.Users.Create, {
      email: primitives.email,
      name: primitives.name,
    });
  }

  async update(user: User): Promise<void> {
    const primitives = user.toPrimitives();
    const path = ApiRoutes.Users.Role.replace(':id', primitives.id);
    await this.authenticatedClient.patch<UserDTO>(path, { role: primitives.role });
  }

  async findById(id: Id): Promise<Maybe<User>> {
    const users = await this.findAll();
    return Maybe.fromNullable(users.find((u) => u.id.equals(id)));
  }

  async findAll(): Promise<User[]> {
    const dtos = await this.authenticatedClient.get<UserDTO[]>(ApiRoutes.Users.List);
    return dtos.map((dto) => this.toDomain(dto));
  }

  async delete(id: Id): Promise<void> {
    const path = ApiRoutes.Users.Delete.replace(':id', id.value);
    await this.authenticatedClient.delete<void>(path);
  }

  private toDomain(dto: UserDTO): User {
    return User.reconstitute(Id.create(dto.id), Email.create(dto.email), dto.name ?? '', UserRole.create(dto.role));
  }
}
