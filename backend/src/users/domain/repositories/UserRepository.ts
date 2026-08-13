import { Maybe } from '@app/common/src/Maybe';
import { User } from '../entities/User';
import { Email } from '../value-objects/Email';
import { Id } from '../../../shared/domain/value-objects/Id';
import { UserCriteria } from '../UserCriteria';
import { PagedResult } from '../../../shared/domain/PagedResult';

export interface UserRepository {
  save(user: User): Promise<void>;
  findByEmail(email: Email): Promise<Maybe<User>>;
  findById(id: Id): Promise<Maybe<User>>;
  findAll(): Promise<User[]>;
  findBy(criteria: UserCriteria): Promise<PagedResult<User>>;
  delete(id: Id): Promise<void>;
}

export class InMemoryUserRepository implements UserRepository {
  private users: Map<string, User> = new Map();

  async save(user: User): Promise<void> {
    this.users.set(user.email.value, user);
  }

  async findByEmail(email: Email): Promise<Maybe<User>> {
    const user = this.users.get(email.value);
    return Maybe.fromNullable(user);
  }

  async findById(id: Id): Promise<Maybe<User>> {
    const user = Array.from(this.users.values()).find((u) => u.id.equals(id));
    return Maybe.fromNullable(user);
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
    const direction = criteria.getOrderDirection();
    filtered.sort((a, b) => {
      const diff = a.getCreatedAt().getTime() - b.getCreatedAt().getTime();
      return direction === 'asc' ? diff : -diff;
    });
    const total = filtered.length;
    const items = filtered.slice(criteria.offset(), criteria.offset() + criteria.getLimit());
    return PagedResult.create({ items, total, page: criteria.getPage(), limit: criteria.getLimit() });
  }

  async delete(id: Id): Promise<void> {
    const user = Array.from(this.users.entries()).find(([, u]) => u.id.equals(id));
    if (user) {
      this.users.delete(user[0]);
    }
  }
}
