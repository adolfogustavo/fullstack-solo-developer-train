export interface UserDTO {
  id: string;
  email: string;
  name?: string;
  role: string;
  createdAt: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
}

export interface UserCriteriaDTO {
  search?: string;
  role?: string;
  page: number;
  limit: number;
  orderDirection: 'asc' | 'desc';
}

export interface PagedResponseDTO<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
