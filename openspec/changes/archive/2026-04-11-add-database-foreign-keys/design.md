## Context

The schema has 4 tables — users, sessions, login_attempts, health. Sessions and login_attempts reference users but without foreign keys. This was inherited from the MongoDB migration where there were no relational constraints.

## Goals / Non-Goals

**Goals:**
- Referential integrity between users, sessions, and login_attempts
- Cascade deletes so orphaned data is impossible
- Index on refresh_token for fast session lookups

**Non-Goals:**
- Changing application code (cascade is database-level)
- Adding new tables or columns

## Decisions

### Decision — Schema changes in Drizzle

```typescript
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  refreshToken: varchar('refresh_token', { length: 500 }).notNull().unique(),
  // ... rest unchanged
});

export const loginAttempts = pgTable('login_attempts', {
  email: varchar('email', { length: 255 })
    .primaryKey()
    .references(() => users.email, { onDelete: 'cascade' }),
  // ... rest unchanged
});
```

Adding `.unique()` to `refreshToken` creates both the constraint and the index.

### Decision — No application code changes

The cascade delete is transparent to the adapters. `DeleteUserUseCase` calls `userRepository.delete(id)` and Postgres handles the rest. No need to explicitly delete sessions or login attempts in the use case.

## Risks / Trade-offs

**[Risk] Existing orphaned data** — If there are already orphaned sessions/attempts from before the FK, the migration will fail. Mitigation: the migration should clean orphaned data before adding constraints, or the template starts fresh (no production data).

**[Risk] login_attempts.email FK to users.email** — This is a FK to a unique column, not a PK. It works because users.email has a unique constraint. If we ever allow email changes, this FK would need updating.
