# Fullstack Solo Developer Template

[![Bun](https://img.shields.io/badge/Bun-1.3-f9f1e1.svg)](https://bun.sh/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![Hono](https://img.shields.io/badge/Hono-4-E36002.svg)](https://hono.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1.svg)](https://www.postgresql.org/)
[![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18.svg)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Production-ready fullstack template with **email-based OTP authentication**, hexagonal architecture, and TDD practices for Solo Devs.

## Features

- 🔐 **Passwordless authentication** with OTP codes sent via email
- 🔄 **Automatic token refresh** with JWT access/refresh tokens
- 🛡️ **Rate limiting** protection against brute force attacks
- 🏗️ **Hexagonal architecture** in both frontend and backend
- ✅ **TDD** with unit, integration, and e2e tests
- 🐳 **Docker ready** with docker-compose

---

## Quick Start

### Prerequisites

- Bun 1.3+
- Docker (for PostgreSQL)

### Development

```bash
# Install dependencies
bun install

# Configure backend
cp backend/.env.example backend/.env
# Edit backend/.env with your settings (DATABASE_URL, JWT_SECRET, etc.)

# Start everything (Docker + backend + frontend)
bun start
```

`bun start` automatically starts PostgreSQL via Docker Compose, launches backend and frontend, and stops PostgreSQL when you exit (Ctrl+C).

- Frontend: http://localhost:6173
- Backend: http://localhost:4000

---

## Authentication Flow

### Registration

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant API as Backend API
    participant DB as PostgreSQL

    U->>F: Enter email and name
    F->>API: POST /users/register {email, name}
    API->>DB: Create User
    API-->>F: 201 {id, email, name, role}
```

### OTP-based Login

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant API as Backend API
    participant DB as PostgreSQL
    participant ES as EmailSender

    Note over U,ES: 1. LOGIN REQUEST
    U->>F: Enter email
    F->>API: POST /auth/login {email}
    API->>DB: Find User (auto-create if not found)
    API->>DB: Create LoginAttempt with OTP
    API->>ES: Send email with 6-digit code
    API-->>F: 200 OK
    F->>F: Navigate to OTP screen

    Note over U,ES: 2. VERIFY OTP
    U->>F: Enter OTP code
    F->>API: POST /auth/verify {email, code}
    API->>DB: Validate LoginAttempt
    API->>DB: Delete LoginAttempt
    API->>DB: Create Session
    API-->>F: 200 {accessToken} + Set-Cookie: refreshToken (HTTP-only)
    F->>F: Store accessToken in memory (InMemoryTokenStorage)
    F->>F: Start TokenRefreshScheduler
    F->>F: Navigate to Profile
```

### Session Restore on Page Refresh

```mermaid
sequenceDiagram
    participant F as Frontend
    participant API as Backend API

    Note over F,API: PAGE REFRESH - accessToken lost from memory
    F->>F: ProtectedRoute mounts
    F->>F: No accessToken in memory
    F->>F: Show loading state
    F->>API: POST /auth/refresh (cookie sent automatically)

    alt Valid refresh cookie
        API-->>F: 200 {accessToken} + Set-Cookie: refreshToken (HTTP-only)
        F->>F: Store new accessToken in memory
        F->>F: Render protected content
    else Invalid or missing cookie
        F->>F: Redirect to login
    end
```

### Protected Routes and Token Refresh

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant S as TokenRefreshScheduler
    participant API as Backend API

    Note over U,API: AUTOMATIC TOKEN REFRESH
    S->>S: Check token periodically (every 60s)
    S->>S: Check on tab visibility change

    alt Token about to expire (< 15 min)
        S->>API: POST /auth/refresh (cookie sent automatically)
        API-->>S: 200 {accessToken} + Set-Cookie: refreshToken (HTTP-only)
        S->>F: Store new accessToken in memory
    else Token expired and refresh failed
        S->>F: Clear accessToken from memory
        S->>F: Notify session expired
        F->>F: Redirect to login
    end

    Note over U,API: PROTECTED API CALLS
    U->>F: View Profile
    F->>API: GET /profile/me [Bearer accessToken]

    alt Token valid
        API-->>F: 200 {id, email, name, role}
    else 401 Unauthorized
        F->>API: POST /auth/refresh (cookie sent automatically)
        API-->>F: 200 {newAccessToken}
        F->>API: GET /profile/me [Bearer newAccessToken]
        API-->>F: 200 {id, email, name, role}
    end
```

### Rate Limiting (Brute Force Protection)

```mermaid
sequenceDiagram
    participant U as User
    participant API as Backend API
    participant D as LoginAttempt

    U->>API: POST /auth/verify {email, code}
    API->>D: Find LoginAttempt

    alt Is blocked (5+ failures, <30min)
        API-->>U: 400 "Try again in 30 minutes"
    else Not blocked
        alt Code correct
            API->>D: Delete LoginAttempt
            API-->>U: 200 {accessToken} + Set-Cookie: refreshToken (HTTP-only)
        else Code incorrect
            API->>D: Increment failedAttempts
            API-->>U: 400 "Invalid or expired OTP"
        end
    end
```

---

## API Endpoints

| Method | Endpoint          | Auth   | Description                                          |
| ------ | ----------------- | ------ | ---------------------------------------------------- |
| POST   | `/auth/login`     | No     | Request OTP code sent to email                       |
| POST   | `/auth/verify`    | No     | Verify OTP and receive access token + refresh cookie |
| POST   | `/auth/refresh`   | Cookie | Refresh access token using HTTP-only refresh cookie  |
| POST   | `/auth/logout`    | JWT    | Invalidate session and clear refresh cookie          |
| POST   | `/users/register` | No     | Register a new user                                  |
| GET    | `/users`          | Admin  | List all users                                       |
| POST   | `/users`          | Admin  | Create a new user                                    |
| PATCH  | `/users/:id/role` | Admin  | Change user role                                     |
| DELETE | `/users/:id`      | Admin  | Delete a user                                        |
| GET    | `/profile/me`     | JWT    | Get current user profile                             |
| PATCH  | `/profile/me`     | JWT    | Update user name                                     |
| GET    | `/health`         | No     | Health check endpoint                                |

### OTP Configuration

| Parameter      | Value           |
| -------------- | --------------- |
| Code format    | 6-digit numeric |
| Validity       | 5 minutes       |
| Max attempts   | 5               |
| Block duration | 30 minutes      |

### Token Configuration

| Parameter              | Value                    |
| ---------------------- | ------------------------ |
| Access token validity  | 1 hour                   |
| Refresh token validity | 7 days                   |
| Auto-refresh buffer    | 15 minutes before expiry |

---

## Stack

### Backend

- Bun / TypeScript 6
- Hono 4
- PostgreSQL 18 / Drizzle ORM
- JWT (jsonwebtoken)
- Pino (structured logging)
- Vitest (unit, integration, e2e)

### Frontend

- React 19
- TypeScript 6
- Vite 7
- React Router 7
- Vitest + Testing Library (unit, integration)
- Playwright (e2e)

### Shared

- Monorepo with Bun workspaces
- Common package with shared utilities (Maybe) and API contracts

---

## Architecture

Both frontend and backend follow **hexagonal architecture** with vertical slicing by business module.

```
├── backend/
│   └── src/
│       ├── auth/                    # Authentication (login, OTP, sessions)
│       ├── users/                   # User management (admin CRUD, domain)
│       ├── profile/                 # Profile (self-service view/edit)
│       ├── health/                  # Health check
│       └── shared/                  # Factory, Server, Logger, DomainError
│
├── frontend/
│   └── src/
│       ├── auth/                    # Authentication (login, OTP, tokens)
│       ├── users/                   # User management (admin panel, domain)
│       ├── profile/                 # Profile (view/edit)
│       ├── health/                  # Health check
│       └── shared/                  # Factory, HttpClient, DomainError, UI
│
└── common/                          # Shared domain utilities
    └── src/
        ├── Maybe.ts                 # Monadic type for optional values
        └── api/
            ├── routes.ts            # Shared API routes
            └── contracts/           # Request/response types
```

---

## Environment Variables

### Backend

| Variable       | Default | Description                                       |
| -------------- | ------- | ------------------------------------------------- |
| `BACKEND_PORT` | `4000`  | Server port                                       |
| `DATABASE_URL` | -       | PostgreSQL connection string (required)           |
| `JWT_SECRET`   | -       | Secret key for JWT signing (required)             |
| `ADMIN_EMAIL`  | -       | Email address for the admin user                  |
| `LOG_LEVEL`    | `info`  | Pino log level (debug, info, warn, error, silent) |

### Frontend

| Variable       | Default                 | Description     |
| -------------- | ----------------------- | --------------- |
| `VITE_API_URL` | `http://localhost:4000` | Backend API URL |

---

## Scripts

> **Important:** Always use `bun run test`, not `bun test`. The latter launches Bun's native test runner which is incompatible with Vitest.

### Root (Monorepo)

| Command            | Description                                                        |
| ------------------ | ------------------------------------------------------------------ |
| `bun start`        | Start Docker (Postgres) + backend + frontend. Stops Docker on exit |
| `bun run build`    | Build all workspaces                                               |
| `bun run test`     | Run all tests (Vitest + Playwright)                                |
| `bun run validate` | Compile and test all                                               |

### Backend

| Command                    | Description                        |
| -------------------------- | ---------------------------------- |
| `bun start`                | Development server with hot reload |
| `bun run test`             | Run all tests                      |
| `bun run test:unit`        | Unit tests only                    |
| `bun run test:integration` | Integration tests (uses PGlite)    |
| `bun run test:e2e`         | E2E tests                          |
| `bun run build`            | Build for production               |

### Frontend

| Command                    | Description                              |
| -------------------------- | ---------------------------------------- |
| `bun start`                | Development server (Vite)                |
| `bun run test`             | Run all tests (unit + integration + e2e) |
| `bun run test:unit`        | Unit tests (Vitest)                      |
| `bun run test:integration` | Integration tests                        |
| `bun run test:e2e`         | E2E tests (Playwright)                   |
| `bun run build`            | Build for production                     |

---

## Database

PostgreSQL with [Drizzle ORM](https://orm.drizzle.team/) for type-safe queries. Schema defined in TypeScript at `backend/src/shared/infrastructure/database/schema.ts`.

### Migrations

```bash
# Generate a migration after changing schema.ts
cd backend && bunx drizzle-kit generate

# Migrations run automatically on server start
```

Migrations are stored in `backend/src/shared/infrastructure/database/migrations/` and execute automatically when the backend connects to PostgreSQL.

### Testing

Integration and E2E tests use [PGlite](https://pglite.dev/) — a WASM build of PostgreSQL that runs in-memory. No Docker needed for tests.

---

## Testing Strategy

Tests are colocated within each module:

```
module/tests/
├── unit/           # Domain + Application tests (no external deps)
├── integration/    # Adapter tests (real DB/services)
└── e2e/            # Full flow tests (HTTP/Browser)
```

### Key Principles

- **InMemory over mocks**: Use InMemory implementations for repositories, stubs/spies for application ports
- **Real databases**: Integration tests use PGlite (in-memory PostgreSQL)
- **Inside-out TDD**: Start from domain, then application, then infrastructure

---

## Shared Utilities

### Maybe\<T\> (common)

Monadic type for optional values (replaces `| undefined`):

```typescript
const user = await userRepository.findById(id);
user.fold(
  () => console.log('User not found'),
  (u) => console.log(`Found: ${u.name}`)
);
```

### DomainError (local to each workspace)

Single error class with factory methods. Lives in `shared/domain/DomainError.ts` in each workspace:

```typescript
throw DomainError.createNotFound(`User ${id} not found`);
throw DomainError.createValidation('Email format is invalid');
```

---

## Development Rules

Architecture and coding standards are defined in `.claude/skills/guidelines/`. Key principles:

- Hexagonal architecture with vertical slicing
- TDD with inside-out approach
- InMemory repositories for tests, stubs/spies allowed on application ports
- Maybe instead of `| undefined`
- DomainError with factory methods

---

## License

MIT
