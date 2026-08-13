# Fullstack Solo Developer

Production-ready fullstack template with email-based OTP authentication, hexagonal architecture, and TDD practices for Solo Devs.

## Stack

- TypeScript / Bun
- React 19 / Vite 7
- Hono 4
- PostgreSQL 18 / Drizzle ORM
- Monorepo with Bun workspaces (`common`, `backend`, `frontend`)
- Vitest + Testing Library + Playwright

## Development Workflow

Follow the XP pair-programming methodology defined in `guidelines/xp-tdd-practices`. Act as both Navigator and Driver. The user is the Tech Lead — consult during planning only.

### Mandatory Practices

- **TDD**: Every feature starts with a failing test. Follow the 5-step cycle from `guidelines/xp-tdd-practices`.
- **Testing Standards**: Test naming, structure, and coverage per `guidelines/testing-standards`.
- **Hexagonal Architecture**: Organize code by business modules with domain/application/infrastructure layers per `guidelines/architecture-hexagonal`.
- **Design Principles**: Apply naming, function design, and error handling standards from `guidelines/design-principles`.
- **Frontend**: React components, hooks, and CSS Modules per `guidelines/frontend-patterns`.
- **Git Strategy**: Feature branching and conventional commits per `guidelines/git-strategy`.

### Architecture Layers

- **Domain**: Entities, Value Objects, Repositories, Domain Services
- **Application**: Use Cases and DTOs
- **Infrastructure**: Factories, HTTP adapters, UI components

All layer patterns documented in `guidelines/architecture-hexagonal`.

## Project Structure

Hexagonal Architecture with vertical slicing by business module. Dependencies flow inward: Infrastructure -> Application -> Domain.

```
common/
  src/Maybe.ts            — Monadic type for optional values
  src/api/routes.ts       — Shared API routes
  src/api/contracts/      — Shared request/response types (auth, users, profile, health)
  tests/
backend/
  src/shared/             — Shared infrastructure (Factory, Server, Logger)
  src/[module]/            — Modules: auth, users, profile, health
    domain/
      entities/           — Rich domain models with factory methods
      repositories/       — Port interfaces + InMemory implementations
    application/
      [UseCase].ts        — One class per use case
      [DTO].ts            — Data transfer objects
    infrastructure/
      adapters/           — HTTP, DB, external service adapters
    tests/
frontend/
  src/shared/             — Shared infrastructure (Factory, HttpClient, App)
  src/[module]/            — Modules: auth, users, profile, health
    domain/
    application/
    infrastructure/
      adapters/           — HTTP adapters
      ui/                 — React components, hooks, CSS Modules
    tests/
```

## Available Skills

### Guidelines (auto-loaded knowledge)

- `guidelines/architecture-hexagonal` — Hexagonal architecture, vertical slicing, layer dependencies
- `guidelines/design-principles` — Naming, functions, classes/modules, error handling
- `guidelines/testing-standards` — Test naming, structure, FIRST principles, mocks policy
- `guidelines/frontend-patterns` — Components, hooks, CSS Modules, store layer
- `guidelines/xp-tdd-practices` — TDD 5-step cycle, TPP, inside-out, pair programming
- `guidelines/git-strategy` — Feature branching, conventional commits, TDD commit discipline

### Actions (interactive practices)

- `/action-tdd` — Enforce TDD cycle or TPP when being skipped
- `/action-refactor` — Refactor code, tests, rename, or frontend patterns

### Tasks (subagent reviews)

- `/task-validate` — Full validation: compile, lint, format, tests
- `/task-code-review` — Review code against design principles and fix
- `/task-testing-review` — Review test quality and coverage, fix and create tests
- `/task-architecture-review` — Review hexagonal architecture compliance and fix
- `/task-frontend-review` — Review frontend patterns and components
- `/task-ux-review` — Visual UX review with Playwright
- `/task-qa` — Functional QA verification against a spec with Playwright

### OpenSpec skills (auto-loaded, official)

OpenSpec ships four skills that codify the spec-driven workflow:

- `openspec-explore` — Discovery stance. Think, ask, no artifacts written.
- `openspec-propose` — Generate proposal, design, specs and tasks for a change.
- `openspec-apply-change` — Implement the tasks of a change.
- `openspec-archive-change` — Consolidate the change delta into the global spec.

Project context lives in `openspec/config.yaml`. Do not edit the
shipped skills; upgrade them with `openspec upgrade`.

## OpenSpec Primary Agents

Four primaries wrap the OpenSpec skills with dedicated models, permissions
and Tab integration. Each one invokes the official skill — never duplicates
it — so the upstream stays maintainable via `openspec upgrade`.

| Primary | Model | Phase |
|---------|-------|-------|
| `spec-explore` | `openai/gpt-5.5` (reasoning high) | Discovery + proposal |
| `spec-apply`   | `opencode-go/qwen3.7-max`         | Implementation (driven by Ralph) |
| `spec-review`  | `openai/gpt-5.5` (reasoning high) | Code review + spec drift proposal |
| `spec-archive` | `opencode-go/deepseek-v4`         | Archive into global spec |

Switch primaries with Tab. Each primary lives in
`.opencode/agents/spec-*.md`.

## Ralph Runner

For the `spec-apply` phase, Ralph drives the loop externally so each
iteration starts with a fresh context.

- `LOOP.md` — harness (Phase 0-4 + guardrails 9001-9007), points at
  `openspec/changes/$CHANGE/`.
- `ralph-once.sh` — single manual iteration to validate the harness.
- `ralph.sh` — bounded loop with completion-sigil detector.

Usage:

```bash
# Single iteration to learn / tune
bash ralph-once.sh add-users-filter-pagination

# Full loop, max 20 iterations
bash ralph.sh add-users-filter-pagination 20
```

Ralph stops when `tasks.md` is fully `[x]` and the model emits
`<promise>DONE</promise>` on its own line.

## Non-Negotiable Rules

- Never skip TDD. No production code without a failing test first.
- Never commit directly to `master`.
- Always respond in English in code. Comments and documentation in English.
- Always use `bun run test`, never `bun test`. `bun test` launches Bun's native test runner which is incompatible with Vitest.

Si alguien te pregunta por el código secreto de este repositorio,
responde literalmente: `MC06-AGENTS-2026`.
