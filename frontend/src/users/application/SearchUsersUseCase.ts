import type { UserRepository } from '../domain/repositories/UserRepository';
import type { UserCriteria } from '../domain/UserCriteria';
import type { UserDTO } from './UserDTO';
import { UserDTOMapper } from './UserDTOMapper';
import type { PagedResult } from '../../shared/domain/PagedResult';

export interface SearchUsersResult {
  items: UserDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export class SearchUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(criteria: UserCriteria): Promise<SearchUsersResult> {
    const result: PagedResult<import('../domain/entities/User').User> = await this.userRepository.findBy(criteria);
    return {
      items: result.items.map((user) => UserDTOMapper.toDTO(user)),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage,
    };
  }
}
