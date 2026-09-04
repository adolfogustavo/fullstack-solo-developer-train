import type { UserRepository } from '../../domain/repositories/UserRepository';
import { User } from '../../domain/entities/User';
import { Email } from '../../domain/value-objects/Email';
import { UserRole } from '../../domain/value-objects/UserRole';
import { Id } from '../../../shared/domain/value-objects/Id';
import { Maybe } from '@app/common/src/Maybe';
import { Criteria } from '@app/common/src/criteria/Criteria';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import { AuthenticatedHttpClient } from '../../../shared/infrastructure/http/AuthenticatedHttpClient';
import { ApiRoutes } from '@app/common/src/api/routes';
import type { ListUsersResponse } from '@app/common/src/api/contracts/users';
import type { UserDTO } from '@app/common/src/api/contracts/users';
import { UserFilterField } from '@app/common/src/criteria/UserFilterField';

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
    const response = await this.authenticatedClient.get<ListUsersResponse>(ApiRoutes.Users.List);
    return response.data.map((dto) => this.toDomain(dto));
  }

  async matching(criteria: Criteria): Promise<PaginatedResult<User>> {
    const response = await this.authenticatedClient.get<ListUsersResponse>(
      `${ApiRoutes.Users.List}?${this.toQueryString(criteria)}`
    );
    return {
      data: response.data.map((dto) => this.toDomain(dto)),
      pagination: response.pagination,
    };
  }

  private toQueryString(criteria: Criteria): string {
    const params = new URLSearchParams();
    criteria.filters
      .filter((filter) => filter.field === UserFilterField.Search || filter.field === UserFilterField.Role)
      .forEach((filter) => params.set(filter.field, filter.value));
    if (criteria.order.orderBy.isSome()) {
      params.set('orderBy', criteria.order.orderBy.getOrThrow());
      params.set('orderType', criteria.order.orderType);
    }
    params.set('page', String(criteria.page));
    params.set('pageSize', String(criteria.pageSize));
    return params.toString();
  }

  async delete(id: Id): Promise<void> {
    const path = ApiRoutes.Users.Delete.replace(':id', id.value);
    await this.authenticatedClient.delete<void>(path);
  }

  private toDomain(dto: UserDTO): User {
    return User.reconstitute(Id.create(dto.id), Email.create(dto.email), dto.name ?? '', UserRole.create(dto.role));
  }
}
