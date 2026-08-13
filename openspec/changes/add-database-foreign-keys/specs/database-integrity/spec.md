## ADDED Requirements

### Requirement: Sessions reference users with cascade delete
The system SHALL enforce that every session belongs to an existing user. Deleting a user SHALL automatically delete all their sessions.

#### Scenario: Creating a session for an existing user
- **GIVEN** a user exists in the database
- **WHEN** a session is created with that user's id
- **THEN** the session is persisted successfully

#### Scenario: Creating a session for a non-existent user
- **GIVEN** no user exists with a given id
- **WHEN** a session is created referencing that id
- **THEN** the database rejects the operation with a foreign key violation

#### Scenario: Deleting a user cascades to their sessions
- **GIVEN** a user with one or more sessions
- **WHEN** the user is deleted
- **THEN** all their sessions are automatically deleted

### Requirement: Login attempts reference users with cascade delete
The system SHALL enforce that every login attempt belongs to an existing user. Deleting a user SHALL automatically delete their login attempt.

#### Scenario: Creating a login attempt for an existing user
- **GIVEN** a user exists with a given email
- **WHEN** a login attempt is created for that email
- **THEN** the login attempt is persisted successfully

#### Scenario: Creating a login attempt for a non-existent email
- **GIVEN** no user exists with a given email
- **WHEN** a login attempt is created for that email
- **THEN** the database rejects the operation with a foreign key violation

#### Scenario: Deleting a user cascades to their login attempt
- **GIVEN** a user with an active login attempt
- **WHEN** the user is deleted
- **THEN** their login attempt is automatically deleted

### Requirement: Session refresh token has unique index
The system SHALL enforce uniqueness on refresh tokens and provide fast lookup.

#### Scenario: Finding a session by refresh token is fast
- **GIVEN** many sessions in the database
- **WHEN** finding a session by refresh token
- **THEN** the query uses an index instead of a full table scan
