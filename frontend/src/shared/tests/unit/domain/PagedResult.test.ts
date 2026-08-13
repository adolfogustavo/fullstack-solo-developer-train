import { PagedResult } from '../../../domain/PagedResult';

describe('The PagedResult', () => {
  it('computes totalPages with remainder', () => {
    const result = PagedResult.create({ items: [], total: 25, page: 1, limit: 10 });

    expect(result.totalPages).toBe(3);
  });

  it('computes totalPages with zero results', () => {
    const result = PagedResult.create({ items: [], total: 0, page: 1, limit: 10 });

    expect(result.totalPages).toBe(0);
  });

  it('indicates next page exists when not on last page', () => {
    const result = PagedResult.create({ items: [], total: 30, page: 1, limit: 10 });

    expect(result.hasNextPage).toBe(true);
  });

  it('indicates no next page on last page', () => {
    const result = PagedResult.create({ items: [], total: 30, page: 3, limit: 10 });

    expect(result.hasNextPage).toBe(false);
  });

  it('indicates no previous page on first page', () => {
    const result = PagedResult.create({ items: [], total: 30, page: 1, limit: 10 });

    expect(result.hasPrevPage).toBe(false);
  });

  it('indicates previous page exists on subsequent pages', () => {
    const result = PagedResult.create({ items: [], total: 30, page: 2, limit: 10 });

    expect(result.hasPrevPage).toBe(true);
  });
});
