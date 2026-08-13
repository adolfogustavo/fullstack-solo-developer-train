## 1. Shared Contracts and Types

- [x] 1.1 Add `createdAt` field to `UserDTO` in `common/src/api/contracts/users.ts`
- [x] 1.2 Add `UserCriteriaDTO` type to `common/src/api/contracts/users.ts`
- [x] 1.3 Add `PagedResponseDTO<T>` type to `common/src/api/contracts/users.ts`

## 2. Backend Domain — PagedResult

- [x] 2.1 RED: Write failing tests for `PagedResult<T>` (totalPages, hasNextPage, hasPrevPage, edge cases)
- [x] 2.2 GREEN: Implement `PagedResult<T>` in `backend/src/shared/domain/PagedResult.ts`
- [x] 2.3 COMMIT: `feat(shared): add PagedResult generic value object`

## 3. Backend Domain — createdAt on User Entity

- [x] 3.1 RED: Write failing tests for User entity with `createdAt` (create, reconstitute, toPrimitives)
- [x] 3.2 GREEN: Add `createdAt` to `User` entity, update `create()`, `reconstitute()`, `toPrimitives()`
- [x] 3.3 COMMIT: `feat(users): add createdAt field to User entity`
- [x] 3.4 Update Drizzle schema to add `created_at` column to users table
- [x] 3.5 Fix any broken existing tests due to createdAt addition
- [x] 3.6 COMMIT: `feat(users): add created_at column to database schema`

## 4. Backend Domain — UserCriteria Value Object

- [x] 4.1 RED: Write failing tests for `UserCriteria` (defaults, create, validation, with* methods, offset, toPrimitives)
- [x] 4.2 GREEN: Implement `UserCriteria` in `backend/src/users/domain/UserCriteria.ts`
- [x] 4.3 COMMIT: `feat(users): add UserCriteria value object`

## 5. Backend Domain — UserRepository and InMemory Implementation

- [x] 5.1 Add `findBy(criteria: UserCriteria): Promise<PagedResult<User>>` to `UserRepository` interface
- [x] 5.2 RED: Write failing tests for `InMemoryUserRepository.findBy` (search, role, combined, pagination, ordering, empty results)
- [x] 5.3 GREEN: Implement `findBy` in `InMemoryUserRepository`
- [x] 5.4 COMMIT: `feat(users): add findBy with criteria to UserRepository`

## 6. Backend Application — SearchUsersUseCase

- [x] 6.1 RED: Write failing tests for `SearchUsersUseCase` (default criteria, with filters, invalid params)
- [x] 6.2 GREEN: Implement `SearchUsersUseCase` in `backend/src/users/application/SearchUsersUseCase.ts`
- [x] 6.3 COMMIT: `feat(users): add SearchUsersUseCase`

## 7. Backend Infrastructure — PgUserRepository

- [x] 7.1 RED: Write failing integration test for `PgUserRepository.findBy` (search, role, pagination, ordering)
- [x] 7.2 GREEN: Implement `findBy` in `PgUserRepository` with Drizzle query (ILIKE, WHERE, ORDER BY, LIMIT, OFFSET, COUNT)
- [x] 7.3 COMMIT: `feat(users): implement findBy in PgUserRepository`

## 8. Backend Infrastructure — UsersController and Routes

- [x] 8.1 RED: Write failing e2e tests for `GET /users` with query params (search, role, page, limit, orderDirection) and paginated response
- [x] 8.2 GREEN: Update `UsersController.listUsers` to parse query params and use `SearchUsersUseCase`
- [x] 8.3 Update route wiring in server and factory to inject `SearchUsersUseCase`
- [x] 8.4 COMMIT: `feat(users): add criteria query params to GET /users endpoint`

## 9. Frontend Domain — PagedResult and createdAt

- [x] 9.1 RED: Write failing tests for frontend `PagedResult<T>` (totalPages, hasNextPage, hasPrevPage)
- [x] 9.2 GREEN: Implement `PagedResult<T>` in `frontend/src/shared/domain/PagedResult.ts`
- [x] 9.3 Add `createdAt` to frontend `User` entity, update `create()`, `reconstitute()`, `toPrimitives()`
- [x] 9.4 Fix any broken existing frontend tests due to createdAt addition
- [x] 9.5 COMMIT: `feat(frontend): add PagedResult and createdAt to User entity`

## 10. Frontend Domain — UserCriteria Value Object

- [x] 10.1 RED: Write failing tests for frontend `UserCriteria` (defaults, create, validation, with* methods, offset, toPrimitives)
- [x] 10.2 GREEN: Implement `UserCriteria` in `frontend/src/users/domain/UserCriteria.ts`
- [x] 10.3 COMMIT: `feat(frontend/users): add UserCriteria value object`

## 11. Frontend Application and Repository

- [x] 11.1 Add `findBy(criteria: UserCriteria): Promise<PagedResult<User>>` to frontend `UserRepository` interface
- [x] 11.2 Implement `findBy` in `HttpUserRepository` (sends query params to `GET /users`, maps response)
- [x] 11.3 Create `SearchUsersUseCase` in frontend application layer
- [x] 11.4 Update `UserDTOMapper` to include `createdAt` in `UserDTO`
- [x] 11.5 Remove `filterUsers.ts` (client-side filtering no longer needed)
- [x] 11.6 COMMIT: `feat(frontend/users): add SearchUsersUseCase with criteria`

## 12. Frontend Infrastructure — Pagination Component

- [x] 12.1 RED: Write failing tests for `<Pagination />` (renders page info, disables prev on first page, disables next on last page, click handlers, hides on single page)
- [x] 12.2 GREEN: Implement `Pagination` component in `frontend/src/shared/infrastructure/ui/Pagination/Pagination.tsx`
- [x] 12.3 Style with `Pagination.module.css`
- [x] 12.4 COMMIT: `feat(shared): add generic Pagination component`

## 13. Frontend Infrastructure — Store and Hook Updates

- [x] 13.1 Update `useUsersPanel` hook to manage `UserCriteria` state (replace searchText/roleFilter with UserCriteria VO, add page change handler)
- [x] 13.2 Update `Users.queries.ts` to accept criteria primitives in query key and pass to `SearchUsersUseCase`
- [x] 13.3 Update `Users.mutations.ts` if needed (invalidation key changes)
- [x] 13.4 Update Factory and Context to provide `SearchUsersUseCase`
- [x] 13.5 COMMIT: `feat(frontend/users): wire criteria into store and hooks`

## 14. Frontend Infrastructure — Users UI Update

- [x] 14.1 RED: Write failing tests for updated `Users` component (renders pagination, shows page info, filter interactions reset page)
- [x] 14.2 GREEN: Update `Users` component to use server-side criteria and `<Pagination />`
- [x] 14.3 Update `users.page.tsx` wiring with new use cases
- [x] 14.4 COMMIT: `feat(frontend/users): integrate criteria filtering and pagination in users view`

## 15. Validation and Review

- [x] 15.1 Run `/task-validate` — compile, lint, format, tests
- [x] 15.2 Run `/task-code-review` — review against design principles
- [x] 15.3 Run `/task-architecture-review` — verify hexagonal compliance
- [x] 15.4 Run `/task-testing-review` — verify test quality and coverage
- [x] 15.5 Run `/task-frontend-review` — verify frontend patterns
- [x] 15.6 Commit all final fixes with conventional commit message
