import { Maybe } from '@app/common/src/Maybe';
import { User } from '../entities/User';
import { Id } from '../../../shared/domain/value-objects/Id';
import type { UserCriteria } from '../UserCriteria';
import type { PagedResult } from '../../../shared/domain/PagedResult';

export interface UserRepository {
  create(user: User): Promise<void>;
  update(user: User): Promise<void>;
  findById(id: Id): Promise<Maybe<User>>;
  findAll(): Promise<User[]>;
  findBy(criteria: UserCriteria): Promise<PagedResult<User>>;
  delete(id: Id): Promise<void>;
}
