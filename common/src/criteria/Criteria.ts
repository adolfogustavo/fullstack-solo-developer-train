import type { Filters } from './Filters';
import type { Order } from './Order';

export class Criteria {
  private constructor(
    readonly filters: Filters,
    readonly order: Order,
    readonly page: number,
    readonly pageSize: number
  ) {}

  static create(filters: Filters, order: Order, page?: number, pageSize?: number): Criteria {
    return new Criteria(filters, order, Criteria.normalizePage(page), Criteria.normalizePageSize(pageSize));
  }

  private static normalizePage(page?: number): number {
    const defaultPage = 1;
    if (!Number.isInteger(page) || (page as number) < 1) {
      return defaultPage;
    }
    return page as number;
  }

  private static normalizePageSize(pageSize?: number): number {
    const defaultPageSize = 20;
    const maxPageSize = 100;
    if (!Number.isInteger(pageSize) || (pageSize as number) < 1) {
      return defaultPageSize;
    }
    return Math.min(pageSize as number, maxPageSize);
  }
}
