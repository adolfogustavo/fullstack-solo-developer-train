import { Criteria } from '@app/common/src/criteria/Criteria';
import type { PaginatedResult } from '@app/common/src/criteria/PaginatedResult';
import type { UserRepository } from '../domain/repositories/UserRepository';
import type { UserDTO } from './UserDTO';
import { UserDTOMapper } from './UserDTOMapper';

export class ListUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(criteria: Criteria): Promise<PaginatedResult<UserDTO>> {
    const result = await this.userRepository.matching(criteria);
    return {
      data: result.data.map((user) => UserDTOMapper.toDTO(user)),
      pagination: result.pagination,
    };
  }
}
