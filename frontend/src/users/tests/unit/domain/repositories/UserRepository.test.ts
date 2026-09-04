import { Criteria } from '@app/common/src/criteria/Criteria';
import { Maybe } from '@app/common/src/Maybe';
import { InMemoryUserRepository } from '../../../../domain/repositories/InMemoryUserRepository';
import { User } from '../../../../domain/entities/User';
import { Email } from '../../../../domain/value-objects/Email';
import { UserRole } from '../../../../domain/value-objects/UserRole';

const noOrder = () => ({ orderBy: Maybe.none<string>(), orderType: 'NONE' as const });

describe('The InMemoryUserRepository matching', () => {
  describe('search and role filtering', () => {
    it('matches users whose email or name contains the search term, case-insensitively', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.create(User.create(Email.create('alice@example.com'), 'Alice Smith'));
      await userRepository.create(User.create(Email.create('bob@example.com'), 'Bob Jones'));
      const criteria = Criteria.create([{ field: 'search', operator: 'CONTAINS', value: 'SMITH' }], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].getName()).toBe('Alice Smith');
    });

    it('matches users with the exact role', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.create(User.create(Email.create('admin@example.com'), 'Admin', UserRole.admin()));
      await userRepository.create(User.create(Email.create('member@example.com'), 'Member'));
      const criteria = Criteria.create([{ field: 'role', operator: 'EQUAL', value: 'admin' }], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].getRole().value).toBe('admin');
    });

    it('returns every user when no filters are provided', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.create(User.create(Email.create('alice@example.com'), 'Alice Smith'));
      await userRepository.create(User.create(Email.create('bob@example.com'), 'Bob Jones'));
      const criteria = Criteria.create([], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(2);
    });
  });

  describe('sorting and pagination', () => {
    it('sorts ascending by email by default and paginates the result', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.create(User.create(Email.create('charlie@example.com'), 'Charlie'));
      await userRepository.create(User.create(Email.create('alice@example.com'), 'Alice'));
      await userRepository.create(User.create(Email.create('bob@example.com'), 'Bob'));
      const criteria = Criteria.create([], noOrder(), 1, 2);

      const result = await userRepository.matching(criteria);

      expect(result.data.map((user) => user.email.value)).toEqual(['alice@example.com', 'bob@example.com']);
      expect(result.pagination).toEqual({ page: 1, pageSize: 2, total: 3, totalPages: 2 });
    });

    it('sorts descending by the requested field', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.create(User.create(Email.create('charlie@example.com'), 'Charlie'));
      await userRepository.create(User.create(Email.create('alice@example.com'), 'Alice'));
      const criteria = Criteria.create([], { orderBy: Maybe.some('name'), orderType: 'DESC' });

      const result = await userRepository.matching(criteria);

      expect(result.data.map((user) => user.getName())).toEqual(['Charlie', 'Alice']);
    });
  });
});
