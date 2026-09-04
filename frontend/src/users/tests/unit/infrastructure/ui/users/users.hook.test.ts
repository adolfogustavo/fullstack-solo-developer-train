import { act, renderHook } from '@testing-library/react';
import { Maybe } from '@app/common/src/Maybe';
import { useUsersPanel } from '../../../../../infrastructure/ui/users/users.hook';

describe('The useUsersPanel', () => {
  it('starts on page 1', () => {
    const { result } = renderHook(() => useUsersPanel());

    expect(result.current.page).toBe(1);
  });

  it('advances to the next page', () => {
    const { result } = renderHook(() => useUsersPanel());

    act(() => result.current.nextPage());

    expect(result.current.page).toBe(2);
  });

  it('goes back to the previous page without going below 1', () => {
    const { result } = renderHook(() => useUsersPanel());

    act(() => result.current.previousPage());

    expect(result.current.page).toBe(1);
  });

  it('sets a specific page', () => {
    const { result } = renderHook(() => useUsersPanel());

    act(() => result.current.setPage(3));

    expect(result.current.page).toBe(3);
  });

  it('resets to page 1 when the search text changes', () => {
    const { result } = renderHook(() => useUsersPanel());
    act(() => result.current.setPage(3));

    act(() => result.current.setSearchText('alice'));

    expect(result.current.page).toBe(1);
  });

  it('resets to page 1 when the role filter changes', () => {
    const { result } = renderHook(() => useUsersPanel());
    act(() => result.current.setPage(3));

    act(() => result.current.setRoleFilter(Maybe.some('admin')));

    expect(result.current.page).toBe(1);
  });

  describe('search text', () => {
    it('updates the raw search text immediately', () => {
      const { result } = renderHook(() => useUsersPanel());

      act(() => result.current.setSearchText('alice'));

      expect(result.current.searchText).toBe('alice');
    });

    it('leaves the debounced search text unset until committed', () => {
      const { result } = renderHook(() => useUsersPanel());

      act(() => result.current.setSearchText('alice'));

      expect(result.current.debouncedSearchText).toBe('');
    });

    it('updates the debounced search text when committed', () => {
      const { result } = renderHook(() => useUsersPanel());

      act(() => result.current.commitSearchText('alice'));

      expect(result.current.debouncedSearchText).toBe('alice');
    });
  });

  describe('column sorting', () => {
    it('starts with no sort applied', () => {
      const { result } = renderHook(() => useUsersPanel());

      expect(result.current.orderBy.isNone()).toBe(true);
      expect(result.current.orderType).toBe('NONE');
    });

    it('sorts ascending by a field on first click', () => {
      const { result } = renderHook(() => useUsersPanel());

      act(() => result.current.toggleSort('name'));

      expect(result.current.orderBy.getOrThrow()).toBe('name');
      expect(result.current.orderType).toBe('ASC');
    });

    it('toggles to descending when clicking the same field again', () => {
      const { result } = renderHook(() => useUsersPanel());
      act(() => result.current.toggleSort('name'));

      act(() => result.current.toggleSort('name'));

      expect(result.current.orderType).toBe('DESC');
    });

    it('switches to ascending on a different field', () => {
      const { result } = renderHook(() => useUsersPanel());
      act(() => result.current.toggleSort('name'));
      act(() => result.current.toggleSort('name'));

      act(() => result.current.toggleSort('role'));

      expect(result.current.orderBy.getOrThrow()).toBe('role');
      expect(result.current.orderType).toBe('ASC');
    });

    it('resets to page 1 when sorting changes', () => {
      const { result } = renderHook(() => useUsersPanel());
      act(() => result.current.setPage(3));

      act(() => result.current.toggleSort('name'));

      expect(result.current.page).toBe(1);
    });
  });
});
