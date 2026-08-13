## Why

The template currently uses MongoDB, which is not ideal for relational data like users, sessions, invoices, and courses. PostgreSQL provides strong relational integrity, ACID transactions, and jsonb for flexible data when needed. Migrating now — before adding business features — is the right time.

## What Changes

- Replace MongoDB driver with Drizzle ORM + node-postgres (pg) driver
- Define database schema in TypeScript using Drizzle's pgTable API
- Replace 4 Mongo adapters with 4 Postgres adapters (PgUserRepository, PgSessionRepository, PgLoginAttemptRepository, PgHealthRepository)
- Replace mongodb-memory-server with PGlite for in-memory testing
- Update Factory for Postgres connection management
- Update docker-compose from Mongo to Postgres
- Update environment variables (MONGO_URI → DATABASE_URL)
- Set up Drizzle migrations with drizzle-kit
- Update all documentation (CLAUDE.md, README.md, config.yaml, .env.example)

## Non-goals

- Changing domain entities, value objects, or use cases (hexagonal architecture isolates this)
- Changing the frontend (it talks to the API, not the database)
- Adding new features or tables beyond the existing 4 collections
- Data migration tooling (this is a template, not a production app with existing data)

## Capabilities

### New Capabilities
- `postgres-persistence` — PostgreSQL persistence layer with Drizzle ORM, PGlite for testing

### Modified Capabilities

## Impact

- **backend** — 4 new Postgres adapters, Factory rewrite for Postgres, schema definition, migration setup. Remove all MongoDB dependencies
- **common** — no changes
- **frontend** — no changes (API contract unchanged)
- **Dependencies** — Remove mongodb, mongodb-memory-server. Add drizzle-orm, drizzle-kit, pg, @electric-sql/pglite
- **Docker** — mongo:7 container replaced with postgres:17
- **Tests** — Integration tests use PGlite instead of MongoMemoryServer. E2E tests unchanged (use Factory which abstracts the database)
