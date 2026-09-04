import { Maybe } from '@app/common/src/Maybe';
import { Criteria } from '@app/common/src/criteria/Criteria';
import type { Filter } from '@app/common/src/criteria/Filter';
import type { Order } from '@app/common/src/criteria/Order';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import { UserFilterField } from '@app/common/src/criteria/UserFilterField';
import { UserOrderField } from '@app/common/src/criteria/UserOrderField';
import { User } from '../entities/User';
import { Email } from '../value-objects/Email';
import { Id } from '../../../shared/domain/value-objects/Id';

export interface UserRepository {
  save(user: User): Promise<void>;
  findByEmail(email: Email): Promise<Maybe<User>>;
  findById(id: Id): Promise<Maybe<User>>;
  findAll(): Promise<User[]>;
  matching(criteria: Criteria): Promise<PaginatedResult<User>>;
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

  async matching(criteria: Criteria): Promise<PaginatedResult<User>> {
    const filtered = this.applyFilters(Array.from(this.users.values()), criteria.filters);
    const ordered = this.applyOrder(filtered, criteria.order);
    return this.paginate(ordered, criteria.page, criteria.pageSize);
  }

  async delete(id: Id): Promise<void> {
    const user = Array.from(this.users.entries()).find(([, u]) => u.id.equals(id));
    if (user) {
      this.users.delete(user[0]);
    }
  }

  private applyFilters(users: User[], filters: Filter[]): User[] {
    return filters.reduce((matched, filter) => matched.filter((user) => this.matchesFilter(user, filter)), users);
  }

  private matchesFilter(user: User, filter: Filter): boolean {
    if (filter.field === UserFilterField.Search) {
      return this.matchesSearch(user, filter.value);
    }
    if (filter.field === UserFilterField.Role) {
      return user.getRole().value === filter.value;
    }
    return true;
  }

  private matchesSearch(user: User, term: string): boolean {
    const normalizedTerm = term.toLowerCase();
    return (
      user.email.value.toLowerCase().includes(normalizedTerm) || user.getName().toLowerCase().includes(normalizedTerm)
    );
  }

  private applyOrder(users: User[], order: Order): User[] {
    const field = order.orderBy.getOrElse(UserOrderField.Email);
    const direction = order.orderType === 'DESC' ? -1 : 1;
    return [...users].sort(
      (a, b) => direction * this.orderableValue(a, field).localeCompare(this.orderableValue(b, field))
    );
  }

  private orderableValue(user: User, field: string): string {
    if (field === UserOrderField.Name) {
      return user.getName();
    }
    if (field === UserOrderField.Role) {
      return user.getRole().value;
    }
    return user.email.value;
  }

  private paginate(users: User[], page: number, pageSize: number): PaginatedResult<User> {
    const total = users.length;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    const data = users.slice(start, start + pageSize);
    return { data, pagination: { page, pageSize, total, totalPages } };
  }
}
