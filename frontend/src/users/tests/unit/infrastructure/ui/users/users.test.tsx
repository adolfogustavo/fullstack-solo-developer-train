import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { UsersUseCasesProvider } from '../../../../../infrastructure/context/UsersUseCases.context';
import type { UsersUseCases } from '../../../../../infrastructure/context/UsersUseCases.context';
import { Users } from '../../../../../infrastructure/ui/users/users';
import { ListUsersUseCase } from '../../../../../application/ListUsersUseCase';
import { CreateUserUseCase } from '../../../../../application/CreateUserUseCase';
import { ChangeUserRoleUseCase } from '../../../../../application/ChangeUserRoleUseCase';
import { DeleteUserUseCase } from '../../../../../application/DeleteUserUseCase';
import { InMemoryUserRepository } from '../../../../../domain/repositories/InMemoryUserRepository';
import { User } from '../../../../../domain/entities/User';
import { Email } from '../../../../../domain/value-objects/Email';

function renderWithUseCases(useCases: UsersUseCases) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <UsersUseCasesProvider value={useCases}>
        <Users />
      </UsersUseCasesProvider>
    </QueryClientProvider>
  );
}

function buildUseCases(repository: InMemoryUserRepository): UsersUseCases {
  return {
    listUsers: new ListUsersUseCase(repository),
    createUser: new CreateUserUseCase(repository),
    changeUserRole: new ChangeUserRoleUseCase(repository),
    deleteUser: new DeleteUserUseCase(repository),
  };
}

function renderWithSeededUsers(count: number) {
  const repository = new InMemoryUserRepository();
  for (let index = 0; index < count; index++) {
    repository.create(User.create(Email.create(`user${index}@example.com`), `User ${index}`));
  }
  return renderWithUseCases(buildUseCases(repository));
}

describe('The Users pagination controls', () => {
  it('shows the current page and total pages', async () => {
    renderWithSeededUsers(25);

    await waitFor(() => {
      expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    });
  });

  it('disables the previous button on the first page', async () => {
    renderWithSeededUsers(25);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    });
  });

  it('advances to the next page when clicking next', async () => {
    renderWithSeededUsers(25);
    await waitFor(() => {
      expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

    await waitFor(() => {
      expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
    });
  });
});

describe('The Users search debouncing', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not filter immediately while typing', async () => {
    const repository = new InMemoryUserRepository();
    repository.create(User.create(Email.create('alice@example.com'), 'Alice'));
    repository.create(User.create(Email.create('bob@example.com'), 'Bob'));
    renderWithUseCases(buildUseCases(repository));
    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
    });

    vi.useFakeTimers();
    fireEvent.change(screen.getByPlaceholderText('Search by email or name...'), { target: { value: 'alice' } });
    act(() => {
      vi.advanceTimersByTime(299);
    });

    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('filters once the debounce delay elapses', async () => {
    const repository = new InMemoryUserRepository();
    repository.create(User.create(Email.create('alice@example.com'), 'Alice'));
    repository.create(User.create(Email.create('bob@example.com'), 'Bob'));
    renderWithUseCases(buildUseCases(repository));
    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
    });

    vi.useFakeTimers();
    fireEvent.change(screen.getByPlaceholderText('Search by email or name...'), { target: { value: 'alice' } });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.queryByText('Bob')).not.toBeInTheDocument();
    });
  });
});

describe('The Users column sorting', () => {
  function firstUserName(): string {
    const cards = screen.getAllByText(/^(Charlie|Alice|Bob)$/);
    return cards[0].textContent ?? '';
  }

  it('sorts by name ascending when clicking the Name column header', async () => {
    const repository = new InMemoryUserRepository();
    repository.create(User.create(Email.create('charlie@example.com'), 'Charlie'));
    repository.create(User.create(Email.create('alice@example.com'), 'Alice'));
    repository.create(User.create(Email.create('bob@example.com'), 'Bob'));
    renderWithUseCases(buildUseCases(repository));
    await waitFor(() => {
      expect(screen.getByText('Charlie')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sort by name' }));

    await waitFor(() => {
      expect(firstUserName()).toBe('Alice');
    });
  });

  it('toggles to descending on a second click of the same column', async () => {
    const repository = new InMemoryUserRepository();
    repository.create(User.create(Email.create('charlie@example.com'), 'Charlie'));
    repository.create(User.create(Email.create('alice@example.com'), 'Alice'));
    repository.create(User.create(Email.create('bob@example.com'), 'Bob'));
    renderWithUseCases(buildUseCases(repository));
    await waitFor(() => {
      expect(screen.getByText('Charlie')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sort by name' }));
    await waitFor(() => {
      expect(firstUserName()).toBe('Alice');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Sort by name' }));

    await waitFor(() => {
      expect(firstUserName()).toBe('Charlie');
    });
  });
});
