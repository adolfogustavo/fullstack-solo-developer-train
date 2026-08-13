## Context

The admin users view currently loads all users via `findAll()` and filters them client-side with `filterUsers()`. The `GET /users` endpoint returns a flat `UserDTO[]` with no query parameters. The users table lacks a `created_at` column, so ordering by creation date is not possible.

The codebase follows hexagonal architecture with vertical slicing. Value Objects (Email, UserRole, Id) use private constructors with static factory methods and `toPrimitives()`. Repositories return `Maybe<T>` for optional lookups. The frontend uses React Query store hooks for server state, `useState` hooks for view state, and Context exclusively for dependency injection of use cases.

## Goals / Non-Goals

**Goals:**
- Server-side filtering by search text (name/email) and role
- Server-side ordering by `createdAt` (asc/desc)
- Offset-based pagination with configurable page size
- `UserCriteria` as a domain Value Object with immutable builder methods
- `PagedResult<T>` as a generic reusable type in shared domain
- Generic `<Pagination />` UI component
- Full TDD — every new type and behavior test-first

**Non-Goals:**
- Generic Criteria pattern for other modules
- Cursor-based pagination
- URL-driven filter state (query params in browser)
- Full-text search or fuzzy matching
- Multi-column sorting

## Decisions

### 1. UserCriteria as Value Object, not plain interface

**Choice:** `UserCriteria` is a class with private constructor, `create()` factory, `defaults()`, and immutable `with*()` methods that return new instances.

**Why over a plain interface:** Validation (page ≥ 1, limit 1–100) lives in the domain, not scattered across controllers and hooks. The immutable builder pattern (`criteria.withPage(2).withSearch('foo')`) makes state transitions explicit and safe.

**Alternatives considered:**
- Plain DTO/interface — no validation encapsulation, logic leaks to infrastructure
- Builder class — unnecessary indirection for a fixed set of fields

### 2. PagedResult<T> in shared/domain, not in users module

**Choice:** `PagedResult<T>` lives in `backend/src/shared/domain/` and `frontend/src/shared/domain/` as a generic Value Object.

**Why:** Pagination is a cross-cutting concern. Even though Criteria is users-only, `PagedResult` has no domain-specific knowledge — it's `items + total + page + limit` with computed `totalPages`, `hasNextPage`, `hasPrevPage`. Future modules will reuse it without modification.

**Alternatives considered:**
- Inside users module — would require extraction later when a second module needs pagination

### 3. `findBy(criteria)` alongside `findAll()`

**Choice:** Add `findBy(criteria: UserCriteria): Promise<PagedResult<User>>` to `UserRepository`. Keep `findAll()`.

**Why:** `findAll()` remains useful for non-paginated internal operations (export, batch processing). `findBy` is the Criteria-aware query method. Naming follows domain language ("find users by these criteria").

**Alternatives considered:**
- `matching(criteria)` — more DDD-canonical but less intuitive in this codebase's naming style
- Replace `findAll` entirely — removes a useful primitive

### 4. SearchUsersUseCase replaces ListUsersUseCase for the admin view

**Choice:** New `SearchUsersUseCase` that accepts criteria primitives, constructs `UserCriteria` VO, calls `findBy`, returns `PagedResponseDTO`. `ListUsersUseCase` is kept for backward compatibility but the admin view switches to `SearchUsersUseCase`.

**Why:** Use cases are single-responsibility. "Search with criteria" is semantically different from "list all". Keeping both avoids breaking existing internal consumers of `ListUsersUseCase`.

**Alternatives considered:**
- Modify `ListUsersUseCase` to accept optional criteria — muddies the single-responsibility boundary

### 5. Frontend state: criteria in useUsersPanel hook, query key includes criteria primitives

**Choice:** `useUsersPanel` manages criteria state via a single `useState<UserCriteria>` initialized with `UserCriteria.defaults()`. The `useUsersQuery` hook receives criteria primitives and includes them in the React Query key: `['users', criteriaPrimitives]`.

**Why:** Per frontend guidelines, `useState` hooks manage view state, React Query manages server state. Criteria is view state (what the user selected) that drives server state (the query). Including criteria in the query key ensures React Query auto-refetches when filters change. Search input resets page to 1.

**Alternatives considered:**
- Separate hooks for search, role, page — violates "one useState per hook" guideline
- Criteria in URL params — explicitly out of scope per user decision

### 6. Pagination component: generic, stateless, in shared UI

**Choice:** `<Pagination page={n} totalPages={m} onPageChange={fn} />` in `frontend/src/shared/infrastructure/ui/Pagination/`. Renders prev/next buttons and page info. Styled with CSS Modules.

**Why:** No domain knowledge, fully reusable. Props-only interface, no internal state. CSS Modules per project convention.

**Alternatives considered:**
- Full page number buttons (1, 2, 3...) — over-engineered for an admin view; prev/next + info is sufficient for now

### 7. createdAt: database migration + entity update

**Choice:** Add `created_at TIMESTAMP DEFAULT NOW() NOT NULL` to users table via Drizzle schema update. Update `User` entity in backend and frontend to include `createdAt`. Update `UserDTO` in common contracts.

**Why:** Required for ordering. `DEFAULT NOW()` backfills existing rows. Non-nullable because every user has a creation time.

### 8. API contract: GET /users accepts query params, returns PagedResponseDTO

**Choice:** `GET /users?search=foo&role=admin&page=1&limit=10&orderDirection=desc` returns `{ items: UserDTO[], total, page, limit, totalPages }`.

**Why:** Query params are the standard HTTP convention for filtering list endpoints. The response wraps items with pagination metadata.

**Breaking change:** Response shape changes from `UserDTO[]` to `PagedResponseDTO<UserDTO>`. This is acceptable — only the admin frontend consumes this endpoint.

### 9. InMemoryUserRepository implements findBy with in-memory filtering

**Choice:** `InMemoryUserRepository.findBy()` applies filters, sorting, and slicing on the internal array.

**Why:** Tests must not depend on a real database. The in-memory implementation mirrors Pg behavior for unit/integration testing of use cases.

## Risks / Trade-offs

- **[ILIKE performance]** → For the expected scale (admin view, hundreds to low thousands of users), ILIKE with `%search%` is adequate. If the table grows to 100k+ rows, add a GIN trigram index. Not needed now.
- **[Breaking API change]** → Only the admin frontend consumes `GET /users`. No external consumers. Risk is minimal.
- **[createdAt backfill]** → Existing rows get `NOW()` as their `created_at`. This is inaccurate but acceptable — there's no historical creation timestamp available. The sort order for pre-existing users will cluster them together.
- **[Search debounce]** → The frontend should debounce search input to avoid excessive API calls. This is a UI concern handled in the hook, not a design risk.
