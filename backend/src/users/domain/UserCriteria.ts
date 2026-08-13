import { DomainError } from '../../shared/domain/DomainError';
import { UserCriteriaDTO } from '@app/common/src/api/contracts/users';

export class UserCriteria {
  private constructor(
    private readonly search: string | undefined,
    private readonly role: string | undefined,
    private readonly page: number,
    private readonly limit: number,
    private readonly orderDirection: 'asc' | 'desc'
  ) {}

  static create(params: {
    search?: string;
    role?: string;
    page: number;
    limit: number;
    orderDirection: 'asc' | 'desc';
  }): UserCriteria {
    if (params.page < 1) {
      throw DomainError.createValidation('Page must be at least 1');
    }
    if (params.limit < 1 || params.limit > 100) {
      throw DomainError.createValidation('Limit must be between 1 and 100');
    }
    return new UserCriteria(params.search, params.role, params.page, params.limit, params.orderDirection);
  }

  static defaults(): UserCriteria {
    return new UserCriteria(undefined, undefined, 1, 10, 'desc');
  }

  withPage(page: number): UserCriteria {
    return UserCriteria.create({
      search: this.search,
      role: this.role,
      page,
      limit: this.limit,
      orderDirection: this.orderDirection,
    });
  }

  withSearch(search: string): UserCriteria {
    return UserCriteria.create({
      search,
      role: this.role,
      page: 1,
      limit: this.limit,
      orderDirection: this.orderDirection,
    });
  }

  withRole(role: string): UserCriteria {
    return UserCriteria.create({
      search: this.search,
      role,
      page: 1,
      limit: this.limit,
      orderDirection: this.orderDirection,
    });
  }

  offset(): number {
    return (this.page - 1) * this.limit;
  }

  getSearch(): string | undefined {
    return this.search;
  }

  getRole(): string | undefined {
    return this.role;
  }

  getPage(): number {
    return this.page;
  }

  getLimit(): number {
    return this.limit;
  }

  getOrderDirection(): 'asc' | 'desc' {
    return this.orderDirection;
  }

  toPrimitives(): UserCriteriaDTO {
    const result: UserCriteriaDTO = {
      page: this.page,
      limit: this.limit,
      orderDirection: this.orderDirection,
    };
    if (this.search !== undefined) {
      result.search = this.search;
    }
    if (this.role !== undefined) {
      result.role = this.role;
    }
    return result;
  }
}
