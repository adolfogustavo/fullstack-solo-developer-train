import type { PaginatedResult } from '../../criteria/PaginatedResult';

export interface UserDTO {
  id: string;
  email: string;
  name?: string;
  role: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
}

export interface ListUsersQuery {
  search?: string;
  role?: string;
  orderBy?: string;
  orderType?: string;
  page?: string;
  pageSize?: string;
}

export type ListUsersResponse = PaginatedResult<UserDTO>;
