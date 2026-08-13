export class PagedResult<T> {
  readonly totalPages: number;
  readonly hasNextPage: boolean;
  readonly hasPrevPage: boolean;

  private constructor(
    readonly items: T[],
    readonly total: number,
    readonly page: number,
    readonly limit: number
  ) {
    this.totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    this.hasNextPage = page < this.totalPages;
    this.hasPrevPage = page > 1;
  }

  static create<T>(params: { items: T[]; total: number; page: number; limit: number }): PagedResult<T> {
    return new PagedResult(params.items, params.total, params.page, params.limit);
  }
}
