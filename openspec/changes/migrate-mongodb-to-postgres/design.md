## Context

The backend uses MongoDB with 4 collections (users, sessions, login_attempts, health). The hexagonal architecture isolates database access in adapter classes — domain and application layers have no MongoDB dependency. This makes the migration surgical: replace 4 adapters, update Factory, update tests.

## Goals / Non-Goals

**Goals:**
- Replace MongoDB with PostgreSQL using Drizzle ORM
- PGlite for in-memory testing (same developer experience as mongodb-memory-server)
- Schema as code with Drizzle's pgTable API
- Migrations managed by drizzle-kit

**Non-Goals:**
- Changing domain or application layers
- Frontend changes
- Adding new tables or features

## Decisions

### Decision — Drizzle ORM with pg driver

```
backend/
├── src/shared/infrastructure/
│   ├── database/
│   │   ├── schema.ts          — all table definitions
│   │   ├── connection.ts      — Drizzle client setup
│   │   └── migrations/        — generated SQL
│   └── factory.ts             — updated for Postgres
├── drizzle.config.ts          — drizzle-kit config
```

Drizzle is a thin layer over SQL — type-safe queries without abstracting away the database. The pg driver (node-postgres) handles the connection.

Dependencies:
- `drizzle-orm` — query builder + ORM
- `drizzle-kit` — migration CLI (dev dependency)
- `pg` — PostgreSQL driver
- `@electric-sql/pglite` — in-memory Postgres for tests (dev dependency)

### Decision — Schema definition

```typescript
// src/shared/infrastructure/database/schema.ts
import { pgTable, uuid, varchar, timestamp, integer } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('member'),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id').notNull(),
  refreshToken: varchar('refresh_token', { length: 500 }).notNull(),
  createdAt: timestamp('created_at').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  lastActivityAt: timestamp('last_activity_at').notNull(),
});

export const loginAttempts = pgTable('login_attempts', {
  email: varchar('email', { length: 255 }).primaryKey(),
  otpCode: varchar('otp_code', { length: 10 }).notNull(),
  createdAt: timestamp('created_at').notNull(),
  failedAttempts: integer('failed_attempts').notNull().default(0),
  lastFailedAt: timestamp('last_failed_at'),
});

export const health = pgTable('health', {
  id: uuid('id').primaryKey(),
  createdAt: timestamp('created_at').notNull(),
  lastCheckedAt: timestamp('last_checked_at').notNull(),
});
```

### Decision — Adapter pattern stays the same

Each Postgres adapter replaces its Mongo counterpart 1:1. The constructor receives a Drizzle database instance instead of a MongoDB Db.

```typescript
// Before (Mongo)
constructor(db: Db) {
  this.collection = db.collection<UserDocument>('users');
}

// After (Drizzle)
constructor(private db: DrizzleClient) {}
```

### Decision — PGlite for tests

```typescript
// Test setup
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';

const client = new PGlite();
const db = drizzle(client);
await migrate(db, { migrationsFolder: './migrations' });
```

Factory gets a `connectToPostgresInMemory()` method that mirrors the old `connectToMongoInMemory()`:
- Creates PGlite instance
- Runs migrations
- Returns Drizzle client

### Decision — Environment variables

```
# Before
MONGO_URI=mongodb://localhost:27017/app

# After
DATABASE_URL=postgresql://localhost:5432/app
```

## Risks / Trade-offs

**[Risk] PGlite WASM may have compatibility issues with Bun** — Mitigation: verify during implementation. Fallback: use testcontainers with real Postgres.

**[Risk] Drizzle migration generation may need manual tuning** — Mitigation: review generated SQL before applying. drizzle-kit generates migrations, we verify.

**[Trade-off] Postgres requires a running server in production** — Unlike MongoDB which some consider easier to set up. Docker-compose handles this for development.

## Testing Strategy

| What | Test type | Database |
|------|-----------|----------|
| Pg adapters (4) | Integration (.integration.test.ts) | PGlite |
| Controllers (4) | E2E (.e2e.test.ts) | PGlite via Factory |
| Domain + Use cases | Unit (.test.ts) | InMemoryRepositories (unchanged) |
