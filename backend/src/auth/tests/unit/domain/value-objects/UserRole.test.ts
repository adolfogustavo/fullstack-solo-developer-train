import { UserRole } from '../../../../../users/domain/value-objects/UserRole';

describe('The UserRole', () => {
  it('accepts admin as valid role', () => {
    const role = UserRole.create('admin');

    expect(role.value).toBe('admin');
  });

  it('accepts member as valid role', () => {
    const role = UserRole.create('member');

    expect(role.value).toBe('member');
  });

  it('does not accept invalid role values', () => {
    expect(() => UserRole.create('superuser')).toThrow('Invalid role: superuser');
  });

  it('defaults to member', () => {
    const role = UserRole.default();

    expect(role.value).toBe('member');
  });

  it('creates admin role via factory method', () => {
    const role = UserRole.admin();

    expect(role.isAdmin()).toBe(true);
  });

  it('identifies non-admin role', () => {
    const role = UserRole.default();

    expect(role.isAdmin()).toBe(false);
  });

  it('considers two roles with same value as equal', () => {
    const role1 = UserRole.create('admin');
    const role2 = UserRole.create('admin');

    expect(role1.equals(role2)).toBe(true);
  });
});
