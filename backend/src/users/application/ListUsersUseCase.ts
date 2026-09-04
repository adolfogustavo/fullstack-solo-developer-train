import { Criteria } from '@app/common/src/criteria/Criteria';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import { UserRepository } from '../domain/repositories/UserRepository';
import { UserDTO } from './UserDTO';

export class ListUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(criteria: Criteria): Promise<PaginatedResult<UserDTO>> {
    const result = await this.userRepository.matching(criteria);
    return {
      data: result.data.map((user) => user.toPrimitives()),
      pagination: result.pagination,
    };
  }
}
