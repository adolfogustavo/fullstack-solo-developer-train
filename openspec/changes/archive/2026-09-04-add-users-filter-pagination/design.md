## Context

Today `GET /users` returns every row unbounded (`UserRepository.findAll()` → `SELECT * FROM users`), and the frontend downloads the full array once and filters it client-side in a pure function (`filterUsers.ts`) driven by local `useState` (`useUsersPanel`). There is no pagination anywhere and no shared abstraction for "filter + sort + page" — see `proposal.md` - Why.

The monorepo already has one precedent for a framework-free type shared across backend and frontend domain layers: `Maybe` lives in `common/src/Maybe.ts` and is imported by both. This design follows that precedent for the new `Criteria` kernel rather than duplicating equivalent logic per side.

## Goals / Non-Goals

**Goals:**
- One `Criteria` value-object vocabulary (`Filter`, `Filters`, `Order`, `Criteria`, `PaginatedResult<T>`) usable unmodified by backend domain code, frontend domain code, and the HTTP boundary in between.
- `UserRepository.matching(criteria)` implemented identically in spirit by `PgUserRepository` (SQL), backend `InMemoryUserRepository` (JS), and frontend `InMemoryUserRepository` (JS), so use case tests never need mocks.
- A single request/response contract for the paginated list that both `UsersController` and `HttpUserRepository` agree on without duplicating parsing/serialization logic.

**Non-Goals:**
- Generalizing `Criteria` to other modules (health, profile) in this change — it lands in `common/src` because that's the right home for it, but only `users` consumes it here.
- Building a generic "OR-group" feature into `Filters`. The `search` pseudo-field is a deliberately narrow escape hatch, not a stepping stone to a full query DSL.
- Solving N+1 or query-performance concerns beyond what a straightforward `WHERE + ORDER BY + LIMIT/OFFSET` and a sibling `COUNT(*)` give us at current scale.

## Decisions

### 1. `Criteria` kernel lives in `common/src/criteria/`, not duplicated per side
**Alternatives considered**: duplicate `Criteria`/`Filter`/`Order` in `backend/src/shared/domain/criteria` and `frontend/src/shared/domain/criteria`.
**Chosen**: shared `common/src/criteria/`. Both backend and frontend domain layers already depend on `common/src` for `Maybe`; the dependency direction is unchanged (domain → common, common has no dependencies of its own). Duplicating would let filter/order semantics silently drift between the two adapters that need to agree on the same query string encoding.

### 2. Search text is a `search` pseudo-field filter, not a first-class OR-group in `Filters`
**Alternatives considered**: (a) generalize `Filters` to support OR-groups; (b) keep search entirely outside `Criteria` as a separate use-case parameter.
**Chosen**: a `Filter{field:'search', operator:CONTAINS, value}` entry inside the same AND-combined `Filters` collection. Each adapter (`PgUserRepository`, both `InMemoryUserRepository`s) recognizes the literal field name `'search'` and expands it into `email CONTAINS v OR name CONTAINS v` internally. This keeps the public `Criteria` shape single (one thing crosses the wire, one thing the use case takes), while avoiding a full OR-group feature this app doesn't otherwise need (option a scores worse on YAGNI; option b would mean two separate mechanisms doing the same conceptual job of "narrow the result set").

### 3. `UserRepository` gains `matching()`; `findAll()` is not removed
**Rationale**: `findAll()` is still used by `findById()` in the frontend `HttpUserRepository` (it fetches everything and finds by id client-side) and by other call sites unrelated to the list view. Replacing every `findAll()` caller is out of scope for this change; `matching()` is additive on the port.

### 4. Pagination metadata comes from a sibling `COUNT(*)` query in `PgUserRepository`, not a window function
**Alternatives considered**: `COUNT(*) OVER()` window function to get the total in the same query as the page of rows.
**Chosen**: a separate `COUNT(*) WHERE <same filters>` query. Simpler to read and to unit-test against the in-memory adapters (which don't have a SQL-only construct to mirror), at the cost of two round-trips instead of one. Acceptable per `proposal.md` - Non-goals (no query-performance work in scope) and flagged as a known trade-off below.

### 5. Query params carry the `Criteria`, not a POST body
`GET /users?search=&role=&orderBy=&orderType=&page=&pageSize=`. A list/read operation stays a `GET` with query params (cacheable, bookmarkable, consistent with existing `ApiRoutes.Users.List`), rather than switching to a `POST /users/search`-style endpoint. `UsersController.listUsers` parses these into a `Criteria`; `HttpUserRepository.matching()` serializes a `Criteria` into the same query-string shape, so both sides share one encoding (documented in `specs/users/listing/spec.md`).

### 6. React Query key includes the serialized `Criteria`
Per `guidelines/frontend-patterns` (store layer encapsulates React Query internals behind domain-meaningful APIs), `useUsersQuery(criteria)` takes the current `Criteria` and uses `['users', serialize(criteria)]` as its query key, so each filter/sort/page combination gets its own cache entry and switching pages doesn't require refetching page 1. Mutations continue to invalidate the whole `['users']` prefix (unchanged from today), which invalidates every cached page/filter combination — acceptable since list mutations (create/delete/role change) are infrequent relative to list reads.

### 7. Search input is debounced in the view-state hook, not the store layer
`useUsersPanel` (a `useState`-based view-state hook per `guidelines/frontend-patterns`) debounces `searchText` before it flows into the `Criteria` builder, so the store layer and the network only see a settled search term. This keeps the debounce as a UI concern rather than leaking timing behavior into the query/store layer.

## Risks / Trade-offs

- **Two round-trips per list load** (page query + count query) → acceptable at current scale; revisit with a window function if the users table grows large enough to matter.
- **`search` as a magic field name** is a leaky abstraction (a generic `Filter` consumer has to know `'search'` is special) → mitigated by keeping it fully documented in `specs/users/listing/spec.md` and confined to the users module's adapters; not exposed as a general `Filters` capability.
- **Breaking response shape** (`UserDTO[]` → `{ data, pagination }`) → no other consumer of `GET /users` exists outside this codebase's own frontend, so the break is contained; `HttpUserRepository` and `UsersController` are updated together in the same change.
- **React Query cache growth**: each distinct filter/sort/page combination is a separate cache entry with no eviction beyond React Query's defaults → acceptable for an admin users list with a small, human-driven number of filter combinations per session.
