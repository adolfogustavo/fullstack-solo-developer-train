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

  it('rejects limit less than 1', () => {
    expect(() => UserCriteria.create({ page: 1, limit: 0, orderDirection: 'desc' })).toThrow();
  });

  it('rejects limit greater than 100', () => {
    expect(() => UserCriteria.create({ page: 1, limit: 101, orderDirection: 'desc' })).toThrow();
  });

  it('returns new instance with updated page', () => {
    const original = UserCriteria.defaults();

    const updated = original.withPage(3);

    expect(updated.toPrimitives().page).toBe(3);
    expect(original.toPrimitives().page).toBe(1);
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

  it('computes offset for first page as 0', () => {
    const criteria = UserCriteria.defaults();

    expect(criteria.offset()).toBe(0);
  });

  it('omits undefined search and role from primitives', () => {
    const criteria = UserCriteria.defaults();

    const primitives = criteria.toPrimitives();

    expect(primitives).not.toHaveProperty('search');
    expect(primitives).not.toHaveProperty('role');
  });
});
