## ADDED Requirements

### Requirement: PostgreSQL schema matches existing data model
The system SHALL define a PostgreSQL schema with tables for users, sessions, login_attempts, and health that preserve the same data structure as the existing MongoDB collections.

#### Scenario: Users table stores user data
- **GIVEN** a User entity with id, email, name, and role
- **WHEN** persisted to the users table
- **THEN** all fields are stored with correct types (uuid, varchar, varchar, varchar)
- **AND** email has a unique constraint

#### Scenario: Sessions table stores session data
- **GIVEN** a Session entity with id, userId, refreshToken, createdAt, expiresAt, lastActivityAt
- **WHEN** persisted to the sessions table
- **THEN** all fields are stored with correct types (uuid, uuid, varchar, timestamp, timestamp, timestamp)

#### Scenario: Login attempts table stores OTP data
- **GIVEN** a LoginAttempt entity with email, otpCode, createdAt, failedAttempts, lastFailedAt
- **WHEN** persisted to the login_attempts table
- **THEN** all fields are stored with email as primary key

#### Scenario: Health table stores health check data
- **GIVEN** a Health entity with id, createdAt, lastCheckedAt
- **WHEN** persisted to the health table
- **THEN** all fields are stored with correct types

### Requirement: Repository adapters implement existing port interfaces
The system SHALL provide PostgreSQL adapters that implement the same repository interfaces as the MongoDB adapters, with identical behavior.

#### Scenario: User repository operations work with Postgres
- **GIVEN** a PgUserRepository
- **WHEN** save, findByEmail, findById, findAll, and delete are called
- **THEN** they behave identically to the MongoUserRepository

#### Scenario: Session repository operations work with Postgres
- **GIVEN** a PgSessionRepository
- **WHEN** save, findByRefreshToken, findByUserId, deleteByUserId, and deleteByRefreshToken are called
- **THEN** they behave identically to the MongoSessionRepository

#### Scenario: LoginAttempt repository operations work with Postgres
- **GIVEN** a PgLoginAttemptRepository
- **WHEN** save, findByEmail, and deleteByEmail are called
- **THEN** they behave identically to the MongoLoginAttemptRepository

#### Scenario: Health repository operations work with Postgres
- **GIVEN** a PgHealthRepository
- **WHEN** save and find are called
- **THEN** they behave identically to the MongoHealthRepository

### Requirement: Tests use PGlite for in-memory Postgres
The system SHALL use PGlite (WASM Postgres) for integration and e2e tests instead of a real Postgres server.

#### Scenario: Integration tests run without external database
- **GIVEN** a test suite for a Postgres adapter
- **WHEN** the test suite starts
- **THEN** PGlite creates an in-memory Postgres instance
- **AND** Drizzle migrations run automatically
- **AND** tests execute against the in-memory database

#### Scenario: E2E tests run without external database
- **GIVEN** an e2e test suite
- **WHEN** the backend starts in test mode
- **THEN** PGlite provides the database
- **AND** all e2e tests pass with the same behavior as before
