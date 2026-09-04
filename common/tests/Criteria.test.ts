import { Criteria } from '../src/criteria/Criteria';
import { Maybe } from '../src/Maybe';

describe('The Criteria', () => {
  const noFilters = () => [];
  const noOrder = () => ({ orderBy: Maybe.none<string>(), orderType: 'NONE' as const });

  describe('page defaulting', () => {
    it('defaults page to 1 when not provided', () => {
      const criteria = Criteria.create(noFilters(), noOrder());

      expect(criteria.page).toBe(1);
    });

    it('defaults page to 1 when given a non-positive value', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), 0);

      expect(criteria.page).toBe(1);
    });

    it('defaults page to 1 when given a non-numeric value', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), Number.NaN);

      expect(criteria.page).toBe(1);
    });

    it('keeps a valid page as provided', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), 3);

      expect(criteria.page).toBe(3);
    });
  });

  describe('pageSize defaulting', () => {
    it('defaults pageSize to the system default when not provided', () => {
      const criteria = Criteria.create(noFilters(), noOrder());

      expect(criteria.pageSize).toBe(20);
    });

    it('defaults pageSize to the system default when given a non-positive value', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), 1, 0);

      expect(criteria.pageSize).toBe(20);
    });

    it('defaults pageSize to the system default when given a non-numeric value', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), 1, Number.NaN);

      expect(criteria.pageSize).toBe(20);
    });

    it('keeps a valid pageSize as provided', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), 1, 5);

      expect(criteria.pageSize).toBe(5);
    });
  });

  describe('pageSize clamping', () => {
    it('clamps pageSize to the maximum allowed value when exceeded', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), 1, 500);

      expect(criteria.pageSize).toBe(100);
    });

    it('keeps a pageSize equal to the maximum allowed value', () => {
      const criteria = Criteria.create(noFilters(), noOrder(), 1, 100);

      expect(criteria.pageSize).toBe(100);
    });
  });
});
