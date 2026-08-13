import { InMemoryUserRepository } from '../../../../../users/domain/repositories/UserRepository';
import { User } from '../../../../../users/domain/entities/User';
import { Email } from '../../../../../users/domain/value-objects/Email';

describe('The InMemoryUserRepository', () => {
  it('creates and retrieves user by email', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.create(Email.create('test@example.com'), 'John Doe');

    await repository.save(user);
    const found = await repository.findByEmail(user.email);

    expect(found.isSome()).toBe(true);
    expect(found.getOrThrow().id.equals(user.id)).toBe(true);
  });

  it('indicates absence when user does not exist', async () => {
    const repository = new InMemoryUserRepository();
    const email = Email.create('nonexistent@example.com');

    const found = await repository.findByEmail(email);

    expect(found.isNone()).toBe(true);
  });

  it('updates existing user by email', async () => {
    const repository = new InMemoryUserRepository();
    const email = Email.create('test@example.com');
    const user1 = User.create(email, 'John');
    const user2 = User.create(email, 'Jane');

    await repository.save(user1);
    await repository.save(user2);
    const found = await repository.findByEmail(email);

    expect(found.getOrThrow().id.equals(user2.id)).toBe(true);
  });

  it('lists all persisted users', async () => {
    const repository = new InMemoryUserRepository();
    await repository.save(User.create(Email.create('a@example.com'), 'Alice'));
    await repository.save(User.create(Email.create('b@example.com'), 'Bob'));

    const users = await repository.findAll();

    expect(users).toHaveLength(2);
  });

  it('deletes user by id', async () => {
    const repository = new InMemoryUserRepository();
    const user = User.create(Email.create('test@example.com'), 'John');
    await repository.save(user);

    await repository.delete(user.id);
    const found = await repository.findByEmail(user.email);

    expect(found.isNone()).toBe(true);
  });
});
