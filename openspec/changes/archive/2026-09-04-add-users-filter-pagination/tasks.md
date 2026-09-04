## 1. Shared Criteria kernel (`common/src/criteria/`)

- [x] 1.1 Add `FilterOperator` (EQUAL, NOT_EQUAL, CONTAINS) as a plain union type
- [x] 1.2 Add `Filter` value object (`{ field, operator, value }`) as a plain data type
- [x] 1.3 Add `Filters` value object wrapping a `Filter[]` (AND-combined) as a plain data type
- [x] 1.4 Add `Order` value object (`{ orderBy: Maybe<string>, orderType: ASC | DESC | NONE }`) as a plain data type
- [x] 1.5 Add `PaginatedResult<T>` (`{ data: T[], pagination: { page, pageSize, total, totalPages } }`) as a plain generic type
- [x] 1.6 TDD: `Criteria.create()` defaults page to 1 and pageSize to the default when missing or non-positive/non-numeric (RED → GREEN → COMMIT → REFACTOR)
- [x] 1.7 TDD: `Criteria.create()` clamps pageSize to the system's maximum allowed value (RED → GREEN → COMMIT → REFACTOR)

## 2. Shared API contract (`common/src/api/contracts/users.ts`)

- [x] 2.1 Add `ListUsersQuery` type (search, role, orderBy, orderType, page, pageSize as query-string-shaped strings)
- [x] 2.2 Add `ListUsersResponse` type (`{ data: UserDTO[], pagination: {...} }`) replacing the bare `UserDTO[]` contract

## 3. Backend domain (`backend/src/users/domain`)

- [x] 3.1 Add `matching(criteria: Criteria): Promise<PaginatedResult<User>>` to the `UserRepository` port interface
- [x] 3.2 TDD: `InMemoryUserRepository.matching()` filters by the `search` pseudo-field across email OR name, case-insensitive (RED → GREEN → COMMIT → REFACTOR)
- [x] 3.3 TDD: `InMemoryUserRepository.matching()` filters by exact `role` match (RED → GREEN → COMMIT → REFACTOR)
- [x] 3.4 TDD: `InMemoryUserRepository.matching()` sorts by `email`/`name`/`role`, ascending or descending, defaulting to email ascending (RED → GREEN → COMMIT → REFACTOR)
- [x] 3.5 TDD: `InMemoryUserRepository.matching()` paginates results and reports correct `total`/`totalPages`, including an out-of-range page returning an empty `data` with correct metadata (RED → GREEN → COMMIT → REFACTOR)
- [x] 3.6 TDD: `InMemoryUserRepository.matching()` combines search, role, order, and pagination together correctly (RED → GREEN → COMMIT → REFACTOR)

## 4. Backend application (`backend/src/users/application`)

- [x] 4.1 TDD: `ListUsersUseCase.execute(criteria)` forwards the `Criteria` to `UserRepository.matching()` and maps `PaginatedResult<User>` to `PaginatedResult<UserDTO>` (RED → GREEN → COMMIT → REFACTOR)

## 5. Backend infrastructure (`backend/src/users/infrastructure`)

- [x] 5.1 TDD: `PgUserRepository.matching()` builds a Drizzle `WHERE` clause for the `search` pseudo-field as `email ILIKE OR name ILIKE` (RED → GREEN → COMMIT → REFACTOR, `.integration.test.ts`)
- [x] 5.2 TDD: `PgUserRepository.matching()` builds a Drizzle `WHERE` clause for exact `role` match (RED → GREEN → COMMIT → REFACTOR, `.integration.test.ts`)
- [x] 5.3 TDD: `PgUserRepository.matching()` applies `ORDER BY` for the requested field/direction, defaulting to email ascending (RED → GREEN → COMMIT → REFACTOR, `.integration.test.ts`)
- [x] 5.4 TDD: `PgUserRepository.matching()` applies `LIMIT`/`OFFSET` and computes `total`/`totalPages` via a sibling `COUNT(*)` query using the same filters (RED → GREEN → COMMIT → REFACTOR, `.integration.test.ts`)
- [x] 5.5 TDD: `UsersController.listUsers()` parses `search`/`role`/`orderBy`/`orderType`/`page`/`pageSize` query params into a `Criteria` and returns the `ListUsersResponse` envelope (RED → GREEN → COMMIT → REFACTOR, `.e2e.test.ts`)
- [x] 5.6 TDD: `UsersController.listUsers()` falls back to defaults for missing/invalid page or pageSize instead of erroring (RED → GREEN → COMMIT → REFACTOR, `.e2e.test.ts`)

## 6. Frontend domain (`frontend/src/users/domain`)

- [x] 6.1 Add `matching(criteria: Criteria): Promise<PaginatedResult<User>>` to the frontend `UserRepository` port interface
- [x] 6.2 TDD: frontend `InMemoryUserRepository.matching()` filters by `search` (email OR name) and `role`, mirroring the backend adapter's semantics (RED → GREEN → COMMIT → REFACTOR)
- [x] 6.3 TDD: frontend `InMemoryUserRepository.matching()` sorts and paginates, mirroring the backend adapter's semantics (RED → GREEN → COMMIT → REFACTOR)

## 7. Frontend application (`frontend/src/users/application`)

- [x] 7.1 TDD: `ListUsersUseCase.execute(criteria)` forwards the `Criteria` to `UserRepository.matching()` and maps the result to `PaginatedResult<UserDTO>` (RED → GREEN → COMMIT → REFACTOR)
- [x] 7.2 TDD: `buildUsersCriteria(panelState)` maps `searchText`/`roleFilter`/`page` view state into a `Criteria` (RED → GREEN → COMMIT → REFACTOR)
- [x] 7.3 Remove `filterUsers.ts` and its unit test (superseded by server-side filtering via `Criteria`)

## 8. Frontend infrastructure (`frontend/src/users/infrastructure`)

- [x] 8.1 TDD: `HttpUserRepository.matching()` serializes a `Criteria` into the `GET /users` query string and maps `ListUsersResponse` back to `PaginatedResult<User>` (RED → GREEN → COMMIT → REFACTOR)
- [x] 8.2 TDD: `useUsersQuery(criteria)` includes the serialized `Criteria` in its React Query key and exposes domain-meaningful helpers (`users()`, `pagination()`, `errorMessage()`) without leaking React Query internals (RED → GREEN → COMMIT → REFACTOR)
- [x] 8.3 TDD: `useUsersPanel` adds `page` state with `setPage`/`nextPage`/`previousPage`, resetting to page 1 when search or role filter changes (RED → GREEN → COMMIT → REFACTOR)
- [x] 8.4 TDD: `useUsersPanel`'s `searchText` is debounced (~300ms) before it is exposed for building the `Criteria` (RED → GREEN → COMMIT → REFACTOR)
- [x] 8.5 TDD: `users.tsx` renders pagination controls (page N of M, prev/next) driven by `pagination()` from the store, and no longer computes `filteredUsers` client-side (RED → GREEN → COMMIT → REFACTOR)
- [x] 8.6 Add pagination control styles to `users.module.css`
- [x] 8.7 TDD: sortable column headers in `users.tsx` (click Email/Name/Role to toggle asc/desc), wired through `useUsersPanel`'s new sort state and `buildUsersCriteria`'s order param (RED → GREEN → COMMIT → REFACTOR). Added during 9.1 when the e2e journey required exercising sort, since no earlier task covered a sort UI.

## 9. End-to-end coverage

- [x] 9.1 TDD: Playwright journey — search, filter by role, sort a column, and page through the users list, verifying the displayed users and page count update correctly (RED → GREEN → COMMIT → REFACTOR, `.e2e.test.ts`)

## 10. Final validation

- [x] 10.1 Run `/task-validate` (compile, lint, format, full test suite) and fix any issues found
- [x] 10.2 Run `/task-code-review` and address findings
- [x] 10.3 Run `/task-architecture-review` and address findings
- [x] 10.4 Run `/task-testing-review` and address findings
- [x] 10.5 Run `/task-frontend-review` and address findings
- [x] 10.6 Commit all remaining changes with a conventional commit message
