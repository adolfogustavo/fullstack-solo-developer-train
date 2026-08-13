import { UserCriteria } from '../../../domain/UserCriteria';

describe('The UserCriteria', () => {
  it('creates with defaults', () => {
    const criteria = UserCriteria.defaults();

    const primitives = criteria.toPrimitives();

    expect(primitives).toEqual({
      page: 1,
      limit: 10,
      orderDirection: 'desc',
    });
  });

  it('creates with specific parameters', () => {
    const criteria = UserCriteria.create({
      search: 'john',
      role: 'admin',
      page: 2,
      limit: 20,
      orderDirection: 'asc',
    });

    const primitives = criteria.toPrimitives();

    expect(primitives).toEqual({
      search: 'john',
      role: 'admin',
      page: 2,
      limit: 20,
      orderDirection: 'asc',
    });
  });

  it('rejects page less than 1', () => {
    expect(() => UserCriteria.create({ page: 0, limit: 10, orderDirection: 'desc' })).toThrow();
  });

  it('rejects limit greater than 100', () => {
    expect(() => UserCriteria.create({ page: 1, limit: 101, orderDirection: 'desc' })).toThrow();
  });

  it('returns new instance with updated search and resets page to 1', () => {
    const criteria = UserCriteria.create({ page: 3, limit: 10, orderDirection: 'desc' });

    const updated = criteria.withSearch('new term');

    expect(updated.toPrimitives().search).toBe('new term');
    expect(updated.toPrimitives().page).toBe(1);
  });

  it('returns new instance with updated role and resets page to 1', () => {
    const criteria = UserCriteria.create({ page: 3, limit: 10, orderDirection: 'desc' });

    const updated = criteria.withRole('admin');

    expect(updated.toPrimitives().role).toBe('admin');
    expect(updated.toPrimitives().page).toBe(1);
  });

  it('computes offset from page and limit', () => {
    const criteria = UserCriteria.create({ page: 3, limit: 10, orderDirection: 'desc' });

    expect(criteria.offset()).toBe(20);
  });
});
