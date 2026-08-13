import type { ProfileRepository } from '../../domain/repositories/ProfileRepository';
import { User } from '../../../users/domain/entities/User';
import { Email } from '../../../users/domain/value-objects/Email';
import { UserRole } from '../../../users/domain/value-objects/UserRole';
import { Id } from '../../../shared/domain/value-objects/Id';
import { AuthenticatedHttpClient } from '../../../shared/infrastructure/http/AuthenticatedHttpClient';
import { ApiRoutes } from '@app/common/src/api/routes';
import type { UserDTO } from '@app/common/src/api/contracts/users';

export class HttpProfileRepository implements ProfileRepository {
  constructor(private authenticatedClient: AuthenticatedHttpClient) {}

  async getProfile(): Promise<User> {
    const dto = await this.authenticatedClient.get<UserDTO>(ApiRoutes.Profile.Me);
    return User.reconstitute(
      Id.create(dto.id),
      Email.create(dto.email),
      dto.name ?? '',
      UserRole.create(dto.role),
      new Date(dto.createdAt)
    );
  }

  async updateProfile(name: string): Promise<User> {
    const dto = await this.authenticatedClient.patch<UserDTO>(ApiRoutes.Profile.Me, { name });
    return User.reconstitute(
      Id.create(dto.id),
      Email.create(dto.email),
      dto.name ?? '',
      UserRole.create(dto.role),
      new Date(dto.createdAt)
    );
  }
}
