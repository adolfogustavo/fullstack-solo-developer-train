import { Maybe } from '@app/common/src/Maybe';
import { User } from '../entities/User';
import { Id } from '../../../shared/domain/value-objects/Id';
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

  async delete(id: Id): Promise<void> {
    this.users.delete(id.value);
  }
}
