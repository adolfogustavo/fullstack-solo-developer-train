## Why

The users admin view loads all users from the database without filtering or pagination. Currently, filtering happens client-side via `filterUsers()` after fetching the entire dataset. This approach won't scale as the user base grows and misses an opportunity to apply the Criteria pattern for clean, domain-driven query composition.

## What Changes

- Add `createdAt` field to the users table, Drizzle schema, and User entity across all workspaces
- Introduce `UserCriteria` Value Object in the users domain layer (backend and frontend) to encapsulate search, role filter, ordering, and pagination parameters
- Introduce `PagedResult<T>` generic Value Object in shared domain layer (backend and frontend) for paginated responses
- Add `findBy(criteria: UserCriteria)` method to `UserRepository` port and all implementations (Pg, InMemory, Http)
- Create `SearchUsersUseCase` to replace `ListUsersUseCase` for the admin users view
- Update `UsersController` to parse query parameters and build `UserCriteria`
- Add `PagedResponseDTO<T>` and `UserCriteriaDTO` to shared contracts in `common`
- Update the frontend store layer (`Users.queries`) to include criteria in the query key
- Remove client-side `filterUsers.ts` — filtering moves to the server
- Update `useUsersPanel` hook to manage criteria state (search, role, page)
- Create a generic `<Pagination />` component in `frontend/src/shared/infrastructure/ui/`
- Update `Users` component to use server-side filtering and the new `<Pagination />` component

## Non-goals

- Making Criteria a generic/reusable pattern beyond the users module
- Cursor-based pagination
- Reflecting filters in the URL (query params / routing)
- Full-text search or fuzzy matching — simple `ILIKE` is sufficient
- Sorting by multiple columns — only `createdAt` ordering

## Capabilities

### New Capabilities

- `users-criteria-filter`: Server-side filtering, ordering, and offset-based pagination for the users list using the Criteria pattern with `UserCriteria` Value Object, `PagedResult` generic type, and a reusable `Pagination` UI component.

### Modified Capabilities

## Impact

- **common**: New shared contracts (`UserCriteriaDTO`, `PagedResponseDTO`), updated `UserDTO` with `createdAt`
- **backend**: Database migration (add `created_at`), new domain VOs, updated repository interface and implementations, new use case, updated controller to accept query params
- **frontend**: New shared `PagedResult` VO and `Pagination` component, new `UserCriteria` VO, updated repository interface and HTTP adapter, replaced use case and store queries, removed `filterUsers.ts`, updated users UI components
- **API**: `GET /users` endpoint changes from returning `UserDTO[]` to accepting query params and returning `PagedResponseDTO<UserDTO>`  — **BREAKING** for any existing consumer
