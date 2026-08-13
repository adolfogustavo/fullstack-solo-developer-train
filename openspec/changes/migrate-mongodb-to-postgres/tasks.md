# Tasks

## 1. Install dependencies

- [x] 1.1 Add drizzle-orm, pg, @types/pg to backend dependencies
- [x] 1.2 Add drizzle-kit, @electric-sql/pglite to backend dev dependencies
- [x] 1.3 Remove mongodb, @types/mongodb, mongodb-memory-server from backend

## 2. Define Drizzle schema and migrations

- [x] 2.1 Create backend/src/shared/infrastructure/database/schema.ts with users, sessions, login_attempts, health tables
- [x] 2.2 Create drizzle.config.ts at backend root
- [x] 2.3 Generate initial migration with drizzle-kit
- [x] 2.4 Verify generated SQL is correct

## 3. Set up database connection

- [x] 3.1 Create backend/src/shared/infrastructure/database/connection.ts — Drizzle client factory for production (pg Pool) and test (PGlite)
- [x] 3.2 Update Factory — replace connectToMongo/connectToMongoInMemory with connectToPostgres/connectToPostgresInMemory using PGlite
- [x] 3.3 Update main.ts — use DATABASE_URL instead of MONGO_URI

## 4. Create Postgres adapters with TDD

- [x] 4.1 RED — write failing integration test for PgHealthRepository → GREEN — implement adapter → COMMIT → REFACTOR
- [x] 4.2 RED — write failing integration test for PgLoginAttemptRepository → GREEN — implement adapter → COMMIT → REFACTOR
- [x] 4.3 RED — write failing integration test for PgSessionRepository → GREEN — implement adapter → COMMIT → REFACTOR
- [x] 4.4 RED — write failing integration test for PgUserRepository → GREEN — implement adapter → COMMIT → REFACTOR

## 5. Wire up and remove MongoDB

- [x] 5.1 Update Factory to create Pg adapters instead of Mongo adapters
- [x] 5.2 Delete all Mongo adapter files (MongoUserRepository, MongoSessionRepository, MongoLoginAttemptRepository, MongoHealthRepository)
- [x] 5.3 Delete old Mongo integration test files
- [x] 5.4 Update e2e tests if they reference MongoDB directly

## 6. Update configuration and documentation

- [x] 6.1 Update backend/.env and backend/.env.example — MONGO_URI → DATABASE_URL
- [x] 6.2 Update docker-compose.yml — mongo:7 → postgres:17
- [x] 6.3 Update CLAUDE.md — MongoDB → PostgreSQL, add Drizzle
- [x] 6.4 Update README.md — MongoDB → PostgreSQL, update stack badges, env vars, docker instructions
- [x] 6.5 Update openspec/config.yaml — MongoDB → PostgreSQL

## 7. Validate

- [x] 7.1 Compile all workspaces
- [x] 7.2 Run all backend tests (unit, integration, e2e)
- [x] 7.3 Run all frontend tests (unit, integration, e2e)
- [x] 7.4 Run /task-validate
- [x] 7.5 Run /task-code-review
- [x] 7.6 Run /task-architecture-review
- [x] 7.7 Run /task-testing-review
- [x] 7.8 Commit all changes with conventional commit message
