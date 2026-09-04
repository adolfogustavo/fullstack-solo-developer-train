import { Maybe } from '@app/common/src/Maybe';
import { buildUsersCriteria } from '../../../application/buildUsersCriteria';

describe('The buildUsersCriteria', () => {
  it('builds an empty filter set when no search text or role filter is provided', () => {
    const criteria = buildUsersCriteria({ searchText: '', roleFilter: Maybe.none(), page: 1 });

    expect(criteria.filters).toEqual([]);
  });

  it('adds a search filter when search text is provided', () => {
    const criteria = buildUsersCriteria({ searchText: 'alice', roleFilter: Maybe.none(), page: 1 });

    expect(criteria.filters).toContainEqual({ field: 'search', operator: 'CONTAINS', value: 'alice' });
  });

  it('adds a role filter when a role is selected', () => {
    const criteria = buildUsersCriteria({ searchText: '', roleFilter: Maybe.some('admin'), page: 1 });

    expect(criteria.filters).toContainEqual({ field: 'role', operator: 'EQUAL', value: 'admin' });
  });

  it('carries the requested page through to the criteria', () => {
    const criteria = buildUsersCriteria({ searchText: '', roleFilter: Maybe.none(), page: 3 });

    expect(criteria.page).toBe(3);
  });

  it('defaults to no ordering when orderBy is not provided', () => {
    const criteria = buildUsersCriteria({ searchText: '', roleFilter: Maybe.none(), page: 1 });

    expect(criteria.order.orderBy.isNone()).toBe(true);
    expect(criteria.order.orderType).toBe('NONE');
  });

  it('carries the requested order through to the criteria', () => {
    const criteria = buildUsersCriteria({
      searchText: '',
      roleFilter: Maybe.none(),
      page: 1,
      orderBy: Maybe.some('name'),
      orderType: 'DESC',
    });

    expect(criteria.order.orderBy.getOrThrow()).toBe('name');
    expect(criteria.order.orderType).toBe('DESC');
  });
});
