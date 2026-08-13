import { Maybe } from '@app/common/src/Maybe';
import { User } from '../entities/User';
import { Id } from '../../../shared/domain/value-objects/Id';
import type { UserCriteria } from '../UserCriteria';
import { PagedResult } from '../../../shared/domain/PagedResult';
import type { UserRepository } from './UserRepository';

export class InMemoryUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();

  async create(user: User): Promise<void> {
    this.users.set(user.id.value, user);
  }

  async update(user: User): Promise<void> {
    this.users.set(user.id.value, user);
  }

  async findById(id: Id): Promise<Maybe<User>> {
    return Maybe.fromNullable(this.users.get(id.value));
  }

  async findAll(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async findBy(criteria: UserCriteria): Promise<PagedResult<User>> {
    let filtered = Array.from(this.users.values());
    const search = criteria.getSearch();
    if (search) {
      const lower = search.toLowerCase();
      filtered = filtered.filter(
        (u) => u.email.value.toLowerCase().includes(lower) || u.getName().toLowerCase().includes(lower)
      );
    }
    const role = criteria.getRole();
    if (role) {
      filtered = filtered.filter((u) => u.getRole().value === role);
    }
    const total = filtered.length;
    const items = filtered.slice(criteria.offset(), criteria.offset() + criteria.getLimit());
    return PagedResult.create({ items, total, page: criteria.getPage(), limit: criteria.getLimit() });
  }

  async delete(id: Id): Promise<void> {
    this.users.delete(id.value);
  }
}
