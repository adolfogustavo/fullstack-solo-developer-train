import { User } from '../../../domain/entities/User';
import { Email } from '../../../domain/value-objects/Email';
import { UserRole } from '../../../domain/value-objects/UserRole';
import { Id } from '../../../../shared/domain/value-objects/Id';

describe('The User entity createdAt', () => {
  it('includes createdAt when created', () => {
    const user = User.create(Email.create('test@example.com'), 'Test');

    const primitives = user.toPrimitives();

    expect(primitives.createdAt).toBeDefined();
    expect(typeof primitives.createdAt).toBe('string');
  });

  it('preserves createdAt when reconstituted', () => {
    const createdAt = new Date('2025-01-15T10:00:00.000Z');
    const user = User.reconstitute(
      Id.create('123'),
      Email.create('test@example.com'),
      'Test',
      UserRole.default(),
      createdAt
    );

    const primitives = user.toPrimitives();

    expect(primitives.createdAt).toBe('2025-01-15T10:00:00.000Z');
  });

  it('serializes createdAt as ISO 8601 string', () => {
    const user = User.create(Email.create('test@example.com'), 'Test');

    const primitives = user.toPrimitives();

    expect(() => new Date(primitives.createdAt)).not.toThrow();
    expect(new Date(primitives.createdAt).toISOString()).toBe(primitives.createdAt);
  });
});
