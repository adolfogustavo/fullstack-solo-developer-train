import { Maybe } from '@app/common/src/Maybe';
import { filterUsers } from '../../../application/filterUsers';
import type { UserDTO } from '../../../application/UserDTO';

describe('The filterUsers', () => {
  const users: UserDTO[] = [
    {
      id: '1',
      email: 'alice@example.com',
      name: 'Alice Smith',
      displayName: 'Alice Smith',
      role: 'admin',
      isAdmin: true,
    },
    { id: '2', email: 'bob@example.com', name: 'Bob Jones', displayName: 'Bob Jones', role: 'member', isAdmin: false },
    {
      id: '3',
      email: 'carol@test.com',
      name: 'Carol White',
      displayName: 'Carol White',
      role: 'member',
      isAdmin: false,
    },
    { id: '4', email: 'dave@example.com', name: 'Dave Brown', displayName: 'Dave Brown', role: 'admin', isAdmin: true },
  ];

  it('includes all users when no filters are applied', () => {
    const result = filterUsers(users, { searchText: '', role: Maybe.none() });
    expect(result).toEqual(users);
  });

  it('filters by email search text', () => {
    const result = filterUsers(users, { searchText: 'alice', role: Maybe.none() });
    expect(result).toHaveLength(1);
    expect(result[0].email).toBe('alice@example.com');
  });

  it('filters by name search text', () => {
    const result = filterUsers(users, { searchText: 'jones', role: Maybe.none() });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Bob Jones');
  });

  it('filters case-insensitively', () => {
    const result = filterUsers(users, { searchText: 'CAROL', role: Maybe.none() });
    expect(result).toHaveLength(1);
    expect(result[0].email).toBe('carol@test.com');
  });

  it('filters by admin role', () => {
    const result = filterUsers(users, { searchText: '', role: Maybe.some('admin') });
    expect(result).toHaveLength(2);
    expect(result.every((u) => u.role === 'admin')).toBe(true);
  });

  it('filters by member role', () => {
    const result = filterUsers(users, { searchText: '', role: Maybe.some('member') });
    expect(result).toHaveLength(2);
    expect(result.every((u) => u.role === 'member')).toBe(true);
  });

  it('combines search text and role filter', () => {
    const result = filterUsers(users, { searchText: 'example', role: Maybe.some('admin') });
    expect(result).toHaveLength(2);
    expect(result[0].email).toBe('alice@example.com');
    expect(result[1].email).toBe('dave@example.com');
  });

  it('excludes all users when search text matches none', () => {
    const result = filterUsers(users, { searchText: 'nonexistent', role: Maybe.none() });
    expect(result).toHaveLength(0);
  });

  it('excludes all users when combined filters match none', () => {
    const result = filterUsers(users, { searchText: 'carol', role: Maybe.some('admin') });
    expect(result).toHaveLength(0);
  });

  it('handles an empty users list', () => {
    const result = filterUsers([], { searchText: 'test', role: Maybe.none() });
    expect(result).toHaveLength(0);
  });
});
