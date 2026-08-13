## ADDED Requirements

### Requirement: UserCriteria Value Object encapsulates filter, order, and pagination parameters

The system SHALL provide a `UserCriteria` Value Object with the following properties: `searchText` (optional string), `role` (optional UserRole), `orderBy` (fixed to `createdAt`), `orderDirection` (`asc` or `desc`), `page` (positive integer), and `limit` (integer between 1 and 100). The Value Object SHALL be immutable — `with*()` methods return new instances. A `defaults()` factory SHALL return criteria with no filters, `orderDirection: desc`, `page: 1`, `limit: 10`.

#### Scenario: Create criteria with defaults
- **WHEN** `UserCriteria.defaults()` is called
- **THEN** it returns a criteria with no searchText, no role filter, orderBy `createdAt`, orderDirection `desc`, page 1, limit 10

#### Scenario: Create criteria with valid parameters
- **WHEN** `UserCriteria.create({ searchText: 'john', role: 'admin', page: 2, limit: 20, orderDirection: 'asc' })` is called
- **THEN** it returns a criteria with the specified values

#### Scenario: Reject invalid page number
- **WHEN** `UserCriteria.create({ page: 0 })` is called
- **THEN** the system SHALL throw a validation error

#### Scenario: Reject invalid limit
- **WHEN** `UserCriteria.create({ limit: 101 })` is called
- **THEN** the system SHALL throw a validation error

#### Scenario: Immutable with methods
- **WHEN** `criteria.withPage(3)` is called on an existing criteria
- **THEN** it returns a new criteria with page 3 and all other fields unchanged
- **THEN** the original criteria remains unmodified

#### Scenario: withSearch resets page to 1
- **WHEN** `criteria.withSearch('new term')` is called on a criteria with page 3
- **THEN** it returns a new criteria with searchText `new term` and page reset to 1

#### Scenario: withRole resets page to 1
- **WHEN** `criteria.withRole(role)` is called on a criteria with page 3
- **THEN** it returns a new criteria with the given role and page reset to 1

#### Scenario: Compute offset from page and limit
- **WHEN** criteria has page 3 and limit 10
- **THEN** `criteria.offset()` SHALL return 20

#### Scenario: toPrimitives serialization
- **WHEN** `criteria.toPrimitives()` is called
- **THEN** it returns a plain object with all fields as primitive values

### Requirement: PagedResult generic type wraps paginated query results

The system SHALL provide a generic `PagedResult<T>` type with properties: `items` (array of T), `total` (number), `page` (number), `limit` (number). It SHALL compute `totalPages`, `hasNextPage`, and `hasPrevPage`.

#### Scenario: Compute totalPages
- **WHEN** a PagedResult has total 25 and limit 10
- **THEN** `totalPages` SHALL be 3

#### Scenario: Compute totalPages with exact division
- **WHEN** a PagedResult has total 20 and limit 10
- **THEN** `totalPages` SHALL be 2

#### Scenario: Compute totalPages with zero results
- **WHEN** a PagedResult has total 0 and limit 10
- **THEN** `totalPages` SHALL be 0

#### Scenario: hasNextPage is true when more pages exist
- **WHEN** a PagedResult has page 1 and totalPages 3
- **THEN** `hasNextPage` SHALL be true

#### Scenario: hasNextPage is false on last page
- **WHEN** a PagedResult has page 3 and totalPages 3
- **THEN** `hasNextPage` SHALL be false

#### Scenario: hasPrevPage is false on first page
- **WHEN** a PagedResult has page 1
- **THEN** `hasPrevPage` SHALL be false

#### Scenario: hasPrevPage is true on subsequent pages
- **WHEN** a PagedResult has page 2
- **THEN** `hasPrevPage` SHALL be true

### Requirement: UserRepository supports findBy with criteria

The `UserRepository` interface SHALL expose a `findBy(criteria: UserCriteria): Promise<PagedResult<User>>` method. All implementations (InMemory, Pg, Http) SHALL implement this method.

#### Scenario: Find users by search text
- **WHEN** `findBy` is called with searchText `john`
- **THEN** it returns users whose name OR email contains `john` (case-insensitive)

#### Scenario: Find users by role
- **WHEN** `findBy` is called with role `admin`
- **THEN** it returns only users with the admin role

#### Scenario: Combined search and role filter
- **WHEN** `findBy` is called with searchText `john` and role `member`
- **THEN** it returns only users matching both conditions (AND logic)

#### Scenario: Pagination limits results
- **WHEN** there are 25 users and `findBy` is called with page 1, limit 10
- **THEN** it returns 10 items and total 25

#### Scenario: Last page returns remaining items
- **WHEN** there are 25 users and `findBy` is called with page 3, limit 10
- **THEN** it returns 5 items and total 25

#### Scenario: Order by createdAt descending
- **WHEN** `findBy` is called with orderDirection `desc`
- **THEN** results are sorted by createdAt from newest to oldest

#### Scenario: Order by createdAt ascending
- **WHEN** `findBy` is called with orderDirection `asc`
- **THEN** results are sorted by createdAt from oldest to newest

#### Scenario: No matching users
- **WHEN** `findBy` is called with searchText that matches no users
- **THEN** it returns an empty items array and total 0

### Requirement: SearchUsersUseCase applies criteria and returns paginated results

The system SHALL provide a `SearchUsersUseCase` that receives criteria primitives, constructs a `UserCriteria` VO, calls `repository.findBy(criteria)`, and returns a `PagedResponseDTO<UserDTO>`.

#### Scenario: Search with default criteria
- **WHEN** the use case is executed with default criteria
- **THEN** it returns the first page of users ordered by createdAt desc

#### Scenario: Search with filters
- **WHEN** the use case is executed with searchText `test` and role `admin`
- **THEN** it returns only admin users matching `test`, paginated

#### Scenario: Invalid criteria parameters
- **WHEN** the use case is executed with page 0
- **THEN** it throws a validation error from UserCriteria

### Requirement: GET /users endpoint accepts query parameters for filtering and pagination

The `GET /users` endpoint SHALL accept optional query parameters: `search` (string), `role` (string), `page` (number, default 1), `limit` (number, default 10), `orderDirection` (`asc` or `desc`, default `desc`). It SHALL return a `PagedResponseDTO<UserDTO>` instead of `UserDTO[]`.

#### Scenario: Request with no parameters uses defaults
- **WHEN** `GET /users` is called without query parameters
- **THEN** it returns the first page of 10 users ordered by createdAt desc

#### Scenario: Request with search filter
- **WHEN** `GET /users?search=john` is called
- **THEN** it returns users matching `john` in name or email

#### Scenario: Request with role filter
- **WHEN** `GET /users?role=admin` is called
- **THEN** it returns only admin users

#### Scenario: Request with pagination
- **WHEN** `GET /users?page=2&limit=5` is called
- **THEN** it returns the second page with up to 5 users

#### Scenario: Response includes pagination metadata
- **WHEN** any `GET /users` request is made
- **THEN** the response body contains `items`, `total`, `page`, `limit`, and `totalPages`

### Requirement: Users admin view filters and paginates via server

The frontend users view SHALL send filter and pagination parameters to the server instead of filtering client-side. The `useUsersPanel` hook SHALL manage `UserCriteria` state. Changing search text or role filter SHALL reset the page to 1. The query key SHALL include criteria primitives so React Query refetches on filter changes.

#### Scenario: Initial load shows first page with default criteria
- **WHEN** the users view loads
- **THEN** it fetches `GET /users` with default criteria (page 1, limit 10, desc)

#### Scenario: Typing in search input updates criteria
- **WHEN** the user types `john` in the search input
- **THEN** the view fetches users matching `john` and resets to page 1

#### Scenario: Selecting a role filter updates criteria
- **WHEN** the user selects role `admin` from the dropdown
- **THEN** the view fetches only admin users and resets to page 1

#### Scenario: Clicking next page advances pagination
- **WHEN** the user clicks the next page button
- **THEN** the view fetches the next page with the current filters

#### Scenario: Empty results show no-results message
- **WHEN** the server returns 0 items
- **THEN** the view displays a "no users found" message

### Requirement: Generic Pagination component renders page navigation

The system SHALL provide a generic `<Pagination />` component in `frontend/src/shared/infrastructure/ui/` that receives `page`, `totalPages`, and `onPageChange` as props. It SHALL render previous/next buttons and page info text.

#### Scenario: Render page info
- **WHEN** the component receives page 2 and totalPages 5
- **THEN** it displays "Page 2 of 5"

#### Scenario: Disable previous button on first page
- **WHEN** the component receives page 1
- **THEN** the previous button is disabled

#### Scenario: Disable next button on last page
- **WHEN** the component receives page 5 and totalPages 5
- **THEN** the next button is disabled

#### Scenario: Click next triggers onPageChange
- **WHEN** the user clicks the next button on page 2
- **THEN** `onPageChange` is called with 3

#### Scenario: Click previous triggers onPageChange
- **WHEN** the user clicks the previous button on page 3
- **THEN** `onPageChange` is called with 2

#### Scenario: Hide pagination when single page
- **WHEN** the component receives totalPages 1 or 0
- **THEN** the component renders nothing

### Requirement: User entity includes createdAt field

The `User` entity across backend and frontend SHALL include a `createdAt` property of type `Date`. The `toPrimitives()` method SHALL serialize it as an ISO string. The `UserDTO` contract in common SHALL include `createdAt` as a string.

#### Scenario: User entity includes createdAt
- **WHEN** a User is created via `User.create()`
- **THEN** the entity has a `createdAt` property

#### Scenario: toPrimitives includes createdAt as ISO string
- **WHEN** `user.toPrimitives()` is called
- **THEN** the result includes `createdAt` as an ISO 8601 string

#### Scenario: User reconstituted from primitives preserves createdAt
- **WHEN** `User.reconstitute()` is called with a createdAt string
- **THEN** the entity has the correct `createdAt` Date value
