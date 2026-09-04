## Why

The users admin view currently downloads every user row on every load, then filters by search text/role entirely client-side with no pagination. This does not scale past a small user base, wastes bandwidth, and gives an inaccurate count (the "All Users (N)" badge only reflects what happened to be downloaded, not the true total). We want a Criteria pattern (Filters + Order + pagination) shared between backend and frontend, so filtering/sorting/paging is expressed once as a value object and each repository adapter (Postgres, in-memory) translates it into its own query mechanism.

## What Changes

- Introduce a shared `Criteria` kernel in `common/src` (`Filter`, `Filters`, `FilterOperator`, `Order`, `Criteria`, `PaginatedResult<T>`), imported by both backend and frontend domain layers (same precedent as the existing `Maybe` type).
- **BREAKING**: `GET /users` now requires/accepts query params (`search`, `role`, `orderBy`, `orderType`, `page`, `pageSize`) and returns a paginated envelope (`{ data, pagination: { page, pageSize, total, totalPages } }`) instead of a bare `UserDTO[]` array.
- Extend `UserRepository` (backend and frontend ports) with a `matching(criteria: Criteria): Promise<PaginatedResult<User>>` method, replacing the unbounded `findAll()` for list-view use. Both `InMemoryUserRepository` implementations (backend and frontend) implement `matching()` with in-JS filter/sort/slice so `ListUsersUseCase` unit tests can cover filtering and pagination without mocks.
- `PgUserRepository.matching()` translates `Criteria` into a Drizzle `WHERE`/`ORDER BY`/`LIMIT`/`OFFSET` query plus a separate `COUNT(*)` query for the total.
- Treat the search box as a `search` pseudo-field filter (`Filter{field:'search', operator:CONTAINS, value}`); each adapter special-cases it into `email ILIKE %v% OR name ILIKE %v%` (an OR across two columns, which the otherwise AND-only `Filters` collection cannot express natively).
- `role` becomes a normal `EQUAL` filter; sorting is added for `email | name | role`, ascending or descending.
- Frontend: retire the pure client-side `filterUsers.ts`; `useUsersPanel` gains a `page` state and a debounced search input; a new builder turns panel state into a `Criteria`; `Users.queries.ts` includes the serialized `Criteria` in its React Query key so each filter/page combination caches independently; `users.tsx` gains pagination controls (page N of M, prev/next) driven by `pagination.total`.

## Capabilities

### New Capabilities
- `users/listing`: Filtering, sorting, and pagination of the users list — the `Criteria`-driven contract between the users list UI and the `GET /users` endpoint (query params, response envelope, filter/sort semantics).

### Modified Capabilities
(none — no existing `openspec/specs/` capability currently documents the users list; this is new spec-level behavior, not a change to a previously documented requirement)

## Non-goals

- No changes to user creation, role change, or delete flows beyond what's needed to keep them working against the new list endpoint shape.
- No cursor-based pagination — page/pageSize only, per the earlier design discussion.
- No OR-combination support in `Filters` beyond the single `search` pseudo-field escape hatch; the generic `Filter`/`Filters` abstraction stays AND-only.
- No new sortable/filterable columns beyond `email`, `name`, `role` (the `users` table has no `createdAt` column today; adding one is out of scope).
- No changes to authentication/authorization on the endpoint — `GET /users` stays behind the existing `AdminMiddleware`.

## Impact

- **common**: new `src/criteria/` module (`Filter.ts`, `Filters.ts`, `FilterOperator.ts`, `Order.ts`, `Criteria.ts`, `PaginatedResult.ts`); `src/api/contracts/users.ts` gains the paginated list response/query contract types.
- **backend**: `users/domain/repositories/UserRepository.ts` (port + `InMemoryUserRepository`), `users/infrastructure/adapters/PgUserRepository.ts`, `users/application/ListUsersUseCase.ts`, `users/infrastructure/http/UsersController.ts`. New unit tests for `matching()` semantics on the in-memory repository and the use case; new integration tests for `PgUserRepository.matching()`.
- **frontend**: `users/domain/repositories/UserRepository.ts` (port + `InMemoryUserRepository`), `users/infrastructure/adapters/HttpUserRepository.ts`, `users/application/ListUsersUseCase.ts`, `users/infrastructure/store/Users.queries.ts`, `users/infrastructure/ui/users/users.hook.ts`, `users/infrastructure/ui/users/users.tsx`, `users/infrastructure/ui/users/users.module.css` (pagination controls). Removes `users/application/filterUsers.ts` and its test.
