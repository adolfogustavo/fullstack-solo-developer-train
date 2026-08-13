import { User } from '../../../../../users/domain/entities/User';
import { Email } from '../../../../../users/domain/value-objects/Email';
import { UserRole } from '../../../../../users/domain/value-objects/UserRole';
import { Id } from '../../../../../shared/domain/value-objects/Id';

describe('The User', () => {
  it('assigns unique id when created', () => {
    const email = Email.create('test@example.com');
    const name = 'John Doe';

    const user = User.create(email, name);

    expect(user.email.equals(email)).toBe(true);
    expect(user.getName()).toBe(name);
    expect(user.id).toBeDefined();
  });

  it('creates user with default member role', () => {
    const user = User.create(Email.create('test@example.com'), 'John');

    expect(user.getRole().value).toBe('member');
    expect(user.isAdmin()).toBe(false);
  });

  it('creates user with specified role', () => {
    const user = User.create(Email.create('test@example.com'), 'Admin', UserRole.admin());

    expect(user.isAdmin()).toBe(true);
  });

  it('preserves id when reconstituted', () => {
    const id = Id.create('user-123');
    const email = Email.create('test@example.com');

    const user = User.reconstitute(id, email, 'John Doe', UserRole.default(), new Date());

    expect(user.id.equals(id)).toBe(true);
    expect(user.getName()).toBe('John Doe');
  });

  it('considers two users with same id as equal', () => {
    const id = Id.create('user-123');
    const user1 = User.reconstitute(id, Email.create('test@example.com'), 'John', UserRole.default(), new Date());
    const user2 = User.reconstitute(id, Email.create('other@example.com'), 'Jane', UserRole.default(), new Date());

    expect(user1.equals(user2)).toBe(true);
  });

  it('changes role', () => {
    const user = User.create(Email.create('test@example.com'), 'John');

    user.changeRole(UserRole.admin());

    expect(user.isAdmin()).toBe(true);
  });

  it('can be converted to primitives', () => {
    const id = Id.create('user-123');
    const createdAt = new Date('2025-01-15T10:00:00.000Z');
    const user = User.reconstitute(id, Email.create('test@example.com'), 'John Doe', UserRole.default(), createdAt);

    const primitives = user.toPrimitives();

    expect(primitives).toEqual({
      id: 'user-123',
      email: 'test@example.com',
      name: 'John Doe',
      role: 'member',
      createdAt: '2025-01-15T10:00:00.000Z',
    });
  });
});
