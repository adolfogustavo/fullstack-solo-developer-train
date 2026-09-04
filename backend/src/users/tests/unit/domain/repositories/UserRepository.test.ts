import { Criteria } from '@app/common/src/criteria/Criteria';
import { Maybe } from '@app/common/src/Maybe';
import { InMemoryUserRepository } from '../../../../domain/repositories/UserRepository';
import { User } from '../../../../domain/entities/User';
import { Email } from '../../../../domain/value-objects/Email';
import { UserRole } from '../../../../domain/value-objects/UserRole';

const noOrder = () => ({ orderBy: Maybe.none<string>(), orderType: 'NONE' as const });

describe('The InMemoryUserRepository matching', () => {
  describe('search filtering', () => {
    it('matches users whose email contains the search term', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.save(User.create(Email.create('alice@example.com'), 'Alice Smith'));
      await userRepository.save(User.create(Email.create('bob@example.com'), 'Bob Jones'));
      const criteria = Criteria.create([{ field: 'search', operator: 'CONTAINS', value: 'alice' }], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].email.value).toBe('alice@example.com');
    });

    it('matches users whose name contains the search term, case-insensitively', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.save(User.create(Email.create('alice@example.com'), 'Alice Smith'));
      await userRepository.save(User.create(Email.create('bob@example.com'), 'Bob Jones'));
      const criteria = Criteria.create([{ field: 'search', operator: 'CONTAINS', value: 'SMITH' }], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].getName()).toBe('Alice Smith');
    });

    it('returns every user when no search filter is provided', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.save(User.create(Email.create('alice@example.com'), 'Alice Smith'));
      await userRepository.save(User.create(Email.create('bob@example.com'), 'Bob Jones'));
      const criteria = Criteria.create([], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(2);
    });
  });

  describe('role filtering', () => {
    it('matches users with the exact role', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.save(User.create(Email.create('admin@example.com'), 'Admin', UserRole.admin()));
      await userRepository.save(User.create(Email.create('member@example.com'), 'Member'));
      const criteria = Criteria.create([{ field: 'role', operator: 'EQUAL', value: 'admin' }], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(1);
      expect(result.data[0].getRole().value).toBe('admin');
    });

    it('returns users of any role when no role filter is provided', async () => {
      const userRepository = new InMemoryUserRepository();
      await userRepository.save(User.create(Email.create('admin@example.com'), 'Admin', UserRole.admin()));
      await userRepository.save(User.create(Email.create('member@example.com'), 'Member'));
      const criteria = Criteria.create([], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(2);
    });
  });

  describe('sorting', () => {
    const seedThreeUsers = async (userRepository: InMemoryUserRepository) => {
      await userRepository.save(User.create(Email.create('charlie@example.com'), 'Charlie', UserRole.admin()));
      await userRepository.save(User.create(Email.create('alice@example.com'), 'Alice'));
      await userRepository.save(User.create(Email.create('bob@example.com'), 'Bob'));
    };

    it('sorts ascending by email when no order field is provided', async () => {
      const userRepository = new InMemoryUserRepository();
      await seedThreeUsers(userRepository);
      const criteria = Criteria.create([], noOrder());

      const result = await userRepository.matching(criteria);

      expect(result.data.map((user) => user.email.value)).toEqual([
        'alice@example.com',
        'bob@example.com',
        'charlie@example.com',
      ]);
    });

    it('sorts ascending by name', async () => {
      const userRepository = new InMemoryUserRepository();
      await seedThreeUsers(userRepository);
      const criteria = Criteria.create([], { orderBy: Maybe.some('name'), orderType: 'ASC' });

      const result = await userRepository.matching(criteria);

      expect(result.data.map((user) => user.getName())).toEqual(['Alice', 'Bob', 'Charlie']);
    });

    it('sorts descending by role', async () => {
      const userRepository = new InMemoryUserRepository();
      await seedThreeUsers(userRepository);
      const criteria = Criteria.create([], { orderBy: Maybe.some('role'), orderType: 'DESC' });

      const result = await userRepository.matching(criteria);

      expect(result.data.map((user) => user.getRole().value)).toEqual(['member', 'member', 'admin']);
    });
  });

  describe('pagination', () => {
    const seedUsers = async (userRepository: InMemoryUserRepository, count: number) => {
      for (let index = 0; index < count; index++) {
        await userRepository.save(User.create(Email.create(`user${index}@example.com`), `User ${index}`));
      }
    };

    it('returns only the requested page of results', async () => {
      const userRepository = new InMemoryUserRepository();
      await seedUsers(userRepository, 25);
      const criteria = Criteria.create([], noOrder(), 2, 10);

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(10);
    });

    it('reports the total and total pages for the full result set', async () => {
      const userRepository = new InMemoryUserRepository();
      await seedUsers(userRepository, 25);
      const criteria = Criteria.create([], noOrder(), 1, 10);

      const result = await userRepository.matching(criteria);

      expect(result.pagination.total).toBe(25);
      expect(result.pagination.totalPages).toBe(3);
    });

    it('returns an empty page with correct metadata beyond the last page', async () => {
      const userRepository = new InMemoryUserRepository();
      await seedUsers(userRepository, 25);
      const criteria = Criteria.create([], noOrder(), 4, 10);

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(0);
      expect(result.pagination.total).toBe(25);
      expect(result.pagination.totalPages).toBe(3);
    });
  });

  describe('combined filtering, sorting, and pagination', () => {
    it('applies search, role, order, and pagination together', async () => {
      const userRepository = new InMemoryUserRepository();
      for (let index = 0; index < 15; index++) {
        await userRepository.save(
          User.create(Email.create(`admin${index}@example.com`), `Test Admin ${index}`, UserRole.admin())
        );
      }
      for (let index = 0; index < 10; index++) {
        await userRepository.save(User.create(Email.create(`member${index}@example.com`), `Test Member ${index}`));
      }
      const criteria = Criteria.create(
        [
          { field: 'search', operator: 'CONTAINS', value: 'test' },
          { field: 'role', operator: 'EQUAL', value: 'admin' },
        ],
        { orderBy: Maybe.some('name'), orderType: 'ASC' },
        1,
        10
      );

      const result = await userRepository.matching(criteria);

      expect(result.data).toHaveLength(10);
      expect(result.data.every((user) => user.getRole().value === 'admin')).toBe(true);
      expect(result.data[0].getName()).toBe('Test Admin 0');
      expect(result.pagination.total).toBe(15);
      expect(result.pagination.totalPages).toBe(2);
    });
  });
});
