## Purpose

Defines how the users list is filtered by search text and role, sorted, and paginated, and the response shape the users admin view and any other client can rely on.

## ADDED Requirements

### Requirement: Filter users by search text
The system SHALL filter the users list by a case-insensitive partial match against either the user's email or the user's name when a search term is provided.

#### Scenario: Search term matches email
- **GIVEN** a user with email `alice@example.com` and a user with email `bob@example.com`
- **WHEN** the users list is requested with search term `alice`
- **THEN** only the user with email `alice@example.com` is returned

#### Scenario: Search term matches name
- **GIVEN** a user named `Alice Smith` and a user named `Bob Jones`
- **WHEN** the users list is requested with search term `smith`
- **THEN** only the user named `Alice Smith` is returned

#### Scenario: No search term provided
- **WHEN** the users list is requested without a search term
- **THEN** users are not filtered by search text

### Requirement: Filter users by role
The system SHALL filter the users list to only users whose role exactly matches the provided role, when a role filter is provided.

#### Scenario: Role filter applied
- **GIVEN** an admin user and a member user
- **WHEN** the users list is requested with role `admin`
- **THEN** only the admin user is returned

#### Scenario: No role filter provided
- **WHEN** the users list is requested without a role filter
- **THEN** users of any role are returned

### Requirement: Combine search and role filters
The system SHALL apply the search text filter and the role filter together (AND semantics) when both are provided.

#### Scenario: Search and role filters both applied
- **GIVEN** an admin user named `Alice` and a member user named `Alice`
- **WHEN** the users list is requested with search term `alice` and role `admin`
- **THEN** only the admin user named `Alice` is returned

### Requirement: Sort users by a single field
The system SHALL sort the users list by one of `email`, `name`, or `role`, in ascending or descending order, when an order field is provided. When no order field is provided, the system SHALL default to ascending order by `email`.

#### Scenario: Sort ascending by a field
- **WHEN** the users list is requested with order field `name` and direction ascending
- **THEN** users are returned sorted by name from A to Z

#### Scenario: Sort descending by a field
- **WHEN** the users list is requested with order field `role` and direction descending
- **THEN** users are returned sorted by role from Z to A

#### Scenario: No sort field provided
- **WHEN** the users list is requested without an order field
- **THEN** users are returned sorted ascending by email

### Requirement: Paginate the users list
The system SHALL return only the requested page of results, sized according to the requested page size, along with the total count of matching users and the total number of pages.

#### Scenario: A specific page is requested
- **GIVEN** 25 users match the current filters and a page size of 10
- **WHEN** page 2 is requested
- **THEN** the 11th through 20th matching users (sorted per the current order) are returned

#### Scenario: Pagination metadata reflects the full result set
- **GIVEN** 25 users match the current filters and a page size of 10
- **WHEN** any page is requested
- **THEN** the response reports a total of 25 and a total of 3 pages

#### Scenario: Page beyond the last page is requested
- **GIVEN** 25 users match the current filters and a page size of 10
- **WHEN** page 4 is requested
- **THEN** an empty list of users is returned with the same total and total pages metadata

#### Scenario: No page or page size provided
- **WHEN** the users list is requested without page or page size
- **THEN** the first page is returned using the system's default page size

#### Scenario: Page size exceeds the maximum allowed
- **WHEN** the users list is requested with a page size greater than the system's maximum allowed page size
- **THEN** the page size is clamped to the maximum allowed value

#### Scenario: Invalid page or page size provided
- **WHEN** the users list is requested with a non-positive or non-numeric page or page size
- **THEN** the system falls back to the default page (1) or default page size instead of returning an error

### Requirement: Filtering, sorting, and pagination compose together
The system SHALL apply search filtering, role filtering, sorting, and pagination together as a single combined result when multiple are requested at once.

#### Scenario: Filters, sort, and pagination all applied together
- **GIVEN** 15 admin users and 10 member users, all with names containing "test"
- **WHEN** the users list is requested with role `admin`, order field `name` ascending, page 1, and page size 10
- **THEN** the first 10 admin users sorted by name ascending are returned, with a total of 15 and 2 total pages

### Requirement: Users list response includes data and pagination metadata
The system SHALL return the users list as an object containing the matching users and pagination metadata (current page, page size, total matching users, and total pages), rather than a bare list of users.

#### Scenario: Response shape
- **WHEN** the users list is requested
- **THEN** the response contains a list of users and pagination metadata with current page, page size, total, and total pages
