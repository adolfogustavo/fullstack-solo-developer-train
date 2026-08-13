import { UserRepository } from '../domain/repositories/UserRepository';
import { UserCriteria } from '../domain/UserCriteria';
import { PagedResponseDTO, UserDTO } from '@app/common/src/api/contracts/users';

export class SearchUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(params: {
    search?: string;
    role?: string;
    page?: number;
    limit?: number;
    orderDirection?: 'asc' | 'desc';
  }): Promise<PagedResponseDTO<UserDTO>> {
    const criteria = UserCriteria.create({
      search: params.search,
      role: params.role,
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      orderDirection: params.orderDirection ?? 'desc',
    });

    const result = await this.userRepository.findBy(criteria);

    return {
      items: result.items.map((user) => user.toPrimitives()),
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    };
  }
}
