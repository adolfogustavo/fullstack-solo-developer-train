## Why

The database schema was migrated from MongoDB collections to PostgreSQL tables without relational constraints. Sessions and login attempts reference users but have no foreign keys — deleting a user leaves orphaned sessions and login attempts. PostgreSQL can enforce these relationships and clean up automatically with cascade deletes.

## What Changes

- Add FK from sessions.user_id to users.id with ON DELETE CASCADE
- Add FK from login_attempts.email to users.email with ON DELETE CASCADE
- Add unique index on sessions.refresh_token for faster lookups
- Generate new Drizzle migration

## Non-goals

- Changing domain entities or use cases
- Adding new tables or columns
- Changing adapter logic (cascade is handled by the database, not by code)

## Capabilities

### New Capabilities

### Modified Capabilities

## Impact

- **backend** — schema.ts updated, new migration generated. No adapter or use case changes needed — cascade delete is transparent to the application
- **Tests** — integration tests for delete operations will now cascade automatically. May need to adjust test order if they create sessions/attempts for users that get deleted
