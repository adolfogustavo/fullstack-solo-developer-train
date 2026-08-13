# Tasks

## 1. Update schema

- [x] 1.1 Add FK from sessions.user_id to users.id with onDelete cascade
- [x] 1.2 Add FK from login_attempts.email to users.email with onDelete cascade
- [x] 1.3 Add .unique() to sessions.refresh_token
- [x] 1.4 Generate migration with drizzle-kit

## 2. Integration tests for referential integrity

- [x] 2.1 RED — write failing integration test for cascade delete of sessions when user is deleted → GREEN — verify cascade works → COMMIT → REFACTOR
- [x] 2.2 RED — write failing integration test for cascade delete of login attempts when user is deleted → GREEN — verify cascade works → COMMIT → REFACTOR
- [x] 2.3 RED — write failing integration test for FK violation when creating session with non-existent user_id → GREEN → COMMIT → REFACTOR
- [x] 2.4 RED — write failing integration test for FK violation when creating login attempt with non-existent email → GREEN → COMMIT → REFACTOR

## 3. Validate

- [x] 3.1 Compile all workspaces
- [x] 3.2 Run all backend tests
- [x] 3.3 Run all frontend tests
- [x] 3.4 Run /task-validate
- [x] 3.5 Commit all changes with conventional commit message
