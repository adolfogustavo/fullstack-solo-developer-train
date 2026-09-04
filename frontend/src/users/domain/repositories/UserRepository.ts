import { Maybe } from '@app/common/src/Maybe';
import { Criteria } from '@app/common/src/criteria/Criteria';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import { User } from '../entities/User';
import { Id } from '../../../shared/domain/value-objects/Id';

export interface UserRepository {
  create(user: User): Promise<void>;
  update(user: User): Promise<void>;
  findById(id: Id): Promise<Maybe<User>>;
  findAll(): Promise<User[]>;
  matching(criteria: Criteria): Promise<PaginatedResult<User>>;
  delete(id: Id): Promise<void>;
}
